import VisibilityOffIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField, { type TextFieldProps } from '@mui/material/TextField';
import { forwardRef, useState } from 'react';

/**
 * Поле пароля с переключателем видимости (точки ↔ текст). Поведение обычного
 * TextField — пробрасываем все пропсы; ref уходит на нативный input (для RHF).
 */
export const PasswordField = forwardRef<HTMLInputElement, TextFieldProps>(
  function PasswordField({ slotProps, ...props }, ref) {
    const [show, setShow] = useState(false);

    return (
      <TextField
        {...props}
        type={show ? 'text' : 'password'}
        inputRef={ref}
        slotProps={{
          ...slotProps,
          input: {
            ...(slotProps?.input as object),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label={show ? 'Скрыть пароль' : 'Показать пароль'}
                  onClick={() => setShow(value => !value)}
                  edge="end"
                  size="small"
                >
                  {show ? (
                    <VisibilityOffIcon fontSize="small" />
                  ) : (
                    <VisibilityIcon fontSize="small" />
                  )}
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
    );
  },
);
