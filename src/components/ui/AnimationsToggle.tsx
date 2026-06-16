import Switch from '@mui/material/Switch';

import { useMotion } from '../../theme/useMotion';

/** Тумблер анимаций/переходов (по умолчанию учитывает prefers-reduced-motion). */
export function AnimationsToggle() {
  const { animations, setAnimations } = useMotion();
  return (
    <Switch
      checked={animations}
      onChange={(_, value) => setAnimations(value)}
      slotProps={{ input: { 'aria-label': 'Анимации' } }}
    />
  );
}
