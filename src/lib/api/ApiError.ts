import type { ApiErrorDetail, ErrorCode } from './types';

/**
 * Единая ошибка API. Бросается клиентом при `status:false` в конверте, при
 * не-2xx ответе или при сетевой ошибке. Несёт машинный `code`, HTTP-`status`,
 * `details` (например ошибки валидации) и `requestId` для трассировки.
 */
export class ApiError extends Error {
  /** Машинный код (ErrorCode) либо 'network_error' при отсутствии ответа. */
  readonly code: ErrorCode | 'network_error';
  /** HTTP-статус (0, если ответа не было). */
  readonly status: number;
  readonly details?: ApiErrorDetail[];
  readonly requestId?: string;

  constructor(params: {
    code: ErrorCode | 'network_error';
    message: string;
    status: number;
    details?: ApiErrorDetail[] | null;
    requestId?: string | null;
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.code = params.code;
    this.status = params.status;
    this.details = params.details ?? undefined;
    this.requestId = params.requestId ?? undefined;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
