import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { type ReactNode, useState } from 'react';

export interface MultiSelectOption {
  value: string | number;
  label: string;
}

interface MultiSelectFieldProps {
  label?: ReactNode;
  /** Текущее значение — массив выбранных value. */
  value: (string | number)[];
  /** Новый массив выбранных value. */
  onChange: (value: (string | number)[]) => void;
  options: MultiSelectOption[];
  error?: boolean;
  helperText?: ReactNode;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  /** Текст кнопки закрытия меню. */
  doneLabel?: string;
}

/**
 * Поле множественного выбора: значение — массив, выбранное показываем чипами.
 * Контролируемый компонент (value/onChange), по аналогии с DateField. Меню не
 * закрывается при выборе (multiple) — внизу кнопка «Готово» сворачивает его
 * (при длинном списке трудно найти пустое место для клика вне меню).
 */
export function MultiSelectField({
  label,
  value,
  onChange,
  options,
  error,
  helperText,
  fullWidth = true,
  size = 'medium',
  doneLabel = 'Готово',
}: MultiSelectFieldProps) {
  const [open, setOpen] = useState(false);

  return (
    <TextField
      select
      size={size}
      label={label}
      value={value}
      fullWidth={fullWidth}
      error={error}
      helperText={helperText}
      onChange={event =>
        // MUI Select с multiple отдаёт массив в target.value.
        onChange(event.target.value as unknown as (string | number)[])
      }
      slotProps={{
        select: {
          multiple: true,
          open,
          onOpen: () => setOpen(true),
          onClose: () => setOpen(false),
          // Меню выше drawer'ов (они на modal+10/+20), иначе откроется позади.
          MenuProps: { sx: { zIndex: theme => theme.zIndex.modal + 30 } },
          renderValue: selected => (
            // Чипы в ОДНУ строку: поле не растёт. Переполнение просто обрезаем
            // (без переноса и без полосы прокрутки — она тоже распирала высоту).
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'nowrap',
                gap: 0.5,
                overflow: 'hidden',
                maxWidth: '100%',
              }}
            >
              {(selected as (string | number)[]).map(val => (
                <Chip
                  key={val}
                  size="small"
                  label={options.find(o => o.value === val)?.label ?? val}
                  sx={{ flexShrink: 0 }}
                />
              ))}
            </Box>
          ),
        },
      }}
    >
      {options.map(option => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}

      {/* Липкий футер с кнопкой закрытия. onMouseDown preventDefault — чтобы не
          уводить фокус/не выбирать «пункт»; это не MenuItem, значения не меняет. */}
      <Box
        sx={{
          position: 'sticky',
          bottom: 0,
          p: 1,
          bgcolor: 'background.paper',
          borderTop: 1,
          borderColor: 'divider',
        }}
        onMouseDown={event => event.preventDefault()}
        onKeyDown={event => event.stopPropagation()}
      >
        <Button fullWidth size="small" onClick={() => setOpen(false)}>
          {doneLabel}
        </Button>
      </Box>
    </TextField>
  );
}
