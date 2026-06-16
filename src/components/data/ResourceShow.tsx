import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { isApiError } from '../../lib/api/ApiError';
import { http } from '../../lib/api/client';

export interface ShowField<T> {
  /** Уникальный ключ поля (для React и порядка). */
  key: string;
  /** Подпись поля. */
  label: ReactNode;
  /** Значение (форматированное отображение). */
  render: (record: T) => ReactNode;
  /** Растянуть поле на всю ширину сетки (для длинных значений/списков). */
  fullWidth?: boolean;
}

interface ResourceShowProps<T> {
  /** Путь ресурса, например '/users'. Не нужен, если передан `record`. */
  path?: string;
  /** Идентификатор записи — запрос идёт на `${path}/${id}`. */
  id?: string | number | null;
  /** Готовая запись вместо запроса (например, уже есть в кэше списка). */
  record?: T;
  fields: ShowField<T>[];
  /** Заголовок/подзаголовок шапки карточки. */
  title?: (record: T) => ReactNode;
  subtitle?: (record: T) => ReactNode;
  emptyText?: string;
  /** Доп. контент под полями (вложенная таблица, действия и т.п.). */
  children?: (record: T) => ReactNode;
  /** Срок свежести запроса, мс. */
  staleTime?: number;
}

/**
 * Обобщённая карточка одной записи (в духе react-admin `<Show>`): задаёшь
 * `path` + `id` (или готовый `record`) и описание полей — загрузка, ошибки и
 * раскладка «подпись/значение» берутся на себя. Парная к ResourceList: добавить
 * показ новой сущности = описать поля и подставить путь.
 */
export function ResourceShow<T>({
  path,
  id,
  record,
  fields,
  title,
  subtitle,
  emptyText = 'Запись не найдена',
  children,
  staleTime,
}: ResourceShowProps<T>) {
  // Запрос включаем только если нет готовой записи и есть path + id.
  const enabled = record === undefined && Boolean(path) && id != null;

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['resource', path, 'one', id],
    queryFn: () => http.get<T>(`${path}/${id}`),
    enabled,
    staleTime,
  });

  const item = record ?? data;

  if (enabled && isLoading) {
    return (
      <Box sx={{ flex: 1, display: 'grid', placeItems: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        {isApiError(error) ? error.message : 'Не удалось загрузить запись'}
      </Alert>
    );
  }

  if (!item) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography color="text.secondary">{emptyText}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {(title || subtitle) && (
        <Box>
          {title && (
            <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
              {title(item)}
            </Typography>
          )}
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle(item)}
            </Typography>
          )}
        </Box>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
          columnGap: 3,
          rowGap: 2,
        }}
      >
        {fields.map(field => (
          <Box
            key={field.key}
            sx={{ gridColumn: field.fullWidth ? '1 / -1' : undefined }}
          >
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                color: 'text.secondary',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                mb: 0.5,
              }}
            >
              {field.label}
            </Typography>
            {/* pre-wrap — сохраняем переносы строк в тексте (например, bio). */}
            <Box sx={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
              {field.render(item)}
            </Box>
          </Box>
        ))}
      </Box>

      {children && (
        <>
          <Divider />
          {children(item)}
        </>
      )}
    </Box>
  );
}
