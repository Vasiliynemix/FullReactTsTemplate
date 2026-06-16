import { ApiError } from './ApiError';
import { API_BASE_URL, API_PREFIX } from './config';
import { tokenStore } from './tokenStore';
import type { ApiEnvelope, ResponseMeta, TokenPair } from './types';

type Query = Record<string, string | number | boolean | undefined | null>;

interface RequestOptions {
  method?: string;
  /** Тело запроса — будет сериализовано в JSON. */
  body?: unknown;
  /** query-параметры (undefined/null пропускаются). */
  params?: Query;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Подставлять Authorization и пытаться рефрешить токен (по умолчанию true).
   *  Для /auth/login и /auth/refresh ставим false. */
  auth?: boolean;
}

// --- Событие разлогина -------------------------------------------------------
// Когда рефреш не удался, клиент чистит токены и шлёт это событие — слой auth
// (или роутер) подписывается и уводит пользователя на логин.
const LOGOUT_EVENT = 'auth:logout';

export function onAuthLogout(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener(LOGOUT_EVENT, handler);
  return () => window.removeEventListener(LOGOUT_EVENT, handler);
}

function emitLogout(): void {
  window.dispatchEvent(new Event(LOGOUT_EVENT));
}

// --- Вспомогательное ---------------------------------------------------------
function buildUrl(path: string, params?: Query): string {
  const url = new URL(`${API_BASE_URL}${API_PREFIX}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function send(
  path: string,
  options: RequestOptions,
  withAuth: boolean,
): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    // ngrok-free на запросы из браузера отдаёт HTML-заглушку-предупреждение
    // вместо ответа API (JSON.parse тогда падает). Этот заголовок её отключает;
    // для обычного бэкенда он безвреден (неизвестные заголовки игнорируются).
    'ngrok-skip-browser-warning': 'true',
    ...(options.body !== undefined
      ? { 'Content-Type': 'application/json' }
      : {}),
    ...options.headers,
  };

  if (withAuth) {
    const access = tokenStore.getAccess();
    if (access) headers.Authorization = `Bearer ${access}`;
  }

  try {
    return await fetch(buildUrl(path, options.params), {
      method: options.method ?? 'GET',
      headers,
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch {
    // Сеть недоступна / запрос отменён на транспортном уровне.
    throw new ApiError({
      code: 'network_error',
      message: 'Не удалось связаться с сервером',
      status: 0,
    });
  }
}

/** Разбирает конверт ответа: возвращает {data, meta} при успехе, иначе бросает ApiError. */
async function unwrap<T>(
  response: Response,
): Promise<{ data: T; meta: ResponseMeta | null }> {
  const text = await response.text();
  const json = text ? (JSON.parse(text) as ApiEnvelope<T>) : null;

  if (response.ok) {
    // Успешный конверт с данными.
    if (json && json.status === true) {
      return { data: json.data, meta: json.meta ?? null };
    }
    // EmptyResponse (logout/delete) — тела data нет.
    return { data: undefined as T, meta: null };
  }

  // Ошибочный конверт единого формата.
  if (json && json.status === false) {
    throw new ApiError({
      code: json.data.code,
      message: json.data.message,
      status: response.status,
      details: json.data.details,
      requestId: json.meta?.request_id,
    });
  }

  // Не-конвертный ответ (теоретически невозможен — бэк всё оборачивает).
  throw new ApiError({
    code: 'internal_error',
    message: response.statusText || 'Запрос завершился ошибкой',
    status: response.status,
  });
}

// --- Авто-рефреш токена (single-flight) --------------------------------------
// Несколько параллельных запросов, получивших 401, ждут ОДИН общий рефреш.
let refreshPromise: Promise<TokenPair> | null = null;

function ensureRefresh(): Promise<TokenPair> {
  if (refreshPromise) return refreshPromise;

  const refresh_token = tokenStore.getRefresh();
  if (!refresh_token) {
    return Promise.reject(
      new ApiError({
        code: 'unauthorized',
        message: 'Нет refresh-токена',
        status: 401,
      }),
    );
  }

  refreshPromise = apiRequest<TokenPair>('/auth/refresh', {
    method: 'POST',
    body: { refresh_token },
    auth: false, // не подставляем Bearer и не зацикливаем рефреш
  }).then(pair => {
    tokenStore.set(pair);
    return pair;
  });

  // Сбрасываем кэш промиса после завершения (успех или провал).
  refreshPromise
    .finally(() => {
      refreshPromise = null;
    })
    .catch(() => {});

  return refreshPromise;
}

/**
 * Выполняет запрос с обработкой 401: при истёкшем access один раз обновляет
 * пару токенов и повторяет; если рефреш не удался — чистит токены и шлёт
 * событие разлогина. Возвращает сырой Response (распаковка — в unwrap).
 */
async function performRequest(
  path: string,
  options: RequestOptions,
): Promise<Response> {
  const withAuth = options.auth !== false;

  let response = await send(path, options, withAuth);

  if (response.status === 401 && withAuth && tokenStore.getRefresh()) {
    try {
      await ensureRefresh();
      response = await send(path, options, true); // повтор с новым токеном
    } catch {
      tokenStore.clear();
      emitLogout();
      throw new ApiError({
        code: 'unauthorized',
        message: 'Сессия истекла, войдите снова',
        status: 401,
      });
    }
  }

  return response;
}

/** Запрос к API. Возвращает уже распакованный `data`. */
export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const response = await performRequest(path, options);
  return (await unwrap<T>(response)).data;
}

/** То же, но возвращает и `meta` конверта (нужно для пагинации). */
export async function apiRequestWithMeta<T>(
  path: string,
  options: RequestOptions = {},
): Promise<{ data: T; meta: ResponseMeta | null }> {
  const response = await performRequest(path, options);
  return unwrap<T>(response);
}

/** Удобные методы поверх apiRequest. */
export const http = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ) => apiRequest<T>(path, { ...options, method: 'POST', body }),
  put: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ) => apiRequest<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ) => apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(
    path: string,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ) => apiRequest<T>(path, { ...options, method: 'DELETE' }),
};
