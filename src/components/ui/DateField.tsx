type DateInput = string | number | Date | null | undefined;

interface DateFieldProps {
  /** Время в UTC: ISO-строка, миллисекунды или Date. */
  value: DateInput;
  /** Опции форматирования Intl (переопределяют showTime). */
  options?: Intl.DateTimeFormatOptions;
  /** Показывать время (когда options не заданы). По умолчанию да. */
  showTime?: boolean;
  /** Локаль вывода. По умолчанию ru-RU. */
  locale?: string;
  /** Текст при пустом значении. */
  empty?: string;
}

/**
 * Преобразует UTC-вход в Date. Если строка без таймзоны (бэк отдаёт naive UTC),
 * дополняем 'Z', иначе JS распарсит её как локальное время — будет сдвиг.
 */
function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) return value;
  if (typeof value === 'number') return new Date(value);

  const hasTime = value.includes('T');
  const hasTimezone = /([zZ])|([+-]\d{2}:?\d{2})$/.test(value);
  const normalized = hasTime && !hasTimezone ? `${value}Z` : value;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Отображение даты/времени в человекочитаемом виде в локальной таймзоне.
 * Вход — любое UTC-время, формат настраивается через `options`/`showTime`.
 * В `title` (подсказка при наведении) — исходное UTC.
 */
export function DateField({
  value,
  options,
  showTime = true,
  locale = 'ru-RU',
  empty = '—',
}: DateFieldProps) {
  const date = toDate(value);
  if (!date) return <>{empty}</>;

  const formatOptions: Intl.DateTimeFormatOptions = options ?? {
    dateStyle: 'medium',
    ...(showTime ? { timeStyle: 'short' } : {}),
  };

  return (
    <time dateTime={date.toISOString()} title={date.toISOString()}>
      {new Intl.DateTimeFormat(locale, formatOptions).format(date)}
    </time>
  );
}
