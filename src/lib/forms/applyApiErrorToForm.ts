import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { isApiError } from '../api/ApiError';

/**
 * Превращает ошибку валидации бэка (ApiError, code='validation_error',
 * details=[{loc,msg,...}]) в ошибки полей react-hook-form.
 *
 * Возвращает true, если хоть одно поле было помечено — тогда страница может НЕ
 * показывать общий тост (ошибки уже под полями).
 */
export function applyApiErrorToForm<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): boolean {
  if (
    !isApiError(error) ||
    error.code !== 'validation_error' ||
    !error.details
  ) {
    return false;
  }

  let applied = false;
  for (const detail of error.details) {
    // loc обычно вида ["body", "email"] — имя поля в конце.
    const loc = detail.loc;
    if (!loc || loc.length === 0) continue;
    const field = String(loc[loc.length - 1]);
    setError(field as Path<T>, {
      type: 'server',
      message: detail.msg ?? 'Некорректное значение',
    });
    applied = true;
  }
  return applied;
}
