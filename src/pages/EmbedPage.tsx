import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import { Panel } from '../components/ui/Panel';

// Нормализуем ввод: без схемы — подставляем https://.
function normalizeUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    return new URL(withScheme).toString();
  } catch {
    return null;
  }
}

// Цель прокси (тот же origin, что у админки) — для сайтов, которые запрещают
// iframe или ломаются в кросс-доменном контексте. Совпал origin → грузим через
// /embed-proxy (см. server.proxy в vite.config), иначе обычный внешний URL.
const PROXY_TARGET = import.meta.env.VITE_EMBED_PROXY_TARGET as
  | string
  | undefined;

function toFrameSrc(url: string): string {
  if (!PROXY_TARGET) return url;
  try {
    const target = new URL(PROXY_TARGET);
    const parsed = new URL(url);
    if (parsed.origin === target.origin) {
      return `/embed-proxy${parsed.pathname}${parsed.search}`;
    }
  } catch {
    // невалидный URL — отдаём как есть
  }
  return url;
}

/**
 * Песочница для встраивания внешней страницы через <iframe>. Вставляешь ссылку —
 * страница формируется ниже. Учти: многие сайты запрещают встраивание
 * (X-Frame-Options / CSP frame-ancestors) — тогда iframe останется пустым.
 */
export function EmbedPage() {
  const [input, setInput] = useState('');
  const [src, setSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    const url = normalizeUrl(input);
    if (!url) {
      setError('Введите корректную ссылку');
      setSrc(null);
      return;
    }
    setError(null);
    setSrc(url);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        gap: 2,
      }}
    >
      <Box>
        <Typography
          variant="h1"
          sx={{ fontSize: { xs: '1.4rem', sm: '2rem' } }}
        >
          Встроенная страница
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          Вставьте ссылку — она откроется во фрейме ниже.
        </Typography>
      </Box>

      <Stack
        direction="row"
        spacing={1}
        component="form"
        onSubmit={event => {
          event.preventDefault();
          load();
        }}
        sx={{ flexShrink: 0 }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder="https://example.com"
          value={input}
          onChange={event => setInput(event.target.value)}
          error={Boolean(error)}
          helperText={error}
        />
        <Box>
          <Button type="submit" variant="contained">
            Открыть
          </Button>
        </Box>
        {src && (
          <Tooltip title="Открыть в новой вкладке">
            <IconButton
              component="a"
              href={src}
              target="_blank"
              rel="noopener noreferrer"
            >
              <OpenInNewIcon />
            </IconButton>
          </Tooltip>
        )}
      </Stack>

      {src ? (
        <Panel
          sx={{
            flex: 1,
            minHeight: 0,
            overflow: 'hidden',
            display: 'flex',
            p: 0,
          }}
        >
          <Box
            component="iframe"
            src={toFrameSrc(src)}
            title="Встроенная страница"
            sx={{ flex: 1, width: '100%', border: 0 }}
            // sandbox при желании можно ужесточить; referrerPolicy — поменьше утечек.
            referrerPolicy="no-referrer"
          />
        </Panel>
      ) : (
        <Alert severity="info" sx={{ flexShrink: 0 }}>
          Многие сайты запрещают встраивание (X-Frame-Options / CSP). Если фрейм
          пустой — сайт блокирует показ внутри iframe, это не ошибка приложения.
        </Alert>
      )}
    </Box>
  );
}
