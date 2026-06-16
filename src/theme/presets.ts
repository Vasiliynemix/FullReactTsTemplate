import type { PaletteOptions } from '@mui/material/styles';

/**
 * Пресет темы = самостоятельный дизайн: палитры (светлая + тёмная — ОБЕ
 * обязательны), форма, «характер» (кнопки/карточки/шрифт) и опциональный
 * фон-градиент. Выбор сохраняется в localStorage. Новая тема = объект в массиве.
 */
export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  /** Скругление углов всей темы. */
  borderRadius: number;
  /** Цвета превью в настройках: [primary, secondary, фон]. */
  preview: [string, string, string];
  light: PaletteOptions;
  dark: PaletteOptions;

  // --- «характер» дизайна (всё опционально, со здравыми дефолтами) ---
  /** Семейство шрифтов темы (serif/mono и т.п.). */
  fontFamily?: string;
  /** ВЕРХНИЙ РЕГИСТР на кнопках. */
  buttonUppercase?: boolean;
  /** Радиус кнопок (PILL = таблетка). По умолчанию = borderRadius. */
  buttonRadius?: number;
  /** Жирность кнопок. */
  buttonWeight?: number;
  /** Стиль рамки карточек: accent (слева+снизу) | soft (тонкая) | none (тень). */
  cardBorder?: 'accent' | 'soft' | 'none';
  /** Фон-градиент body для светлой/тёмной схемы (CSS background). */
  bgGradientLight?: string;
  bgGradientDark?: string;
}

const PILL = 999;
const SERIF = '"Georgia", "Times New Roman", serif';
const MONO = '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace';

export const themePresets: ThemePreset[] = [
  {
    id: 'remnawave-page',
    name: 'Remnawave Page',
    description:
      'Лендинг Remnawave: тёмный фон и неоновый фиолетово-голубой градиент',
    borderRadius: 16,
    preview: ['#A78BFA', '#22D3EE', '#07060f'],
    cardBorder: 'none',
    buttonRadius: PILL,
    buttonWeight: 600,
    bgGradientLight:
      'linear-gradient(160deg, #f3f1fd 0%, #eef2fe 50%, #ecf9fd 100%)',
    bgGradientDark:
      'linear-gradient(160deg, #07060f 0%, #0e0a1f 45%, #081326 100%)',
    light: {
      primary: { main: '#7C3AED' },
      secondary: { main: '#0891B2' },
      background: { default: '#f0edfb', paper: '#fbfaff' },
      text: { primary: '#171326', secondary: '#5b5670' },
      divider: 'rgba(124, 58, 237, 0.18)',
    },
    dark: {
      primary: { main: '#A78BFA' },
      secondary: { main: '#22D3EE' },
      background: { default: '#07060f', paper: '#130f24' },
      text: { primary: '#ece9fb', secondary: '#a39db9' },
      divider: 'rgba(167, 139, 250, 0.28)',
    },
  },
  {
    id: 'indigo',
    name: 'Индиго & Персик',
    description: 'Глубокий индиго с тёплым персиковым акцентом',
    borderRadius: 10,
    preview: ['#2B2A4C', '#EEA78B', '#f6f7f9'],
    cardBorder: 'accent',
    light: {
      primary: { main: '#2B2A4C' },
      secondary: { main: '#EEA78B' },
      background: { default: '#eeeef5', paper: '#fbfaff' },
      text: { primary: '#1a1d21', secondary: '#5f6571' },
      divider: '#EEA78B',
    },
    dark: {
      primary: { main: '#8B89C9' },
      secondary: { main: '#EEA78B' },
      background: { default: '#15131f', paper: '#1e1b2e' },
      text: { primary: '#e7e5f2', secondary: '#a6a2be' },
      divider: 'rgba(238, 167, 139, 0.3)',
    },
  },
  {
    id: 'ocean',
    name: 'Океан',
    description: 'Прохладная бирюза, оранжевый акцент, мягкий градиент',
    borderRadius: 12,
    preview: ['#0E7490', '#F97316', '#f2f7f9'],
    cardBorder: 'soft',
    buttonRadius: PILL,
    bgGradientLight:
      'linear-gradient(160deg, #f2f7f9 0%, #eef6f8 55%, #fff5ec 100%)',
    bgGradientDark:
      'linear-gradient(160deg, #0b1620 0%, #0c1822 55%, #15110d 100%)',
    light: {
      primary: { main: '#0E7490' },
      secondary: { main: '#F97316' },
      background: { default: '#e6f1f4', paper: '#f4fafb' },
      text: { primary: '#0f2730', secondary: '#4b626c' },
      divider: 'rgba(14, 116, 144, 0.22)',
    },
    dark: {
      primary: { main: '#38BDF8' },
      secondary: { main: '#FB923C' },
      background: { default: '#0b1620', paper: '#11212e' },
      text: { primary: '#e2f1f7', secondary: '#9fb3bd' },
      divider: 'rgba(56, 189, 248, 0.28)',
    },
  },
  {
    id: 'emerald',
    name: 'Изумруд',
    description: 'Природный зелёный, янтарь, кнопки капсом',
    borderRadius: 8,
    preview: ['#047857', '#D97706', '#f3f8f5'],
    cardBorder: 'accent',
    buttonUppercase: true,
    buttonWeight: 700,
    light: {
      primary: { main: '#047857' },
      secondary: { main: '#D97706' },
      background: { default: '#e6f3ec', paper: '#f5fbf7' },
      text: { primary: '#10241c', secondary: '#4f6157' },
      divider: 'rgba(4, 120, 87, 0.2)',
    },
    dark: {
      primary: { main: '#34D399' },
      secondary: { main: '#FBBF24' },
      background: { default: '#0c1714', paper: '#122019' },
      text: { primary: '#e3f2ec', secondary: '#9db8ac' },
      divider: 'rgba(52, 211, 153, 0.26)',
    },
  },
  {
    id: 'amethyst',
    name: 'Аметист',
    description: 'Фиолетовый с розовым, скруглённые карточки и градиент',
    borderRadius: 16,
    preview: ['#6D28D9', '#DB2777', '#f7f5fb'],
    cardBorder: 'none',
    buttonRadius: PILL,
    bgGradientLight: 'linear-gradient(160deg, #f7f5fb 0%, #fdf2f8 100%)',
    bgGradientDark: 'linear-gradient(160deg, #160f22 0%, #1c1018 100%)',
    light: {
      primary: { main: '#6D28D9' },
      secondary: { main: '#DB2777' },
      background: { default: '#f0e9fa', paper: '#fcf8ff' },
      text: { primary: '#221833', secondary: '#5e5470' },
      divider: 'rgba(109, 40, 217, 0.2)',
    },
    dark: {
      primary: { main: '#A78BFA' },
      secondary: { main: '#F472B6' },
      background: { default: '#160f22', paper: '#1f1630' },
      text: { primary: '#ece5f7', secondary: '#b1a4c8' },
      divider: 'rgba(167, 139, 250, 0.28)',
    },
  },
  {
    id: 'remnawave',
    name: 'Ночная синь',
    description:
      'Тёмная панель: глубокий navy и сине-голубой градиентный акцент',
    borderRadius: 12,
    preview: ['#5B8DEF', '#22D3EE', '#0b1120'],
    cardBorder: 'soft',
    buttonRadius: 10,
    buttonWeight: 600,
    bgGradientLight:
      'linear-gradient(160deg, #eef2fb 0%, #eaf1fb 55%, #e9f6fb 100%)',
    bgGradientDark:
      'linear-gradient(160deg, #080b14 0%, #0a0f1c 55%, #0a1422 100%)',
    light: {
      primary: { main: '#2563EB' },
      secondary: { main: '#0891B2' },
      background: { default: '#eef2fb', paper: '#f8fbff' },
      text: { primary: '#0e1626', secondary: '#566076' },
      divider: 'rgba(37, 99, 235, 0.18)',
    },
    dark: {
      primary: { main: '#5B8DEF' },
      secondary: { main: '#22D3EE' },
      background: { default: '#080b14', paper: '#101827' },
      text: { primary: '#e6edfb', secondary: '#94a3bd' },
      divider: 'rgba(91, 141, 239, 0.26)',
    },
  },
  {
    id: 'telegram',
    name: 'Telegram',
    description: 'Чистый голубой Telegram: светлый чат и тёмно-синяя ночь',
    borderRadius: 12,
    preview: ['#2AABEE', '#229ED9', '#17212b'],
    cardBorder: 'soft',
    buttonRadius: PILL,
    light: {
      primary: { main: '#2AABEE' },
      secondary: { main: '#229ED9' },
      background: { default: '#eef3f6', paper: '#ffffff' },
      text: { primary: '#0f1722', secondary: '#5a6b7b' },
      divider: 'rgba(42, 171, 238, 0.2)',
    },
    dark: {
      primary: { main: '#54A9EB' },
      secondary: { main: '#6AB7FF' },
      background: { default: '#17212b', paper: '#1f2c3a' },
      text: { primary: '#e7eef5', secondary: '#9bb0c3' },
      divider: 'rgba(84, 169, 235, 0.28)',
    },
  },
  {
    id: 'vk',
    name: 'VK',
    description: 'Фирменный синий ВКонтакте на чистых светлых поверхностях',
    borderRadius: 10,
    preview: ['#0077FF', '#3F8AE0', '#19191a'],
    cardBorder: 'soft',
    buttonRadius: 8,
    buttonWeight: 600,
    light: {
      primary: { main: '#0077FF' },
      secondary: { main: '#3F8AE0' },
      background: { default: '#edeef0', paper: '#ffffff' },
      text: { primary: '#0a0f19', secondary: '#626d7a' },
      divider: 'rgba(0, 119, 255, 0.18)',
    },
    dark: {
      primary: { main: '#4D9DFF' },
      secondary: { main: '#71AAEB' },
      background: { default: '#19191a', paper: '#232324' },
      text: { primary: '#e7e8ea', secondary: '#9ea0a6' },
      divider: 'rgba(77, 157, 255, 0.26)',
    },
  },
  {
    id: 'max',
    name: 'MAX',
    description: 'Сине-фиолетовый градиент мессенджера MAX',
    borderRadius: 14,
    preview: ['#3B5BFF', '#A45DEB', '#0e1020'],
    cardBorder: 'none',
    buttonRadius: PILL,
    bgGradientLight: 'linear-gradient(160deg, #f1f2fd 0%, #f7f1fd 100%)',
    bgGradientDark: 'linear-gradient(160deg, #0e1020 0%, #170f24 100%)',
    light: {
      primary: { main: '#3B5BFF' },
      secondary: { main: '#A45DEB' },
      background: { default: '#eef0fc', paper: '#fbfaff' },
      text: { primary: '#161a2e', secondary: '#5b6076' },
      divider: 'rgba(59, 91, 255, 0.18)',
    },
    dark: {
      primary: { main: '#7C8CFF' },
      secondary: { main: '#C08BF5' },
      background: { default: '#0e1020', paper: '#181a2e' },
      text: { primary: '#e7e8f7', secondary: '#a2a5c2' },
      divider: 'rgba(124, 140, 255, 0.28)',
    },
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    description: 'Зелёный WhatsApp: бежевый чат и тёмно-зелёная ночь',
    borderRadius: 12,
    preview: ['#25D366', '#128C7E', '#0b141a'],
    cardBorder: 'soft',
    buttonRadius: PILL,
    light: {
      primary: { main: '#128C7E' },
      secondary: { main: '#25D366' },
      background: { default: '#ece5dd', paper: '#ffffff' },
      text: { primary: '#10231f', secondary: '#54655f' },
      divider: 'rgba(18, 140, 126, 0.2)',
    },
    dark: {
      primary: { main: '#25D366' },
      secondary: { main: '#00A884' },
      background: { default: '#0b141a', paper: '#1f2c34' },
      text: { primary: '#e4ebe8', secondary: '#93a3a0' },
      divider: 'rgba(37, 211, 102, 0.26)',
    },
  },
  {
    id: 'slate',
    name: 'Графит',
    description: 'Сдержанный графит, синий акцент, кнопки капсом',
    borderRadius: 6,
    preview: ['#334155', '#2563EB', '#f4f6f8'],
    cardBorder: 'soft',
    buttonUppercase: true,
    light: {
      primary: { main: '#334155' },
      secondary: { main: '#2563EB' },
      background: { default: '#e9eef3', paper: '#f8fafc' },
      text: { primary: '#18202b', secondary: '#566173' },
      divider: 'rgba(51, 65, 85, 0.18)',
    },
    dark: {
      primary: { main: '#94A3B8' },
      secondary: { main: '#60A5FA' },
      background: { default: '#0f141b', paper: '#161d27' },
      text: { primary: '#e7ebf1', secondary: '#9aa6b6' },
      divider: 'rgba(148, 163, 184, 0.24)',
    },
  },
  {
    id: 'sunset',
    name: 'Закат',
    description: 'Тёплый оранжево-розовый градиент, капсульные кнопки',
    borderRadius: 14,
    preview: ['#EA580C', '#DB2777', '#fff7ed'],
    cardBorder: 'none',
    buttonRadius: PILL,
    bgGradientLight:
      'linear-gradient(160deg, #fff7ed 0%, #fef2f2 50%, #fdf2f8 100%)',
    bgGradientDark: 'linear-gradient(160deg, #1b1109 0%, #1a0f12 100%)',
    light: {
      primary: { main: '#EA580C' },
      secondary: { main: '#DB2777' },
      background: { default: '#fbe9da', paper: '#fff9f3' },
      text: { primary: '#2a1409', secondary: '#7c5a4a' },
      divider: 'rgba(234, 88, 12, 0.2)',
    },
    dark: {
      primary: { main: '#FB923C' },
      secondary: { main: '#F472B6' },
      background: { default: '#1b1109', paper: '#241611' },
      text: { primary: '#fbe9dc', secondary: '#c2a392' },
      divider: 'rgba(251, 146, 60, 0.28)',
    },
  },
  {
    id: 'aurora',
    name: 'Аврора',
    description: 'Бирюза переходит в фиолетовый, мягкий градиент',
    borderRadius: 12,
    preview: ['#14B8A6', '#8B5CF6', '#f2fbfa'],
    cardBorder: 'soft',
    bgGradientLight: 'linear-gradient(160deg, #f2fbfa 0%, #f5f3ff 100%)',
    bgGradientDark: 'linear-gradient(160deg, #0b1817 0%, #140f22 100%)',
    light: {
      primary: { main: '#14B8A6' },
      secondary: { main: '#8B5CF6' },
      background: { default: '#e6f5f1', paper: '#f5fdfb' },
      text: { primary: '#0c2422', secondary: '#48635f' },
      divider: 'rgba(20, 184, 166, 0.2)',
    },
    dark: {
      primary: { main: '#2DD4BF' },
      secondary: { main: '#A78BFA' },
      background: { default: '#0b1817', paper: '#10201e' },
      text: { primary: '#def5f1', secondary: '#9bb8b2' },
      divider: 'rgba(45, 212, 191, 0.26)',
    },
  },
  {
    id: 'cherry',
    name: 'Вишня',
    description: 'Сочная вишня с янтарём, кнопки капсом',
    borderRadius: 10,
    preview: ['#BE123C', '#F59E0B', '#fdf3f5'],
    cardBorder: 'accent',
    buttonUppercase: true,
    light: {
      primary: { main: '#BE123C' },
      secondary: { main: '#F59E0B' },
      background: { default: '#f9e6ea', paper: '#fff6f8' },
      text: { primary: '#2a0d14', secondary: '#6e4a51' },
      divider: 'rgba(190, 18, 60, 0.2)',
    },
    dark: {
      primary: { main: '#FB7185' },
      secondary: { main: '#FBBF24' },
      background: { default: '#1a0d11', paper: '#241318' },
      text: { primary: '#f7e3e7', secondary: '#c99aa3' },
      divider: 'rgba(251, 113, 133, 0.28)',
    },
  },
  {
    id: 'pine',
    name: 'Хвоя',
    description: 'Глубокий лесной зелёный с лаймом',
    borderRadius: 8,
    preview: ['#166534', '#84CC16', '#f3f7f1'],
    cardBorder: 'soft',
    light: {
      primary: { main: '#166534' },
      secondary: { main: '#84CC16' },
      background: { default: '#e6f1e2', paper: '#f5fbf3' },
      text: { primary: '#11210f', secondary: '#4f6149' },
      divider: 'rgba(22, 101, 52, 0.2)',
    },
    dark: {
      primary: { main: '#4ADE80' },
      secondary: { main: '#A3E635' },
      background: { default: '#0c150b', paper: '#121d10' },
      text: { primary: '#e6f3e2', secondary: '#a6bda0' },
      divider: 'rgba(74, 222, 128, 0.26)',
    },
  },
  {
    id: 'sky',
    name: 'Небо',
    description: 'Чистый синий с циан-акцентом и градиентом',
    borderRadius: 12,
    preview: ['#2563EB', '#06B6D4', '#f1f6fd'],
    cardBorder: 'none',
    bgGradientLight: 'linear-gradient(160deg, #f1f6fd 0%, #f0fbff 100%)',
    bgGradientDark: 'linear-gradient(160deg, #0b1320 0%, #0a1a22 100%)',
    light: {
      primary: { main: '#2563EB' },
      secondary: { main: '#06B6D4' },
      background: { default: '#e4eefb', paper: '#f6fbff' },
      text: { primary: '#0e1f33', secondary: '#4a6079' },
      divider: 'rgba(37, 99, 235, 0.2)',
    },
    dark: {
      primary: { main: '#60A5FA' },
      secondary: { main: '#22D3EE' },
      background: { default: '#0b1320', paper: '#101b2b' },
      text: { primary: '#e3edfb', secondary: '#9fb2cc' },
      divider: 'rgba(96, 165, 250, 0.28)',
    },
  },
  {
    id: 'lavender',
    name: 'Лаванда',
    description: 'Нежный фиолетово-розовый, очень круглые формы',
    borderRadius: 18,
    preview: ['#7C3AED', '#EC4899', '#faf5ff'],
    cardBorder: 'none',
    buttonRadius: PILL,
    bgGradientLight: 'linear-gradient(160deg, #faf5ff 0%, #fdf2f8 100%)',
    bgGradientDark: 'linear-gradient(160deg, #140f22 0%, #1c1018 100%)',
    light: {
      primary: { main: '#7C3AED' },
      secondary: { main: '#EC4899' },
      background: { default: '#f1e7fb', paper: '#fdf8ff' },
      text: { primary: '#1f1633', secondary: '#5d5273' },
      divider: 'rgba(124, 58, 237, 0.18)',
    },
    dark: {
      primary: { main: '#C4B5FD' },
      secondary: { main: '#F9A8D4' },
      background: { default: '#150f24', paper: '#1e1633' },
      text: { primary: '#efe9fb', secondary: '#b8acce' },
      divider: 'rgba(196, 181, 253, 0.28)',
    },
  },
  {
    id: 'mocha',
    name: 'Мокко',
    description: 'Тёплая земляная гамма, serif-шрифт',
    borderRadius: 8,
    preview: ['#92400E', '#D97706', '#faf6f1'],
    cardBorder: 'accent',
    fontFamily: SERIF,
    light: {
      primary: { main: '#92400E' },
      secondary: { main: '#D97706' },
      background: { default: '#f2e7d8', paper: '#fdf8f1' },
      text: { primary: '#2a1c0f', secondary: '#6e5a47' },
      divider: 'rgba(146, 64, 14, 0.2)',
    },
    dark: {
      primary: { main: '#E0A96D' },
      secondary: { main: '#FBBF24' },
      background: { default: '#17110b', paper: '#211810' },
      text: { primary: '#f3e9dc', secondary: '#c2ad94' },
      divider: 'rgba(224, 169, 109, 0.26)',
    },
  },
  {
    id: 'neon',
    name: 'Неон',
    description: 'Тёмный киберпанк: циан и фуксия, моно-шрифт, свечение',
    borderRadius: 14,
    preview: ['#06B6D4', '#D946EF', '#f2fafb'],
    cardBorder: 'none',
    buttonRadius: PILL,
    buttonUppercase: true,
    fontFamily: MONO,
    bgGradientLight: 'linear-gradient(160deg, #f2fafb 0%, #fdf4ff 100%)',
    bgGradientDark:
      'radial-gradient(900px 500px at 15% -10%, rgba(34,211,238,0.10), transparent 60%), linear-gradient(160deg, #0a0f1a 0%, #120a1c 100%)',
    light: {
      primary: { main: '#06B6D4' },
      secondary: { main: '#D946EF' },
      background: { default: '#e4f4f7', paper: '#f5fdfe' },
      text: { primary: '#0c2026', secondary: '#496067' },
      divider: 'rgba(6, 182, 212, 0.2)',
    },
    dark: {
      primary: { main: '#22D3EE' },
      secondary: { main: '#F0ABFC' },
      background: { default: '#0a0f1a', paper: '#0f1626' },
      text: { primary: '#dbf3f7', secondary: '#93b3bd' },
      divider: 'rgba(34, 211, 238, 0.3)',
    },
  },
  {
    id: 'rose',
    name: 'Розе',
    description: 'Тёплая розовая палитра, капсульные кнопки',
    borderRadius: 12,
    preview: ['#E11D48', '#FB7185', '#fdf2f4'],
    cardBorder: 'accent',
    buttonRadius: PILL,
    light: {
      primary: { main: '#E11D48' },
      secondary: { main: '#FB7185' },
      background: { default: '#f9e6ec', paper: '#fff5f8' },
      text: { primary: '#2a0e14', secondary: '#6e4951' },
      divider: 'rgba(225, 29, 72, 0.2)',
    },
    dark: {
      primary: { main: '#FB7185' },
      secondary: { main: '#FDA4AF' },
      background: { default: '#1a0d10', paper: '#241317' },
      text: { primary: '#f8e4e8', secondary: '#caa0a8' },
      divider: 'rgba(251, 113, 133, 0.28)',
    },
  },
  {
    id: 'mint',
    name: 'Мята',
    description: 'Свежий мятный с изумрудным акцентом',
    borderRadius: 10,
    preview: ['#0D9488', '#34D399', '#f1faf8'],
    cardBorder: 'soft',
    light: {
      primary: { main: '#0D9488' },
      secondary: { main: '#34D399' },
      background: { default: '#e2f4ee', paper: '#f4fcf9' },
      text: { primary: '#0c241f', secondary: '#48635c' },
      divider: 'rgba(13, 148, 136, 0.2)',
    },
    dark: {
      primary: { main: '#5EEAD4' },
      secondary: { main: '#6EE7B7' },
      background: { default: '#0a1715', paper: '#10201d' },
      text: { primary: '#ddf4ef', secondary: '#9bbab2' },
      divider: 'rgba(94, 234, 212, 0.26)',
    },
  },
  {
    id: 'goldgraphite',
    name: 'Золото & Графит',
    description: 'Премиум: графит с золотом, serif, капс, градиент',
    borderRadius: 6,
    preview: ['#1f2937', '#CA8A04', '#f7f6f3'],
    cardBorder: 'none',
    buttonUppercase: true,
    fontFamily: SERIF,
    bgGradientLight: 'linear-gradient(160deg, #f7f6f3 0%, #faf7ef 100%)',
    bgGradientDark: 'linear-gradient(160deg, #0e1116 0%, #15110a 100%)',
    light: {
      primary: { main: '#1f2937' },
      secondary: { main: '#CA8A04' },
      background: { default: '#f0ece0', paper: '#fdfbf4' },
      text: { primary: '#14181f', secondary: '#525a66' },
      divider: 'rgba(202, 138, 4, 0.25)',
    },
    dark: {
      primary: { main: '#9CA3AF' },
      secondary: { main: '#EAB308' },
      background: { default: '#0e1116', paper: '#161a21' },
      text: { primary: '#e8eaee', secondary: '#9aa1ad' },
      divider: 'rgba(234, 179, 8, 0.28)',
    },
  },
  {
    id: 'midnight',
    name: 'Полночь',
    description:
      'Супер-тёмная: кромешный чёрный фон, спокойный нефритовый акцент',
    borderRadius: 10,
    preview: ['#0b0d10', '#5FB3A1', '#000000'],
    cardBorder: 'soft',
    light: {
      primary: { main: '#283039' },
      secondary: { main: '#2E8B79' },
      background: { default: '#f5f6f8', paper: '#ffffff' },
      text: { primary: '#0a0c10', secondary: '#4b5563' },
      divider: 'rgba(0, 0, 0, 0.12)',
    },
    dark: {
      // Кромешно-чёрный фон. primary — спокойный графит-грей (кнопки не белые),
      // secondary — приглушённый нефрит (а не яркий синий). Тонкие разделители.
      primary: { main: '#AEB6C4' },
      secondary: { main: '#5FB3A1' },
      background: { default: '#000000', paper: '#0b0d10' },
      text: { primary: '#f5f6f8', secondary: '#9aa0aa' },
      divider: 'rgba(255, 255, 255, 0.14)',
    },
  },
  {
    id: 'daylight',
    name: 'Дневной свет',
    description:
      'Супер-светлая: чистый белый, графитовый текст, максимум воздуха',
    borderRadius: 8,
    preview: ['#111827', '#2563EB', '#ffffff'],
    cardBorder: 'soft',
    light: {
      // Чистейший белый фон и поверхности, почти чёрный текст — максимум контраста.
      primary: { main: '#111827' },
      secondary: { main: '#2563EB' },
      background: { default: '#ffffff', paper: '#ffffff' },
      text: { primary: '#0a0a0a', secondary: '#525252' },
      divider: 'rgba(17, 24, 39, 0.12)',
    },
    dark: {
      primary: { main: '#CBD5E1' },
      secondary: { main: '#60A5FA' },
      background: { default: '#0b0f17', paper: '#131925' },
      text: { primary: '#eef2f7', secondary: '#9aa6b6' },
      divider: 'rgba(255, 255, 255, 0.1)',
    },
  },
];

export const DEFAULT_PRESET_ID = themePresets[0].id;

export function getPreset(id: string | null | undefined): ThemePreset {
  return themePresets.find(p => p.id === id) ?? themePresets[0];
}
