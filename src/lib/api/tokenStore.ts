import type { TokenPair } from './types';

// Хранилище токенов (Bearer-режим). По умолчанию localStorage — переживает
// перезагрузку. Если нужна большая безопасность, бэкенд умеет cookie-режим
// (HttpOnly), тогда токены в JS не хранятся вовсе.
const ACCESS_KEY = 'auth:access_token';
const REFRESH_KEY = 'auth:refresh_token';

export const tokenStore = {
  getAccess(): string | null {
    return localStorage.getItem(ACCESS_KEY);
  },
  getRefresh(): string | null {
    return localStorage.getItem(REFRESH_KEY);
  },
  set(pair: TokenPair): void {
    localStorage.setItem(ACCESS_KEY, pair.access_token);
    localStorage.setItem(REFRESH_KEY, pair.refresh_token);
  },
  clear(): void {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};
