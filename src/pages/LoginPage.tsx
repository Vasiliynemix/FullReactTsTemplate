import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { type FormEvent, useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router';

import { useNotify } from '../components/feedback/useNotify';
import { useAuth } from '../features/auth/useAuth';
import { isApiError } from '../lib/api/ApiError';

export function LoginPage() {
  const { login } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await login({ email, password });
      notify('С возвращением!', { severity: 'success' });
      navigate(from, { replace: true });
    } catch (error) {
      notify(isApiError(error) ? error.message : 'Не удалось войти', {
        severity: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Stack component="form" spacing={2.5} onSubmit={onSubmit}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Вход
      </Typography>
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
        autoComplete="current-password"
      />
      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={submitting}
        startIcon={
          submitting ? <CircularProgress size={18} color="inherit" /> : null
        }
      >
        Войти
      </Button>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ textAlign: 'center' }}
      >
        Нет аккаунта?{' '}
        <Link component={RouterLink} to="/register">
          Регистрация
        </Link>
      </Typography>
    </Stack>
  );
}
