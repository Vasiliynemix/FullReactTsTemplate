import ClearIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Popover from '@mui/material/Popover';
import type { Theme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';

interface SearchInputProps {
  placeholder?: string;
  /** Имя query-параметра (по умолчанию 'q'). */
  paramKey?: string;
  /** Задержка перед записью в URL, мс. */
  debounceMs?: number;
}

/**
 * Поле поиска. Значение живёт в URL (?q=...) — ссылку можно расшарить, а список
 * читает его сам. Ввод дебаунсится; при изменении сбрасываем page на 1. На узких
 * экранах сворачивается в иконку-лупу с поповером (экономит место в тулбаре).
 */
export function SearchInput({
  placeholder = 'Поиск…',
  paramKey = 'q',
  debounceMs = 350,
}: SearchInputProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlValue = searchParams.get(paramKey) ?? '';
  const [value, setValue] = useState(urlValue);

  // Подхватываем внешние изменения URL (назад/вперёд) во время рендера —
  // канонический паттерн вместо setState в эффекте.
  const [prevUrlValue, setPrevUrlValue] = useState(urlValue);
  if (urlValue !== prevUrlValue) {
    setPrevUrlValue(urlValue);
    setValue(urlValue);
  }

  // Дебаунс: пишем в URL спустя паузу после ввода.
  useEffect(() => {
    const id = setTimeout(() => {
      if (value === (searchParams.get(paramKey) ?? '')) return;
      const next = new URLSearchParams(searchParams);
      if (value) next.set(paramKey, value);
      else next.delete(paramKey);
      next.set('page', '1'); // новый поиск — на первую страницу
      setSearchParams(next, { replace: true });
    }, debounceMs);
    return () => clearTimeout(id);
  }, [value, paramKey, debounceMs, searchParams, setSearchParams]);

  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('sm'),
  );
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const field = (
    <TextField
      // В поповере фокус сразу на поле — ожидаемое поведение.
      // eslint-disable-next-line jsx-a11y/no-autofocus
      autoFocus={isMobile}
      size="small"
      placeholder={placeholder}
      value={value}
      onChange={event => setValue(event.target.value)}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
          endAdornment: value ? (
            <IconButton
              size="small"
              aria-label="Очистить"
              onClick={() => setValue('')}
            >
              <ClearIcon fontSize="small" />
            </IconButton>
          ) : null,
        },
      }}
      sx={{ width: isMobile ? '100%' : 280 }}
    />
  );

  if (!isMobile) return field;

  // Мобильная версия: иконка-лупа рядом с другими кнопками + поповер с полем.
  return (
    <>
      <Tooltip title={value ? `Поиск: ${value}` : 'Поиск'}>
        <IconButton
          aria-label="Поиск"
          color={value ? 'primary' : 'default'}
          onClick={event => setAnchor(event.currentTarget)}
        >
          {/* Точка-бейдж — явный признак, что в поиске что-то введено. */}
          <Badge color="primary" variant="dot" invisible={!value}>
            <SearchIcon />
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 260 } } }}
      >
        <Box sx={{ p: 1 }}>{field}</Box>
      </Popover>
    </>
  );
}
