import AddIcon from '@mui/icons-material/Add';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useQueryClient } from '@tanstack/react-query';
import { useVirtualizer } from '@tanstack/react-virtual';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';

import { useLocalStorageState } from '../../hooks/useLocalStorageState';
import { usePaginationParams } from '../../hooks/usePaginationParams';
import { isApiError } from '../../lib/api/ApiError';
import { http } from '../../lib/api/client';
import { useNotify } from '../feedback/useNotify';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Panel } from '../ui/Panel';
import { ColumnsButton } from './ColumnsButton';
import { type FilterDef, ResourceFilters } from './ResourceFilters';
import { SearchInput } from './SearchInput';
import { useColumnSettings } from './useColumnSettings';
import {
  type ListQuery,
  type ResourceListOptions,
  useResourceList,
} from './useResourceList';

export interface Column<T> {
  /** Уникальный идентификатор колонки (для порядка/видимости). */
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  align?: 'left' | 'right' | 'center';
  /** Имя поля для сортировки на бэке. Задано — заголовок кликабелен. */
  sortField?: string;
  /** Значение для клиентской сортировки/поиска (режим items), если отображение
   *  не совпадает с полем. По умолчанию берётся row[sortField]. */
  sortValue?: (row: T) => string | number | null | undefined;
  /** Ширина колонки (table-layout: fixed). Без неё — равное распределение. */
  width?: number | string;
  /** Обрезать содержимое до 2 строк (по умолчанию true). Отключай для ячеек
   *  с переносимыми чипами/блоками — иначе нижний ряд срезается. */
  clamp?: boolean;
}

export interface SortState {
  field: string;
  order: 'asc' | 'desc';
}

interface ResourceListProps<T> {
  /** Путь ресурса на бэке, например '/users'. Не нужен в режиме `items`. */
  path?: string;
  /** Локальные данные вместо запроса по `path` (пагинация/сортировка/поиск
   *  считаются на клиенте). Например, встроенные транзакции счёта. */
  items?: T[];
  columns: Column<T>[];
  getRowId: (row: T) => string | number;
  title?: ReactNode;
  /** Ключ для сохранения размера страницы (по умолчанию из path). */
  storageKey?: string;
  defaultPerPage?: number;
  rowsPerPageOptions?: number[];
  emptyText?: string;
  /** Показывать поле поиска (q уходит в запрос). */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Авто-обновление списка раз в N мс (поллинг). Не задан — выключено. */
  refreshInterval?: number;
  /** Сортировка по умолчанию (если в URL ничего не выбрано). */
  defaultSort?: SortState;
  /** Управление колонками (порядок/видимость). По умолчанию включено. */
  columnsToggle?: boolean;
  /** Предопределённые фильтры (кнопка «+ Фильтр»). Уходят в URL → на бэк. */
  filters?: FilterDef[];
  /** Произвольный контент тулбара (фильтры/действия) — рядом с поиском. */
  toolbar?: ReactNode;
  /** Кнопка создания записи в тулбаре (открыть форму/диалог). */
  onCreate?: () => void;
  createLabel?: string;
  /** Обработчик кнопки «Обновить» в статическом режиме (items) — например,
   *  рефетч родительского запроса. В серверном режиме кнопка работает сама. */
  onRefresh?: () => void;
  /** Идёт обновление (для блокировки кнопки в статическом режиме). */
  refreshing?: boolean;
  /** Клик по строке (дрилл-даун). */
  onRowClick?: (row: T) => void;
  /** Подсветить выбранную строку (например, открытую в drawer). */
  selectedRowId?: string | number | null;
  /** Колонка действий справа (кнопки edit/delete и т.п.) — вне сортировки и
   *  управления колонками. */
  rowActions?: (row: T) => ReactNode;
  actionsHeader?: ReactNode;
  /** Включить удаление строки (DELETE `${path}/${id}`) с подтверждением.
   *  Кнопка-корзина в колонке действий; список обновляется сам. Только серверный
   *  режим (есть path). */
  deletable?: boolean;
  /** Текст подтверждения удаления (по умолчанию — общий). */
  confirmDeleteText?: (row: T) => ReactNode;
  /** Колбэк после успешного удаления (например, закрыть связанную плашку). */
  onDeleted?: (row: T) => void;
  options?: ResourceListOptions;
}

/** 'field' → asc, '-field' → desc. */
function parseSort(value: string | null): SortState | null {
  if (!value) return null;
  return value.startsWith('-')
    ? { field: value.slice(1), order: 'desc' }
    : { field: value, order: 'asc' };
}

function toSortParam(sort: SortState): string {
  return sort.order === 'desc' ? `-${sort.field}` : sort.field;
}

// Контент ячейки: максимум 2 строки, дальше многоточие (и шапка, и значения).
const clamp2LinesSx = {
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
  overflow: 'hidden',
  wordBreak: 'break-word',
} as const;

// Минимальная ширина колонки, если width не задан (для горизонтального скролла).
const DEFAULT_COL_WIDTH = 160;
// Ширина колонки действий.
const ACTIONS_COL_WIDTH = 96;

/**
 * Обобщённая таблица-список ресурса (в духе react-admin): задаёшь `path`,
 * описание колонок и `getRowId` — пагинация (URL + localStorage), загрузка,
 * состояния, обновление и стиль берутся на себя. Добавить новую сущность =
 * описать колонки и подставить путь.
 */
export function ResourceList<T>({
  path,
  items,
  columns,
  getRowId,
  title,
  storageKey,
  defaultPerPage = 20,
  rowsPerPageOptions = [10, 20, 50],
  emptyText = 'Записей нет',
  searchable = false,
  searchPlaceholder,
  refreshInterval,
  defaultSort,
  columnsToggle = true,
  filters,
  toolbar,
  onCreate,
  createLabel = 'Создать',
  onRefresh,
  refreshing,
  onRowClick,
  selectedRowId,
  rowActions,
  actionsHeader,
  deletable = false,
  confirmDeleteText,
  onDeleted,
  options,
}: ResourceListProps<T>) {
  // Режим локальных данных (items) против серверного (path). База для ключей.
  const isStatic = items !== undefined;
  const baseKey = path ?? 'list';

  const { page, perPage, setPage, setPerPage } = usePaginationParams(
    storageKey ?? `list:${baseKey}:perPage`,
    defaultPerPage,
  );

  const [searchParams, setSearchParams] = useSearchParams();

  // Колонки: порядок/видимость (сохраняются), если включено управление.
  const {
    visibleColumns,
    ordered: orderedColumns,
    hiddenSet,
    isCustomized: columnsCustomized,
    toggle: toggleColumn,
    reorder: reorderColumns,
    reset: resetColumns,
  } = useColumnSettings(`list:${baseKey}:columns`, columns, columnsToggle);

  // Сортировку запоминаем в localStorage (личное предпочтение).
  const [storedSort, setStoredSort] = useLocalStorageState<string | null>(
    `list:${baseKey}:sort`,
    defaultSort ? toSortParam(defaultSort) : null,
  );

  // Приоритет: URL → сохранённая → defaultSort.
  const urlSort = searchParams.get('sort');
  const fallbackSort =
    storedSort ?? (defaultSort ? toSortParam(defaultSort) : null);
  const sortParam = urlSort ?? fallbackSort ?? undefined;
  const sort = parseSort(sortParam ?? null);

  // Поле под курсором — чтобы показать превью направления на активном заголовке.
  const [hoveredField, setHoveredField] = useState<string | null>(null);

  // Бэкфилл: при заходе без ?sort дописываем сохранённую/дефолтную сортировку
  // в URL, чтобы путь всегда отражал реальную сортировку (как у пагинации).
  useEffect(() => {
    if (urlSort || !fallbackSort) return;
    const next = new URLSearchParams(searchParams);
    next.set('sort', fallbackSort);
    setSearchParams(next, { replace: true });
  }, [urlSort, fallbackSort, searchParams, setSearchParams]);

  // Клик по сортируемому заголовку: то же поле — переключаем направление,
  // новое поле — ставим asc. Сбрасываем на первую страницу и запоминаем выбор.
  const handleSort = (field: string) => {
    const order: SortState['order'] =
      sort?.field === field && sort.order === 'asc' ? 'desc' : 'asc';
    const param = toSortParam({ field, order });
    setStoredSort(param);
    const next = new URLSearchParams(searchParams);
    next.set('sort', param);
    next.set('page', '1');
    setSearchParams(next, { replace: true });
  };

  // Все query-параметры из URL (page/per_page/sort/q и любые фильтры) уходят на
  // бэк как есть — поэтому поиск/фильтры можно ставить где угодно, лишь бы они
  // писали в URL. options.query — программные фильтры сверх URL.
  const requestParams = useMemo<ListQuery>(() => {
    // Параметры с префиксом `_` — UI-only (например, открытая панель), на бэк
    // их не шлём.
    const fromUrl = Object.fromEntries(
      [...searchParams.entries()].filter(([key]) => !key.startsWith('_')),
    );
    return {
      ...options?.query,
      ...fromUrl,
      page,
      per_page: perPage,
      sort: sortParam,
    };
  }, [searchParams, options?.query, page, perPage, sortParam]);

  const query = useResourceList<T>(path ?? '', requestParams, {
    staleTime: options?.staleTime,
    refetchOnWindowFocus: options?.refetchOnWindowFocus,
    // refreshInterval (проп) включает поллинг; иначе берём из options.
    refetchInterval: refreshInterval ?? options?.refetchInterval,
    enabled: !isStatic,
  });

  const isLoading = isStatic ? false : query.isLoading;
  const isFetching = isStatic ? false : query.isFetching;
  const isError = isStatic ? false : query.isError;
  const error = query.error;
  const refetch = query.refetch;

  // Авто-обновление в СТАТИЧЕСКОМ режиме (items): react-query тут отключён,
  // поэтому refreshInterval дёргает onRefresh страницы по таймеру. onRefresh
  // держим в ref — интервал стабилен (не пересоздаётся на каждый рендер).
  const onRefreshRef = useRef(onRefresh);
  useEffect(() => {
    onRefreshRef.current = onRefresh;
  }, [onRefresh]);
  useEffect(() => {
    if (!isStatic || !refreshInterval) return;
    const intervalId = setInterval(
      () => onRefreshRef.current?.(),
      refreshInterval,
    );
    return () => clearInterval(intervalId);
  }, [isStatic, refreshInterval]);

  // Удаление: только серверный режим (есть path). Кнопка-корзина + подтверждение.
  const canDelete = deletable && !isStatic && Boolean(path);
  const queryClient = useQueryClient();
  const notify = useNotify();
  // Разделяем «открыт ли» и «какая строка»: строку НЕ сбрасываем при закрытии,
  // иначе во время анимации затухания текст подменяется на дефолтный (мелькание).
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteRow, setDeleteRow] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);

  const askDelete = (row: T) => {
    setDeleteRow(row);
    setDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteRow || !path) return;
    setDeleting(true);
    try {
      await http.delete(`${path}/${getRowId(deleteRow)}`);
      await queryClient.invalidateQueries({ queryKey: ['resource', path] });
      notify('Запись удалена', { severity: 'success' });
      onDeleted?.(deleteRow);
      setDeleteOpen(false);
    } catch (deleteError) {
      notify(
        isApiError(deleteError) ? deleteError.message : 'Не удалось удалить',
        { severity: 'error' },
      );
    } finally {
      setDeleting(false);
    }
  };

  // Данные таблицы: серверные (data) или локальные (items) с клиентскими
  // поиском/сортировкой/пагинацией.
  const q = searchParams.get('q') ?? '';
  const { rows, total } = useMemo<{ rows: T[]; total: number }>(() => {
    if (!isStatic) {
      return { rows: query.data?.items ?? [], total: query.data?.total ?? 0 };
    }
    let arr = items as T[];
    // Значение колонки для поиска/сортировки: sortValue или row[sortField].
    const valueOf = (column: Column<T>, row: T) =>
      column.sortValue
        ? column.sortValue(row)
        : column.sortField
          ? (row as Record<string, unknown>)[column.sortField]
          : undefined;

    if (searchable && q) {
      const ql = q.toLowerCase();
      arr = arr.filter(row =>
        columns.some(column => {
          const value = valueOf(column, row);
          return value != null && String(value).toLowerCase().includes(ql);
        }),
      );
    }
    if (sort) {
      const column = columns.find(c => c.sortField === sort.field);
      const dir = sort.order === 'desc' ? -1 : 1;
      arr = [...arr].sort((a, b) => {
        const av = column
          ? valueOf(column, a)
          : (a as Record<string, unknown>)[sort.field];
        const bv = column
          ? valueOf(column, b)
          : (b as Record<string, unknown>)[sort.field];
        if (av == null) return 1;
        if (bv == null) return -1;
        if (typeof av === 'number' && typeof bv === 'number') {
          return (av - bv) * dir;
        }
        return String(av).localeCompare(String(bv)) * dir;
      });
    }
    const start = (page - 1) * perPage;
    return { rows: arr.slice(start, start + perPage), total: arr.length };
  }, [
    isStatic,
    items,
    query.data,
    searchable,
    q,
    sort,
    page,
    perPage,
    columns,
  ]);

  // Колонка действий нужна, если есть кастомные действия ИЛИ включено удаление.
  const hasActions = Boolean(rowActions) || canDelete;

  // Минимальная ширина таблицы — сумма ширин колонок. Если контейнер уже —
  // появляется горизонтальная прокрутка (а не сжатие колонок в нечитаемое).
  const columnCount = visibleColumns.length + (hasActions ? 1 : 0);
  const tableMinWidth =
    visibleColumns.reduce(
      (sum, column) =>
        sum +
        (typeof column.width === 'number' ? column.width : DEFAULT_COL_WIDTH),
      0,
    ) + (hasActions ? ACTIONS_COL_WIDTH : 0);

  // При смене страницы возвращаем скролл тела таблицы наверх.
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [page]);

  // Виртуализация: в DOM держим только видимые строки (+ overscan), а сверху и
  // снизу — распорки нужной высоты. Так размер страницы (хоть 1000) не влияет на
  // плавность скролла и анимаций. Высота строки измеряется (measureElement).
  // React Compiler не умеет мемоизировать useVirtualizer (возвращает функции) и
  // сам пропускает оптимизацию этого компонента — предупреждение здесь ожидаемо.
  // eslint-disable-next-line react-hooks/incompatible-library
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 53,
    overscan: 10,
  });
  const virtualItems = rowVirtualizer.getVirtualItems();
  const paddingTop = virtualItems.length > 0 ? virtualItems[0].start : 0;
  const paddingBottom =
    virtualItems.length > 0
      ? rowVirtualizer.getTotalSize() -
        virtualItems[virtualItems.length - 1].end
      : 0;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          gap: { xs: 1, sm: 2 },
          mb: 1,
          flexWrap: 'wrap',
          flexShrink: 0,
        }}
      >
        {title ? (
          <Typography
            variant="h1"
            sx={{ fontSize: { xs: '1.4rem', sm: '2rem' }, flexGrow: 1 }}
          >
            {title}
          </Typography>
        ) : (
          <Box sx={{ flexGrow: 1 }} />
        )}
        {/* Кнопка создания (по желанию) — открывает форму/диалог на стороне
            страницы. На узких экранах сворачивается до иконки (экономим место). */}
        {onCreate && (
          <Button
            variant="contained"
            onClick={onCreate}
            sx={{ minWidth: { xs: 0, sm: 64 }, px: { xs: 1, sm: 2 } }}
          >
            <AddIcon fontSize="small" />
            <Box
              component="span"
              sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}
            >
              {createLabel}
            </Box>
          </Button>
        )}
        {/* Десктоп-поиск (слева, рядом с создать/фильтрами). На мобиле скрыт —
            там он живёт иконкой в правом кластере между колонками и обновлением. */}
        {searchable && (
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <SearchInput placeholder={searchPlaceholder} />
          </Box>
        )}
        {/* Предопределённые фильтры — только если заданы. */}
        {filters && filters.length > 0 && (
          <ResourceFilters
            filters={filters}
            storageKey={`list:${baseKey}:filters`}
          />
        )}
        {toolbar}

        {/* Правый кластер действий: колонки · поиск(моб.) · обновить. Пинится к
            правому краю (ml:auto перебивает flexGrow заголовка). Поиск стоит
            между колонками и обновлением — именно в этом порядке. */}
        <Stack direction="row" sx={{ ml: 'auto', alignItems: 'center' }}>
          {columnsToggle && (
            <ColumnsButton
              items={orderedColumns.map(column => ({
                key: column.key,
                header: column.header,
              }))}
              hiddenKeys={hiddenSet}
              onToggle={toggleColumn}
              onReorder={reorderColumns}
              onReset={resetColumns}
              isCustomized={columnsCustomized}
            />
          )}
          {/* Мобильный поиск (иконка с поповером) — между колонками и обновить. */}
          {searchable && (
            <Box sx={{ display: { xs: 'inline-flex', sm: 'none' } }}>
              <SearchInput placeholder={searchPlaceholder} />
            </Box>
          )}
          {/* Кнопка обновления: в серверном режиме рефетчит сам; в статическом
              (items) — зовёт onRefresh страницы. */}
          {(!isStatic || onRefresh) && (
            <Tooltip title="Обновить">
              <span>
                <IconButton
                  onClick={() => (onRefresh ? onRefresh() : refetch())}
                  disabled={onRefresh ? !!refreshing : isFetching}
                >
                  <RefreshIcon />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </Stack>
      </Stack>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {isApiError(error) ? error.message : 'Не удалось загрузить список'}
        </Alert>
      )}

      <Panel
        sx={{
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          // Не растягиваемся на всю высоту: при малом числе строк панель = высоте
          // контента (пагинация под последней строкой). При переполнении —
          // сжимаемся под доступную высоту, и тело таблицы скроллится.
          flex: '0 1 auto',
          minHeight: 0,
        }}
      >
        {isFetching && !isLoading && (
          // z-index выше залипающего заголовка таблицы (у него z-index 2),
          // иначе полосу видно только в зоне скроллбара справа.
          <LinearProgress
            sx={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 3 }}
          />
        )}

        <TableContainer ref={scrollRef} sx={{ flex: 1, overflow: 'auto' }}>
          {/* table-layout: fixed — ширины из заголовка, без «прыжка» при загрузке.
              Таблица заполняет контейнер (width 100%); minWidth — горизонтальный
              скролл, если не влезает. Колонки с явной width (напр. «Аккаунты» с
              чипами) НЕ масштабируются при ресайзе контейнера — лишнюю ширину
              забирают авто-колонки. Поэтому при сворачивании сайдбара чипы не
              перескакивают и виртуализатор не дёргается. */}
          <Table
            stickyHeader
            sx={{ tableLayout: 'fixed', minWidth: tableMinWidth }}
          >
            <TableHead>
              <TableRow>
                {visibleColumns.map((column, index) => {
                  const sortField = column.sortField;
                  const active = !!sortField && sort?.field === sortField;
                  const currentOrder = active ? sort.order : 'asc';
                  const hovered = hoveredField === sortField;
                  // На активном заголовке при наведении показываем
                  // противоположную стрелку — превью того, что будет по клику.
                  const direction =
                    active && hovered
                      ? currentOrder === 'asc'
                        ? 'desc'
                        : 'asc'
                      : currentOrder;
                  const tooltip = !active
                    ? 'Сортировать'
                    : currentOrder === 'asc'
                      ? 'По убыванию'
                      : 'По возрастанию';

                  return (
                    <TableCell
                      key={index}
                      align={column.align}
                      sortDirection={active ? currentOrder : false}
                      sx={{
                        bgcolor: 'background.paper',
                        fontWeight: 700,
                        width: column.width,
                      }}
                    >
                      {sortField ? (
                        <Tooltip title={tooltip} placement="top">
                          <TableSortLabel
                            active={active}
                            direction={direction}
                            onClick={() => handleSort(sortField)}
                            onMouseEnter={() => setHoveredField(sortField)}
                            onMouseLeave={() => setHoveredField(null)}
                          >
                            <Box sx={clamp2LinesSx}>{column.header}</Box>
                          </TableSortLabel>
                        </Tooltip>
                      ) : (
                        <Box sx={clamp2LinesSx}>{column.header}</Box>
                      )}
                    </TableCell>
                  );
                })}
                {hasActions && (
                  <TableCell
                    align="right"
                    sx={{
                      bgcolor: 'background.paper',
                      fontWeight: 700,
                      width: ACTIONS_COL_WIDTH,
                    }}
                  >
                    {actionsHeader}
                  </TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                // Скелетон-строки вместо одного спиннера.
                Array.from({ length: 6 }).map((_, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {visibleColumns.map((column, index) => (
                      <TableCell key={index} align={column.align}>
                        <Skeleton />
                      </TableCell>
                    ))}
                    {hasActions && (
                      <TableCell align="right">
                        <Skeleton />
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columnCount}
                    align="center"
                    sx={{ py: 6 }}
                  >
                    <Typography color="text.secondary">{emptyText}</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                <>
                  {paddingTop > 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={columnCount}
                        sx={{ height: paddingTop, p: 0, border: 0 }}
                      />
                    </TableRow>
                  )}
                  {virtualItems.map(virtualRow => {
                    const row = rows[virtualRow.index];
                    const selected =
                      selectedRowId != null && getRowId(row) === selectedRowId;
                    return (
                      <TableRow
                        key={getRowId(row)}
                        data-index={virtualRow.index}
                        ref={rowVirtualizer.measureElement}
                        hover
                        selected={selected}
                        onClick={onRowClick ? () => onRowClick(row) : undefined}
                        sx={onRowClick ? { cursor: 'pointer' } : undefined}
                      >
                        {visibleColumns.map((column, index) => (
                          <TableCell key={index} align={column.align}>
                            <Box
                              sx={
                                column.clamp === false
                                  ? undefined
                                  : clamp2LinesSx
                              }
                            >
                              {column.render(row)}
                            </Box>
                          </TableCell>
                        ))}
                        {hasActions && (
                          // Клик по действиям не должен триггерить onRowClick.
                          <TableCell
                            align="right"
                            onClick={event => event.stopPropagation()}
                          >
                            <Stack
                              direction="row"
                              sx={{
                                justifyContent: 'flex-end',
                                alignItems: 'center',
                              }}
                            >
                              {rowActions?.(row)}
                              {canDelete && (
                                <Tooltip title="Удалить">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => askDelete(row)}
                                  >
                                    <DeleteOutlinedIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Stack>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                  {paddingBottom > 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={columnCount}
                        sx={{ height: paddingBottom, p: 0, border: 0 }}
                      />
                    </TableRow>
                  )}
                </>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          sx={{ flexShrink: 0, borderTop: 1, borderColor: 'divider' }}
          count={total}
          page={page - 1}
          onPageChange={(_, newPage) => setPage(newPage + 1)}
          rowsPerPage={perPage}
          onRowsPerPageChange={event =>
            setPerPage(parseInt(event.target.value, 10))
          }
          rowsPerPageOptions={rowsPerPageOptions}
          labelRowsPerPage="На странице:"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}–${to} из ${count}`
          }
        />
      </Panel>

      <ConfirmDialog
        open={deleteOpen}
        title="Удалить запись?"
        message={
          deleteRow && confirmDeleteText
            ? confirmDeleteText(deleteRow)
            : 'Действие необратимо. Вместе с записью удалятся связанные данные.'
        }
        confirmLabel="Удалить"
        confirmColor="error"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </Box>
  );
}
