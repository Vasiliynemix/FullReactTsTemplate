/**
 * Лёгкая защита пользовательского ввода от HTML/скриптов (defense-in-depth).
 *
 * React и так экранирует текст при рендере (без dangerouslySetInnerHTML XSS не
 * выполнится), но мы дополнительно чистим значения ПЕРЕД отправкой на бэк, чтобы
 * в хранилище не попадал HTML/разметка. Переносы строк и табы сохраняем.
 */

// HTML-теги вида <...>. Внутренний текст остаётся (<b>hi</b> -> hi).
const HTML_TAGS = /<[^>]*>/g;
// Управляющие символы, КРОМЕ \t (U+0009) и \n (U+000A) — их сохраняем.
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u0008\u000B-\u001F\u007F]/g;

/** Чистит одну строку: убирает теги и управляющие символы, тримит края. */
export function sanitizeText(value: string): string {
  return value.replace(HTML_TAGS, '').replace(CONTROL_CHARS, '').trim();
}

/**
 * Чистит все строковые поля объекта (верхний уровень значений). Нестроковые
 * значения не трогаем. Возвращает новый объект того же типа.
 */
export function sanitizeValues<T extends Record<string, unknown>>(
  values: T,
): T {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(values)) {
    out[key] = typeof value === 'string' ? sanitizeText(value) : value;
  }
  return out as T;
}
