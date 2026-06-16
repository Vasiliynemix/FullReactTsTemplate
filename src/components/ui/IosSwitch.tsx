import { styled } from '@mui/material/styles';
import Switch from '@mui/material/Switch';

/**
 * Компактный переключатель в стиле iOS. Включённое состояние — в primary-цвете
 * темы (var() — чтобы менялся с light/dark). Используется, например, для
 * показа/скрытия колонок.
 */
export const IosSwitch = styled(Switch)(({ theme }) => ({
  width: 32,
  height: 18,
  padding: 0,
  display: 'flex',
  flexShrink: 0,
  '& .MuiSwitch-switchBase': {
    padding: 2,
    transitionDuration: '250ms',
    '&.Mui-checked': {
      transform: 'translateX(14px)',
      color: '#fff',
      '& + .MuiSwitch-track': {
        opacity: 1,
        backgroundColor: 'var(--mui-palette-primary-main)',
      },
    },
  },
  '& .MuiSwitch-thumb': {
    width: 14,
    height: 14,
    boxShadow: 'none',
    color: '#fff',
  },
  '& .MuiSwitch-track': {
    borderRadius: 9,
    backgroundColor: 'rgba(128, 128, 128, 0.4)',
    opacity: 1,
    transition: theme.transitions.create('background-color'),
  },
}));
