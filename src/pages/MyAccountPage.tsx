import { zodResolver } from '@hookform/resolvers/zod';
import LockResetIcon from '@mui/icons-material/LockReset';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { useNotify } from '../components/feedback/useNotify';
import { DateField } from '../components/ui/DateField';
import { PasswordField } from '../components/ui/PasswordField';
import { changePassword } from '../features/auth/api';
import { useAuth } from '../features/auth/useAuth';
import type { User } from '../features/users/types';
import { isApiError } from '../lib/api/ApiError';
import { http } from '../lib/api/client';
import { applyApiErrorToForm } from '../lib/forms/applyApiErrorToForm';

// Схема формы смены пароля: новый ≥ 8 символов и совпадает с подтверждением.
const passwordSchema = z
  .object({
    current_password: z.string().min(1, 'Введите текущий пароль'),
    new_password: z.string().min(8, 'Минимум 8 символов'),
    confirm: z.string().min(1, 'Повторите пароль'),
  })
  .refine(values => values.new_password === values.confirm, {
    path: ['confirm'],
    message: 'Пароли не совпадают',
  });
type PasswordValues = z.infer<typeof passwordSchema>;

export function MyAccountPage() {
  const { user: principal } = useAuth();
  const notify = useNotify();

  // Полные данные текущего пользователя (email/имя/роль/счета) — по id из токена.
  const { data, isLoading, isError } = useQuery({
    queryKey: ['user', principal?.id],
    queryFn: () => http.get<User>(`/users/${principal?.id}`),
    enabled: Boolean(principal?.id),
  });

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current_password: '', new_password: '', confirm: '' },
  });

  const onSubmit = handleSubmit(async values => {
    try {
      await changePassword({
        current_password: values.current_password,
        new_password: values.new_password,
      });
      notify('Пароль изменён', { severity: 'success' });
      reset();
    } catch (error) {
      if (!applyApiErrorToForm(error, setError)) {
        notify(
          isApiError(error) ? error.message : 'Не удалось сменить пароль',
          {
            severity: 'error',
          },
        );
      }
    }
  });

  const totalBalance = (data?.accounts ?? []).reduce(
    (sum, account) => sum + account.balance,
    0,
  );

  return (
    <Stack spacing={3}>
      <Typography variant="h1" sx={{ fontSize: { xs: '1.4rem', sm: '2rem' } }}>
        Мой аккаунт
      </Typography>

      {/* Карточка с данными пользователя. */}
      <Card>
        <CardContent>
          {isLoading ? (
            <Box sx={{ display: 'grid', placeItems: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : isError || !data ? (
            <Alert severity="error">Не удалось загрузить данные аккаунта</Alert>
          ) : (
            <Stack spacing={2.5}>
              <Stack
                direction="row"
                spacing={2}
                sx={{ alignItems: 'center', flexWrap: 'wrap' }}
              >
                <Avatar
                  src={data.profile?.avatar_url ?? undefined}
                  alt={data.full_name}
                  sx={{ width: 64, height: 64 }}
                >
                  {data.full_name?.[0]?.toUpperCase()}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="h6" noWrap>
                    {data.full_name}
                  </Typography>
                  <Typography color="text.secondary" noWrap>
                    {data.email}
                  </Typography>
                </Box>
              </Stack>

              <Divider />

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                  columnGap: 3,
                  rowGap: 2,
                }}
              >
                <Field label="Email" value={data.email} />
                <Field label="Имя" value={data.full_name} />
                <Field
                  label="Роль"
                  value={
                    <Chip label={data.role} size="small" color="secondary" />
                  }
                />
                <Field
                  label="Статус"
                  value={
                    <Chip
                      label={data.is_active ? 'Активен' : 'Неактивен'}
                      size="small"
                      color={data.is_active ? 'success' : 'default'}
                      variant="outlined"
                    />
                  }
                />
                <Field
                  label="В системе с"
                  value={<DateField value={data.created_at} showTime={false} />}
                />
                <Field
                  label="Счетов"
                  value={`${data.accounts.length} · ${(totalBalance / 100).toLocaleString('ru-RU')} ₽`}
                />
              </Box>
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Смена пароля. */}
      <Card>
        <CardContent>
          <Stack
            component="form"
            spacing={2.5}
            onSubmit={onSubmit}
            noValidate
            sx={{ maxWidth: 420 }}
          >
            <Typography variant="h6">Смена пароля</Typography>

            <Controller
              name="current_password"
              control={control}
              render={({ field, fieldState }) => (
                <PasswordField
                  {...field}
                  label="Текущий пароль"
                  fullWidth
                  autoComplete="current-password"
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />
            <Controller
              name="new_password"
              control={control}
              render={({ field, fieldState }) => (
                <PasswordField
                  {...field}
                  label="Новый пароль"
                  fullWidth
                  autoComplete="new-password"
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />
            <Controller
              name="confirm"
              control={control}
              render={({ field, fieldState }) => (
                <PasswordField
                  {...field}
                  label="Повторите новый пароль"
                  fullWidth
                  autoComplete="new-password"
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                />
              )}
            />

            <Button
              type="submit"
              variant="contained"
              startIcon={
                isSubmitting ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <LockResetIcon />
                )
              }
              disabled={isSubmitting}
              sx={{ alignSelf: 'flex-start' }}
            >
              Сменить пароль
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

// Подпись + значение в сетке карточки.
function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Box>
      <Typography
        variant="caption"
        sx={{
          display: 'block',
          color: 'text.secondary',
          textTransform: 'uppercase',
          letterSpacing: 0.5,
          mb: 0.5,
        }}
      >
        {label}
      </Typography>
      <Box sx={{ wordBreak: 'break-word' }}>{value}</Box>
    </Box>
  );
}
