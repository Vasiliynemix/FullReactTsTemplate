import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { apiRequestWithMeta } from '../../lib/api/client';

export interface ListResult<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
}

export type ListQuery = Record<
  string,
  string | number | boolean | undefined | null
>;

export interface ResourceListOptions {
  /** Срок свежести, мс (0 — всегда «stale»). */
  staleTime?: number;
  refetchOnWindowFocus?: boolean;
  refetchInterval?: number | false;
  /** Доп. query-параметры сверх URL (программные фильтры). */
  query?: ListQuery;
  /** Выполнять запрос (false — в режиме локальных данных). */
  enabled?: boolean;
}

/**
 * Загружает страницу коллекции `path`. Все параметры (page/per_page/sort/q и
 * любые фильтры) передаются как есть в `params` — бэк сам их разбирает.
 */
export async function fetchList<T>(
  path: string,
  params: ListQuery,
): Promise<ListResult<T>> {
  const { data, meta } = await apiRequestWithMeta<T[]>(path, { params });
  return {
    items: data,
    total: meta?.total ?? data.length,
    page: (meta?.page ?? Number(params.page)) || 1,
    perPage: (meta?.per_page ?? Number(params.per_page)) || data.length,
  };
}

/**
 * Обобщённый список ресурса. `params` — полный набор query (обычно из URL).
 * `keepPreviousData` — без мигания при смене страницы/фильтров.
 */
export function useResourceList<T>(
  path: string,
  params: ListQuery,
  options: ResourceListOptions = {},
) {
  return useQuery({
    queryKey: ['resource', path, 'list', params],
    queryFn: () => fetchList<T>(path, params),
    enabled: options.enabled ?? true,
    placeholderData: keepPreviousData,
    staleTime: options.staleTime ?? 0,
    refetchOnWindowFocus: options.refetchOnWindowFocus ?? true,
    refetchInterval: options.refetchInterval ?? false,
  });
}
