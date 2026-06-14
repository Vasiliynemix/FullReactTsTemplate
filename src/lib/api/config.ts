// Базовый URL бэкенда + префикс версии API. Меняется через VITE_API_URL (.env).
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? 'http://localhost:8080'
).replace(/\/+$/, '');

export const API_PREFIX = '/api/v1';
