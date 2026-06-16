import { useEffect } from 'react';
import { useSearchParams } from 'react-router';

import { useLocalStorageState } from './useLocalStorageState';

interface PaginationParams {
  /** Номер страницы с 1 (как на бэке). */
  page: number;
  perPage: number;
  setPage: (page: number) => void;
  setPerPage: (perPage: number) => void;
}

/**
 * Пагинация, синхронизированная с URL (?page=&per_page=) и с localStorage.
 *
 * - URL — источник правды текущего вида: можно открыть/расшарить ссылку и сразу
 *   попасть на нужную страницу с нужным размером.
 * - `per_page` дополнительно сохраняется в localStorage как личное предпочтение:
 *   при заходе без параметра в URL подставляется оно, а не дефолт.
 *
 * @param storageKey ключ для сохранения предпочитаемого размера страницы
 */
export function usePaginationParams(
  storageKey: string,
  defaultPerPage = 20,
): PaginationParams {
  const [searchParams, setSearchParams] = useSearchParams();
  const [storedPerPage, setStoredPerPage] = useLocalStorageState(
    storageKey,
    defaultPerPage,
  );

  const urlPage = searchParams.get('page');
  const urlPerPage = searchParams.get('per_page');

  const page = Number(urlPage) || 1;
  // Размер: из URL, иначе сохранённое предпочтение пользователя.
  const perPage = Number(urlPerPage) || storedPerPage;

  // Дописываем недостающие параметры в URL, чтобы путь всегда отражал то, что
  // реально уходит на бэк (и ссылку можно было сразу открыть).
  useEffect(() => {
    if (urlPage && urlPerPage) return;
    const next = new URLSearchParams(searchParams);
    if (!urlPage) next.set('page', String(page));
    if (!urlPerPage) next.set('per_page', String(perPage));
    setSearchParams(next, { replace: true });
  }, [urlPage, urlPerPage, page, perPage, searchParams, setSearchParams]);

  const setPage = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    next.set('per_page', String(perPage));
    setSearchParams(next, { replace: true });
  };

  const setPerPage = (nextPerPage: number) => {
    setStoredPerPage(nextPerPage); // запомнить предпочтение
    const next = new URLSearchParams(searchParams);
    next.set('per_page', String(nextPerPage));
    next.set('page', '1'); // при смене размера — на первую страницу
    setSearchParams(next, { replace: true });
  };

  return { page, perPage, setPage, setPerPage };
}
