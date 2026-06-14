import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { type FormEvent, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';

import { useNotify } from '../components/feedback/useNotify';
import { Role } from '../features/auth/roles';
import { useAuth } from '../features/auth/useAuth';
import { isApiError } from '../lib/api/ApiError';

// Выбор роли — только для демонстрации доступа по ролям (в реале назначение
// привилегированных ролей закрывают на бэке).
const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: Role.USER, label: 'Пользователь' },
  { value: Role.MANAGER, label: 'Менеджер' },
  { value: Role.ADMIN, label: 'Администратор' },
];

export function RegisterPage() {
  const { register } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<Role>(Role.USER);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await register({ email, password, full_name: fullName, role });
      notify('Аккаунт создан', { severity: 'success' });
      navigate('/', { replace: true });
    } catch (error) {
      notify(
        isApiError(error) ? error.message : 'Не удалось зарегистрироваться',
        {
          severity: 'error',
        },
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Stack component="form" spacing={2.5} onSubmit={onSubmit}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Регистрация
      </Typography>
      <TextField
        label="Имя"
        value={fullName}
        onChange={event => setFullName(event.target.value)}
        required
        fullWidth
        autoComplete="name"
      />
      <TextField
        label="Email"
        type="email"
        value={email}
        onChange={event => setEmail(event.target.value)}
        required
        fullWidth
        autoComplete="email"
      />
      <TextField
        label="Пароль"
        type="password"
        value={password}
        onChange={event => setPassword(event.target.value)}
        required
        fullWidth
        autoComplete="new-password"
      />
      <TextField
        select
        label="Роль"
        value={role}
        onChange={event => setRole(event.target.value as Role)}
        fullWidth
        helperText="Для проверки доступа по ролям"
      >
        {ROLE_OPTIONS.map(option => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={submitting}
        startIcon={
          submitting ? <CircularProgress size={18} color="inherit" /> : null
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
