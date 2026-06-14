import { useColorScheme } from '@mui/material/styles';

export type ColorMode = 'light' | 'dark' | 'system';

/**
 * Тонкая обёртка над `useColorScheme` из MUI для обработки light/dark/system.
 *
 * - `mode` — выбор пользователя ('light' | 'dark' | 'system').
 * - `resolvedMode` — то, что реально применяется ('system' разрешается в light/dark).
 * - `setMode` задаёт конкретный выбор; `toggle` переключает между light и dark.
 */
export function useColorMode() {
  const { mode, setMode, systemMode } = useColorScheme();

  // `mode` равен undefined, пока клиент не подхватит сохранённое значение.
  const current: ColorMode = mode ?? 'system';
  const resolvedMode = current === 'system' ? (systemMode ?? 'light') : current;

  const toggle = () => {
    setMode(resolvedMode === 'dark' ? 'light' : 'dark');
  };

  return { mode: current, resolvedMode, setMode, toggle } as const;
}
