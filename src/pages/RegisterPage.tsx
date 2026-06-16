import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Controller, useForm } from 'react-hook-form';
import { Link as RouterLink, useNavigate } from 'react-router';

import { useNotify } from '../components/feedback/useNotify';
import { PasswordField } from '../components/ui/PasswordField';
import { Role } from '../features/auth/roles';
import { registerSchema, type RegisterValues } from '../features/auth/schemas';
import { useAuth } from '../features/auth/useAuth';
import { isApiError } from '../lib/api/ApiError';
import { applyApiErrorToForm } from '../lib/forms/applyApiErrorToForm';

// Выбор роли — только для демонстрации доступа по ролям (в реале назначение
// привилегированных ролей закрывают на бэке).
const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: Role.USER, label: 'Пользователь' },
  { value: Role.MANAGER, label: 'Менеджер' },
  { value: Role.ADMIN, label: 'Администратор' },
];

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();

  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: '',
      email: '',
      password: '',
      confirm: '',
      role: Role.USER,
    },
  });

  const onSubmit = handleSubmit(async values => {
    try {
      // confirm — только для проверки на клиенте, на бэк не шлём.
      const { confirm: _confirm, ...payload } = values;
      await registerUser(payload);
      notify('Аккаунт создан', { severity: 'success' });
      navigate('/', { replace: true });
    } catch (error) {
      if (!applyApiErrorToForm(error, setError)) {
        notify(
          isApiError(error) ? error.message : 'Не удалось зарегистрироваться',
          { severity: 'error' },
        );
      }
    }
  });

  return (
    <Stack component="form" spacing={2.5} onSubmit={onSubmit} noValidate>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Регистрация
      </Typography>

      <Controller
        name="full_name"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Имя"
            fullWidth
            autoComplete="name"
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="email"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Email"
            type="email"
            fullWidth
            autoComplete="email"
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="password"
        control={control}
        render={({ field, fieldState }) => (
          <PasswordField
            {...field}
            label="Пароль"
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
            label="Повторите пароль"
            fullWidth
            autoComplete="new-password"
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
          />
        )}
      />

      <Controller
        name="role"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            select
            label="Роль"
            fullWidth
            error={!!fieldState.error}
            helperText={
              fieldState.error?.message ?? 'Для проверки доступа по ролям'
            }
          >
            {ROLE_OPTIONS.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        )}
      />

      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={isSubmitting}
        startIcon={
          isSubmitting ? <CircularProgress size={18} color="inherit" /> : null
        }
      >
        Создать аккаунт
      </Button>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ textAlign: 'center' }}
      >
        Уже есть аккаунт?{' '}
        <Link component={RouterLink} to="/login">
          Вход
        </Link>
      </Typography>
    </Stack>
  );
}
