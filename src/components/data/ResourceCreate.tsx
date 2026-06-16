import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import {
  Controller,
  type DefaultValues,
  type FieldValues,
  type Path,
  type Resolver,
  useForm,
} from 'react-hook-form';
import type { ZodType } from 'zod';

import { isApiError } from '../../lib/api/ApiError';
import { http } from '../../lib/api/client';
import { applyApiErrorToForm } from '../../lib/forms/applyApiErrorToForm';
import { sanitizeValues } from '../../lib/sanitize';
import { useNotify } from '../feedback/useNotify';
import { MultiSelectField } from '../ui/MultiSelectField';

export interface CreateField {
  name: string;
  label: string;
  /** Тип поля. По умолчанию 'text'. */
  type?:
    | 'text'
    | 'number'
    | 'multiline'
    | 'select'
    | 'multiselect'
    | 'password';
  /** Варианты для type='select'/'multiselect'. */
  options?: { value: string | number; label: string }[];
  placeholder?: string;
  helperText?: string;
  autoComplete?: string;
}

interface ResourceCreateProps<TValues extends FieldValues, TCreated> {
  /** Путь ручки. Может зависеть от значений (напр. depo/withdraw по kind). */
  path: string | ((values: TValues) => string);
  /** HTTP-метод. POST — создание; PUT — upsert (например, профиль). */
  method?: 'POST' | 'PUT';
  /** Zod-схема валидации формы. */
  schema: ZodType<TValues>;
  defaultValues: DefaultValues<TValues>;
  fields: CreateField[];
  /** Преобразовать значения формы в тело запроса (добавить user_id и т.п.). */
  transform?: (values: TValues) => unknown;
  /** Слать заголовок Idempotency-Key (создающие/денежные операции). По умолчанию да. */
  idempotency?: boolean;
  /** Колбэк с созданной записью (закрыть форму, обновить список и т.п.). */
  onSuccess?: (created: TCreated) => void;
  submitLabel?: string;
  successMessage?: string;
}

/**
 * Обобщённая форма создания записи (в духе react-admin `<Create>`): задаёшь
 * `path`, zod-схему и описание полей — RHF, валидация, POST с Idempotency-Key,
 * маппинг ошибок бэка на поля и тосты берутся на себя. Парная к ResourceList/
 * ResourceShow: добавить создание новой сущности = описать поля и путь.
 */
export function ResourceCreate<
  TValues extends FieldValues,
  TCreated = unknown,
>({
  path,
  schema,
  defaultValues,
  fields,
  transform,
  idempotency = true,
  onSuccess,
  submitLabel = 'Создать',
  successMessage = 'Запись создана',
  method = 'POST',
}: ResourceCreateProps<TValues, TCreated>) {
  const notify = useNotify();
  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = useForm<TValues>({
    // Обобщённый ZodType<TValues> не выводится в перегрузках zodResolver —
    // каст аргумента/результата (схема и так типизирована параметром TValues).
    resolver: zodResolver(schema as never) as Resolver<TValues>,
    defaultValues,
  });

  const onSubmit = handleSubmit(async values => {
    try {
      // Защита от HTML/скриптов: чистим все строковые поля до transform/отправки
      // (React и так экранирует на рендере — это defense-in-depth для хранилища).
      const clean = sanitizeValues(values);
      const body = transform ? transform(clean) : clean;
      // Idempotency-Key — чтобы повтор запроса (ретрай/двойной клик) не создал
      // дубль; бэк требует его для создающих/денежных операций.
      const headers = idempotency
        ? { 'Idempotency-Key': crypto.randomUUID() }
        : undefined;
      const url = typeof path === 'function' ? path(clean) : path;
      const created =
        method === 'PUT'
          ? await http.put<TCreated>(url, body, { headers })
          : await http.post<TCreated>(url, body, { headers });
      notify(successMessage, { severity: 'success' });
      onSuccess?.(created);
    } catch (error) {
      // Ошибки валидации бэка раскладываем по полям; иначе общий тост.
      if (!applyApiErrorToForm(error, setError)) {
        notify(
          isApiError(error) ? error.message : 'Не удалось создать запись',
          {
            severity: 'error',
          },
        );
      }
    }
  });

  return (
    <Stack component="form" spacing={2.5} onSubmit={onSubmit} noValidate>
      {fields.map(f => (
        <Controller
          key={f.name}
          name={f.name as Path<TValues>}
          control={control}
          render={({ field, fieldState }) =>
            f.type === 'multiselect' ? (
              // Множественный выбор (например, категории) — отдельный компонент.
              <MultiSelectField
                label={f.label}
                value={Array.isArray(field.value) ? field.value : []}
                onChange={field.onChange}
                options={f.options ?? []}
                error={!!fieldState.error}
                helperText={fieldState.error?.message ?? f.helperText}
              />
            ) : (
              <TextField
                {...field}
                value={field.value ?? ''}
                onChange={
                  f.type === 'number'
                    ? event =>
                        field.onChange(
                          event.target.value === ''
                            ? ''
                            : Number(event.target.value),
                        )
                    : field.onChange
                }
                label={f.label}
                type={
                  f.type === 'number'
                    ? 'number'
                    : f.type === 'password'
                      ? 'password'
                      : 'text'
                }
                select={f.type === 'select'}
                multiline={f.type === 'multiline'}
                minRows={f.type === 'multiline' ? 3 : undefined}
                placeholder={f.placeholder}
                autoComplete={f.autoComplete}
                fullWidth
                error={!!fieldState.error}
                helperText={fieldState.error?.message ?? f.helperText}
                // Меню select выше drawer'ов (modal+10/+20), иначе — позади.
                slotProps={
                  f.type === 'select'
                    ? {
                        select: {
                          MenuProps: {
                            sx: { zIndex: theme => theme.zIndex.modal + 30 },
                          },
                        },
                      }
                    : undefined
                }
              >
                {f.type === 'select' &&
                  f.options?.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
              </TextField>
            )
          }
        />
      ))}
      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={isSubmitting}
        startIcon={
          isSubmitting ? <CircularProgress size={18} color="inherit" /> : null
        }
      >
        {submitLabel}
      </Button>
    </Stack>
  );
}
