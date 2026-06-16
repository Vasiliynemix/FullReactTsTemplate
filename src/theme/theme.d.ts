// Расширение модуля для пользовательских токенов темы.

declare module '@mui/material/styles' {
  interface Theme {
    /** Размеры layout приложения, используемые компонентами каркаса. */
    layout: {
      drawerWidth: number;
      drawerWidthCollapsed: number;
    };
    /** «Характер» темы: стили кнопок/карточек, которые читают базовые компоненты
     *  (задаётся пресетом в buildTheme). */
    vibe: {
      buttonRadius: number;
      buttonWeight: number;
      cardBorder: 'accent' | 'soft' | 'none';
    };
  }
  interface ThemeOptions {
    layout?: {
      drawerWidth?: number;
      drawerWidthCollapsed?: number;
    };
    vibe?: {
      buttonRadius?: number;
      buttonWeight?: number;
      cardBorder?: 'accent' | 'soft' | 'none';
    };
  }

  // Пример — добавьте пользовательский цвет палитры, затем задайте его значения
  // в `palette.ts` и используйте его как <Button color="brand">:
  //
  // interface Palette {
  //   brand: Palette['primary'];
  // }
  // interface PaletteOptions {
  //   brand?: PaletteOptions['primary'];
  // }
}

// declare module '@mui/material/Button' {
//   interface ButtonPropsColorOverrides {
//     brand: true;
//   }
// }

export {};
