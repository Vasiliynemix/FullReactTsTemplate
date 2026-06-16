import { zodResolver } from '@hookform/resolvers/zod';
import CloseIcon from '@mui/icons-material/Close';
import LoginIcon from '@mui/icons-material/Login';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router';

import { useNotify } from '../components/feedback/useNotify';
import { PasswordField } from '../components/ui/PasswordField';
import {
  type RememberedSession,
  rememberedSessions,
} from '../features/auth/rememberedSessions';
import { loginSchema, type LoginValues } from '../features/auth/schemas';
import { useAuth } from '../features/auth/useAuth';
import { isApiError } from '../lib/api/ApiError';
import { applyApiErrorToForm } from '../lib/forms/applyApiErrorToForm';

export function LoginPage() {
  const { login, resume } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  // Запомненные сессии для быстрого входа (держим в state — обновляем после
  // удаления/неудачного входа).
  const [sessions, setSessions] = useState<RememberedSession[]>(() =>
    rememberedSessions.list(),
  );
  // Email сессии, по которой сейчас идёт вход (для спиннера/блокировки).
  const [resumingEmail, setResumingEmail] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async values => {
    try {
      await login(values);
      notify('С возвращением!', { severity: 'success' });
      navigate(from, { replace: true });
    } catch (error) {
      // Ошибки валидации с бэка раскидываем по полям, остальное — тостом.
      if (!applyApiErrorToForm(error, setError)) {
        notify(isApiError(error) ? error.message : 'Не удалось войти', {
          severity: 'error',
        });
      }
    }
  });

  const handleResume = async (session: RememberedSession) => {
    setResumingEmail(session.email);
    try {
      await resume(session);
      notify(`С возвращением, ${session.email}!`, { severity: 'success' });
      navigate(from, { replace: true });
    } catch (error) {
      // resume уже забыл протухшую сессию — обновляем список.
      setSessions(rememberedSessions.list());
      notify(
        isApiError(error)
          ? error.message
          : 'Сессия устарела, войдите по паролю',
        { severity: 'error' },
      );
    } finally {
      setResumingEmail(null);
    }
  };

  const handleForget = (session: RememberedSession) => {
    rememberedSessions.remove(session.email);
    setSessions(rememberedSessions.list());
  };

  return (
    <Stack spacing={2.5}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Вход
      </Typography>

      {sessions.length > 0 && (
        <Stack spacing={1}>
          <Typography variant="body2" color="text.secondary">
            Быстрый вход
          </Typography>
          {sessions.map(session => {
            const busy = resumingEmail === session.email;
            return (
              <Stack
                key={session.email}
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center' }}
              >
                <Button
                  variant="outlined"
                  onClick={() => handleResume(session)}
                  disabled={Boolean(resumingEmail)}
                  startIcon={
                    busy ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <Avatar sx={{ width: 24, height: 24, fontSize: 13 }}>
                        {session.email[0]?.toUpperCase()}
                      </Avatar>
                    )
                  }
                  sx={{
                    flex: 1,
                    justifyContent: 'flex-start',
                    textTransform: 'none',
                    minWidth: 0,
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {session.email}
                  </Box>
                </Button>
                <Tooltip title="Удалить вход">
                  <IconButton
                    aria-label="Удалить вход"
                    onClick={() => handleForget(session)}
                    disabled={Boolean(resumingEmail)}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            );
          })}
          <Divider sx={{ pt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              или войдите
            </Typography>
          </Divider>
        </Stack>
      )}

      <Stack component="form" spacing={2.5} onSubmit={onSubmit} noValidate>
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
              autoComplete="current-password"
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
            />
          )}
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          startIcon={
            isSubmitting ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              <LoginIcon />
            )
          }
          disabled={isSubmitting || Boolean(resumingEmail)}
        >
          Войти
        </Button>
      </Stack>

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
