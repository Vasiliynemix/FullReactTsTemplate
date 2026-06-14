// Типы под единый контракт ответов бэкенда (app/schemas/response.py).
// Любой ответ: { status, data, meta? }. Ошибка: status=false + data:{code,message,details?}.

/** Машинные коды ошибок (ErrorCode на бэке). */
export type ErrorCode =
  | 'internal_error'
  | 'validation_error'
  | 'not_found'
  | 'conflict'
  | 'unauthorized'
  | 'forbidden'
  | 'rate_limited'
  | 'bad_request'
  | 'service_unavailable';

/** Метаданные ответа (request_id, пагинация, доменные расширения). */
export interface ResponseMeta {
  request_id?: string | null;
  page?: number | null;
  per_page?: number | null;
  total?: number | null;
  pages?: number | null;
  extra?: Record<string, unknown> | null;
}

/** Элемент details ошибки (для валидации — loc/msg/type). */
export interface ApiErrorDetail {
  loc?: (string | number)[];
  msg?: string;
  type?: string;
  [key: string]: unknown;
}

export interface ApiSuccess<T> {
  status: true;
  data: T;
  meta?: ResponseMeta | null;
}

export interface ApiErrorEnvelope {
  status: false;
  data: {
    code: ErrorCode;
    message: string;
    details?: ApiErrorDetail[] | null;
  };
  meta?: ResponseMeta | null;
}

export type ApiEnvelope<T> = ApiSuccess<T> | ApiErrorEnvelope;

/** Пара токенов (TokenPair на бэке). */
export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}
