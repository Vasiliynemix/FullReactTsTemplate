import { alpha, type Components, type Theme } from '@mui/material/styles';

// Глобальные значения props по умолчанию и переопределения стилей для компонентов MUI.
// Это единственное место для настройки внешнего вида компонента на уровне всего
// приложения — предпочитайте его повторению `sx` на каждом экземпляре.
// Скроллбар под тему. Channel-переменные MUI (--mui-palette-*Channel)
// переключаются вместе с light/dark, поэтому ползунок виден на обеих темах.
// Экспортируем, чтобы buildTheme добавил рядом фон-градиент пресета.
export const scrollbarStyleOverrides = {
  '*': {
    scrollbarColor:
      'rgba(var(--mui-palette-text-primaryChannel) / 0.4) transparent',
    scrollbarWidth: 'thin',
  },
  '*::-webkit-scrollbar': {
    width: 10,
    height: 10,
  },
  '*::-webkit-scrollbar-track': {
    backgroundColor: 'transparent',
  },
  '*::-webkit-scrollbar-thumb': {
    borderRadius: 8,
    backgroundColor: 'rgba(var(--mui-palette-text-primaryChannel) / 0.4)',
    border: '2px solid transparent',
    backgroundClip: 'content-box',
  },
  '*::-webkit-scrollbar-thumb:hover': {
    backgroundColor: 'rgba(var(--mui-palette-text-primaryChannel) / 0.6)',
  },
} as const;

export const components: Components<Theme> = {
  MuiCssBaseline: {
    // Базовый вариант (без фон-градиента); buildTheme переопределит его,
    // добавив body-фон выбранного пресета.
    styleOverrides: { ...scrollbarStyleOverrides },
  },
  MuiInputBase: {
    styleOverrides: {
      // iOS Safari автоматически зумит страницу при фокусе на поле, у которого
      // font-size < 16px (а size="small"/плотность дают меньше). На мобиле
      // фиксируем 16px — зум пропадает; на десктопе размер прежний.
      input: ({ theme }) => ({
        [theme.breakpoints.down('sm')]: { fontSize: 16 },
      }),
    },
  },
  MuiSelect: {
    styleOverrides: {
      // Селект — это «кнопка», а не текст: при тапе не выделяем его содержимое.
      select: { userSelect: 'none' },
    },
  },
  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: {
      // Радиус и вес кнопок — из «характера» темы (vibe), задаётся пресетом.
      root: ({ theme }) => ({
        borderRadius: theme.vibe.buttonRadius,
        fontWeight: theme.vibe.buttonWeight,
        transition: theme.transitions.create(
          ['background-color', 'box-shadow', 'border-color', 'transform'],
          { duration: theme.transitions.duration.shorter },
        ),
        // Современный hover: лёгкий подъём вместо плоской вспышки цвета.
        '&:hover': { transform: 'translateY(-1px)' },
        '&:active': { transform: 'translateY(0)' },
      }),
      contained: ({ theme }) => ({
        '&:hover': {
          boxShadow: `0 6px 16px ${alpha(theme.palette.common.black, 0.22)}`,
        },
      }),
      text: ({ theme }) => ({
        '&:hover': {
          backgroundColor: alpha(theme.palette.primary.main, 0.1),
        },
      }),
      outlined: ({ theme }) => ({
        '&:hover': {
          backgroundColor: alpha(theme.palette.primary.main, 0.08),
        },
      }),
    },
  },
  MuiIconButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        transition: theme.transitions.create(
          ['background-color', 'transform'],
          { duration: theme.transitions.duration.shorter },
        ),
        '&:hover': {
          backgroundColor: alpha(theme.palette.primary.main, 0.12),
        },
      }),
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundImage: 'none',
      },
    },
  },
  // Карточки: стиль рамки задаёт «характер» темы (vibe.cardBorder).
  //  accent — акцентная рамка слева+снизу; soft — тонкая рамка по периметру;
  //  none — без рамки, лёгкая тень. var() — чтобы цвет переключался с темой.
  MuiCard: {
    styleOverrides: {
      root: ({ theme }) => {
        if (theme.vibe.cardBorder === 'none') {
          return { boxShadow: theme.shadows[3] };
        }
        if (theme.vibe.cardBorder === 'soft') {
          return { border: '1px solid var(--mui-palette-divider)' };
        }
        return {
          borderLeft: '2px solid var(--mui-palette-divider)',
          borderBottom: '2px solid var(--mui-palette-divider)',
        };
      },
    },
  },
  // Элементы навигации (используются боковой панелью). Правила `&.active`
  // стилизуют текущий маршрут через active-класс NavLink из react-router.
  MuiListItemButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: 8,
        // Фиксированная высота: лейбл в 2 строки вписывается внутрь и не
        // растягивает строку (высота всех пунктов одинаковая).
        height: 44,
        overflow: 'hidden',
        paddingTop: theme.spacing(0.75),
        paddingBottom: theme.spacing(0.75),
        paddingLeft: theme.spacing(2.5),
        paddingRight: theme.spacing(2.5),
        transition: theme.transitions.create(['padding', 'background-color'], {
          duration: theme.transitions.duration.standard,
        }),
        '&:hover': {
          backgroundColor: alpha(theme.palette.primary.main, 0.08),
        },
        '&.active': {
          backgroundColor: theme.palette.action.selected,
          color: theme.palette.primary.main,
          '& .MuiListItemIcon-root': { color: theme.palette.primary.main },
        },
      }),
    },
  },
  MuiListItemIcon: {
    styleOverrides: {
      root: ({ theme }) => ({
        minWidth: 0,
        marginRight: theme.spacing(2),
        justifyContent: 'center',
        transition: theme.transitions.create('margin', {
          duration: theme.transitions.duration.standard,
        }),
      }),
    },
  },
};
