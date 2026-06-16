import CloseIcon from '@mui/icons-material/Close';
import DateRangeIcon from '@mui/icons-material/DateRange';
import FilterListIcon from '@mui/icons-material/FilterList';
import SearchIcon from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import type { Theme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { TransitionGroup } from 'react-transition-group';

import { useLocalStorageState } from '../../hooks/useLocalStorageState';
import { MultiSelectField } from '../ui/MultiSelectField';

export interface FilterDef {
  /** Поле модели на бэке, например 'role'. */
  field: string;
  label: string;
  /** Тип контрола. По умолчанию 'multiselect'. */
  type?: 'multiselect' | 'select' | 'daterange';
  /** Оператор бэка. По умолчанию 'in' (multiselect) / 'eq' (select). */
  op?: string;
  /** Опции для multiselect/select. */
  options?: { value: string; label: string }[];
}

// Имя query-параметра фильтра: `field__op` (бэк разбирает сам).
// Для daterange используются два ключа (см. paramKeys), здесь — основной.
function paramKey(filter: FilterDef): string {
  const op = filter.op ?? (filter.type === 'select' ? 'eq' : 'in');
  return `${filter.field}__${op}`;
}

// Ключи диапазона дат: `field__ge` (от) и `field__le` (до).
function dateKeys(filter: FilterDef): { ge: string; le: string } {
  return { ge: `${filter.field}__ge`, le: `${filter.field}__le` };
}

// Все query-ключи фильтра (у daterange их два, у остальных — один).
function paramKeys(filter: FilterDef): string[] {
  if (filter.type === 'daterange') {
    const { ge, le } = dateKeys(filter);
    return [ge, le];
  }
  return [paramKey(filter)];
}

// Сколько совпадений показывать в меню добавления (фильтров может быть много).
const MAX_MENU_ITEMS = 50;

/**
 * Композируемые фильтры списка (в духе react-admin): кнопка «+ Фильтр» добавляет
 * предопределённый фильтр, значение уходит в URL (`field__op=...`) → ResourceList
 * шлёт его на бэк. Выбор запоминается в localStorage и бэкфиллится в URL при
 * следующем заходе. Меню добавления — с поиском (фильтров может быть сколько угодно).
 */
export function ResourceFilters({
  filters,
  storageKey,
}: {
  filters: FilterDef[];
  /** Ключ для запоминания активных фильтров. */
  storageKey: string;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  // Запомненные активные фильтры: { 'role__in': 'admin,manager' }.
  const [stored, setStored] = useLocalStorageState<Record<string, string>>(
    storageKey,
    {},
  );
  // Поля, добавленные кнопкой, но пока без значения (показываем пустой контрол).
  const [added, setAdded] = useState<Set<string>>(new Set());

  // Есть ли у фильтра значение в URL (учитывает оба ключа daterange).
  const hasValue = (filter: FilterDef) =>
    paramKeys(filter).some(k => searchParams.has(k));

  // Бэкфилл: при заходе без фильтров в URL — подставляем запомненные.
  useEffect(() => {
    const hasUrl = filters.some(hasValue);
    const entries = Object.entries(stored);
    if (hasUrl || entries.length === 0) return;
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of entries) next.set(key, value);
    setSearchParams(next, { replace: true });
    // hasValue зависит только от searchParams/filters — те уже в зависимостях.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, stored, searchParams, setSearchParams]);

  // Применить набор ключ→значение разом (URL + запоминание). Пустые — удаляем.
  const applyParams = (changes: Record<string, string>) => {
    setSearchParams(
      prev => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        next.set('page', '1'); // новый фильтр — на первую страницу
        return next;
      },
      { replace: true },
    );
    setStored(prev => {
      const next = { ...prev };
      for (const [key, value] of Object.entries(changes)) {
        if (value) next[key] = value;
        else delete next[key];
      }
      return next;
    });
  };

  const setFilter = (filter: FilterDef, csv: string) =>
    applyParams({ [paramKey(filter)]: csv });

  // Диапазон дат: «от» = начало дня, «до» = конец дня (пустые — снять).
  const setRange = (filter: FilterDef, from: string, to: string) => {
    const { ge, le } = dateKeys(filter);
    applyParams({
      [ge]: from ? `${from}T00:00:00` : '',
      [le]: to ? `${to}T23:59:59` : '',
    });
  };

  const removeFilter = (filter: FilterDef) => {
    setAdded(prev => {
      const next = new Set(prev);
      next.delete(filter.field);
      return next;
    });
    applyParams(Object.fromEntries(paramKeys(filter).map(k => [k, ''])));
  };

  // Видимые = есть значение в URL ИЛИ добавлены кнопкой. Остальные — в меню.
  const visible = filters.filter(f => hasValue(f) || added.has(f.field));
  const hidden = filters.filter(f => !hasValue(f) && !added.has(f.field));
  // Активные (с выбранным значением) — для сводки чипами на мобиле.
  const active = filters.filter(hasValue);

  // На узких экранах фильтры разворачиваются по кнопке (иначе занимают пол-экрана).
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('sm'),
  );
  const [panelOpen, setPanelOpen] = useState(false);

  // Краткое описание значения фильтра (для чипа-сводки).
  const summaryOf = (filter: FilterDef): string => {
    if (filter.type === 'daterange') {
      const { ge, le } = dateKeys(filter);
      const from = (searchParams.get(ge) ?? '').slice(0, 10);
      const to = (searchParams.get(le) ?? '').slice(0, 10);
      return rangeSummary(from, to) ?? '';
    }
    const values = (searchParams.get(paramKey(filter)) ?? '')
      .split(',')
      .filter(Boolean);
    return values
      .map(v => filter.options?.find(o => o.value === v)?.label ?? v)
      .join(', ');
  };

  // Контролы видимых фильтров (общие для мобилы и десктопа).
  const controls = (
    <TransitionGroup
      component={Stack}
      direction="row"
      sx={{ flexWrap: 'wrap', gap: 1, alignItems: 'center' }}
    >
      {visible.map(filter => {
        const isRange = filter.type === 'daterange';
        const key = paramKey(filter);
        const current = (searchParams.get(key) ?? '')
          .split(',')
          .filter(Boolean);
        // Для daterange достаём только дату (YYYY-MM-DD) из ISO-значений.
        const { ge, le } = dateKeys(filter);
        const from = (searchParams.get(ge) ?? '').slice(0, 10);
        const to = (searchParams.get(le) ?? '').slice(0, 10);
        return (
          <Collapse key={filter.field} orientation="horizontal" appear>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.25,
                width: isRange ? 'auto' : 190,
              }}
            >
              {isRange ? (
                <DateRangeFilter
                  label={filter.label}
                  from={from}
                  to={to}
                  onChange={(nextFrom, nextTo) =>
                    setRange(filter, nextFrom, nextTo)
                  }
                />
              ) : (
                <MultiSelectField
                  size="small"
                  label={filter.label}
                  value={current}
                  onChange={values => setFilter(filter, values.join(','))}
                  options={filter.options ?? []}
                />
              )}
              <IconButton
                size="small"
                aria-label="Убрать фильтр"
                onClick={() => removeFilter(filter)}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          </Collapse>
        );
      })}
    </TransitionGroup>
  );

  // Кнопка добавления фильтра (по одному из меню).
  const addButton = (
    <AddFilterButton
      items={hidden}
      onPick={filter => {
        setAdded(prev => new Set(prev).add(filter.field));
        if (isMobile) setPanelOpen(true);
      }}
    />
  );

  // Мобильная раскладка. Кнопка «Фильтры»:
  //  • нет добавленных фильтров → сразу меню выбора (без лишнего шага);
  //  • есть добавленные → разворачивает/сворачивает панель с контролами.
  // Так после «Скрыть» с пустыми фильтрами всегда можно снова открыть панель и
  // заполнить их (раньше упирались в пустое меню «ничего не найдено»).
  if (isMobile) {
    return (
      <Stack sx={{ width: '100%', gap: 1 }}>
        <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
          <AddFilterButton
            items={hidden}
            onPick={filter => {
              setAdded(prev => new Set(prev).add(filter.field));
              setPanelOpen(true);
            }}
            renderTrigger={open => (
              <Button
                size="small"
                variant="outlined"
                color={active.length ? 'primary' : 'inherit'}
                startIcon={<FilterListIcon />}
                onClick={event =>
                  visible.length === 0
                    ? open(event.currentTarget)
                    : setPanelOpen(prev => !prev)
                }
                sx={{ flexShrink: 0 }}
              >
                Фильтры{active.length ? ` · ${active.length}` : ''}
              </Button>
            )}
          />
          {!panelOpen && active.length > 0 && (
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'nowrap',
                gap: 0.5,
                overflowX: 'auto',
                flex: 1,
                minWidth: 0,
                py: 0.5,
              }}
            >
              {active.map(filter => (
                <Chip
                  key={filter.field}
                  size="small"
                  label={`${filter.label}: ${summaryOf(filter)}`}
                  onClick={() => setPanelOpen(true)}
                  onDelete={() => removeFilter(filter)}
                  sx={{ flexShrink: 0, maxWidth: 200 }}
                />
              ))}
            </Box>
          )}
        </Stack>
        <Collapse in={panelOpen} unmountOnExit>
          <Stack sx={{ gap: 1, mt: 0.5 }}>
            {controls}
            <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
              {/* Добавить ещё фильтр прямо из панели. */}
              <AddFilterButton
                items={hidden}
                onPick={filter =>
                  setAdded(prev => new Set(prev).add(filter.field))
                }
                renderTrigger={open => (
                  <Button
                    size="small"
                    startIcon={<FilterListIcon />}
                    onClick={event => open(event.currentTarget)}
                  >
                    Добавить фильтр
                  </Button>
                )}
              />
              <Button
                size="small"
                color="inherit"
                onClick={() => setPanelOpen(false)}
              >
                Скрыть
              </Button>
            </Stack>
          </Stack>
        </Collapse>
      </Stack>
    );
  }

  return (
    <Stack
      direction="row"
      sx={{ flexWrap: 'wrap', gap: 1, alignItems: 'center' }}
    >
      {controls}
      {addButton}
    </Stack>
  );
}

// Локальная дата YYYY-MM-DD со сдвигом в днях (для кнопок «Сегодня» и пр.).
function isoDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Быстрые пресеты диапазона: значение зашито в кнопку (offset в днях).
const RANGE_PRESETS: { label: string; offset: number }[] = [
  { label: 'Сегодня', offset: 0 },
  { label: 'Вчера', offset: -1 },
];

// Краткое описание выбранного диапазона для кнопки-триггера.
function rangeSummary(from: string, to: string): string | null {
  if (from && to) return from === to ? from : `${from} — ${to}`;
  if (from) return `от ${from}`;
  if (to) return `до ${to}`;
  return null;
}

/**
 * Фильтр по диапазону дат: компактный триггер (как у мультиселекта), сам выбор —
 * в поповере. Два календаря «От»/«До» (→ field__ge / field__le); если заполнена
 * одна дата — фильтруем только по этой границе. Кнопки-пресеты подставляют один
 * день в обе границы. Поповер не ломает раскладку тулбара на узких экранах.
 */
function DateRangeFilter({
  label,
  from,
  to,
  onChange,
}: {
  label: string;
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const summary = rangeSummary(from, to);

  return (
    <>
      <Tooltip title={label}>
        <Button
          variant="outlined"
          color={summary ? 'primary' : 'inherit'}
          size="small"
          startIcon={<DateRangeIcon />}
          onClick={e => setAnchor(e.currentTarget)}
          sx={{
            maxWidth: 220,
            textTransform: 'none',
            whiteSpace: 'nowrap',
            '& .MuiButton-startIcon': { mr: 0.5 },
          }}
        >
          <Box
            component="span"
            sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}
          >
            {summary ?? label}
          </Box>
        </Button>
      </Tooltip>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { width: 240 } } }}
      >
        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Typography variant="subtitle2">{label}</Typography>
          <TextField
            type="date"
            size="small"
            label="От"
            value={from}
            onChange={e => onChange(e.target.value, to)}
            slotProps={{ inputLabel: { shrink: true } }}
            fullWidth
          />
          <TextField
            type="date"
            size="small"
            label="До"
            value={to}
            onChange={e => onChange(from, e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            fullWidth
          />
          <Divider />
          <Stack direction="row" sx={{ gap: 0.5, flexWrap: 'wrap' }}>
            {RANGE_PRESETS.map(preset => {
              const date = isoDate(preset.offset);
              return (
                <Button
                  key={preset.label}
                  size="small"
                  variant="outlined"
                  onClick={() => onChange(date, date)}
                >
                  {preset.label}
                </Button>
              );
            })}
          </Stack>
          {summary && (
            <Button
              size="small"
              color="inherit"
              onClick={() => onChange('', '')}
            >
              Сбросить
            </Button>
          )}
        </Box>
      </Popover>
    </>
  );
}

function AddFilterButton({
  items,
  onPick,
  renderTrigger,
}: {
  items: FilterDef[];
  onPick: (filter: FilterDef) => void;
  /** Свой триггер вместо иконки (получает обработчик открытия меню). */
  renderTrigger?: (open: (el: HTMLElement) => void) => ReactNode;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [query, setQuery] = useState('');

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? items.filter(f => f.label.toLowerCase().includes(q))
      : items;
    return list.slice(0, MAX_MENU_ITEMS);
  }, [items, query]);

  const close = () => {
    setAnchor(null);
    setQuery('');
  };

  return (
    <>
      {renderTrigger ? (
        renderTrigger(el => setAnchor(el))
      ) : (
        <Tooltip title="Фильтр">
          <IconButton onClick={e => setAnchor(e.currentTarget)}>
            <FilterListIcon />
          </IconButton>
        </Tooltip>
      )}
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { width: 280, maxHeight: 360 } } }}
      >
        <Box sx={{ p: 1 }}>
          <TextField
            // Поиск в поповере: фокус сразу — ожидаемое поведение.
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            fullWidth
            size="small"
            placeholder="Поиск фильтра…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>
        <MenuList sx={{ pt: 0 }}>
          {matches.map(filter => (
            <MenuItem
              key={filter.field}
              onClick={() => {
                onPick(filter);
                close();
              }}
            >
              {filter.label}
            </MenuItem>
          ))}
          {matches.length === 0 && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ px: 2, py: 1 }}
            >
              Ничего не найдено
            </Typography>
          )}
        </MenuList>
      </Popover>
    </>
  );
}
