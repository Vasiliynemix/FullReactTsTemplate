/**
 * Реестр шрифтов для отдельной настройки (перекрывает шрифт темы). Большинство —
 * Google Fonts: подгружаются по требованию (см. FontProvider), офлайн — фолбэк на
 * системные. `id='theme'` — особый: использовать шрифт текущей темы.
 */
export type FontCategory =
  | 'Система'
  | 'Рекомендуемые'
  | 'Без засечек'
  | 'С засечками'
  | 'Моноширинный'
  | 'Декоративный';

export interface FontOption {
  id: string;
  name: string;
  category: FontCategory;
  /** CSS font-family stack. Пусто для id='theme'. */
  stack: string;
  /** Имя семейства Google Fonts (для подгрузки). Нет — системный шрифт. */
  google?: string;
  /** Доступные начертания у Google-шрифта (по умолчанию 400;700). */
  weights?: string;
}

const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';
const MONO = 'ui-monospace, Menlo, Consolas, monospace';

// Хелпер для краткости описания Google-шрифта.
const g = (
  id: string,
  name: string,
  category: FontCategory,
  fallback: string,
  weights?: string,
): FontOption => ({
  id,
  name,
  category,
  google: name,
  stack: `"${name}", ${fallback}`,
  weights,
});

export const fontOptions: FontOption[] = [
  { id: 'theme', name: 'Как в теме', category: 'Система', stack: '' },
  { id: 'system', name: 'Системный', category: 'Система', stack: SANS },
  {
    id: 'mono-system',
    name: 'Системный моно',
    category: 'Система',
    stack: MONO,
  },

  // Рекомендуемые — современные, приятные глазу (тщательно отобраны)
  g('inter', 'Inter', 'Рекомендуемые', SANS),
  g('manrope', 'Manrope', 'Рекомендуемые', SANS),
  g('dm-sans', 'DM Sans', 'Рекомендуемые', SANS),
  g('jakarta', 'Plus Jakarta Sans', 'Рекомендуемые', SANS),
  g('outfit', 'Outfit', 'Рекомендуемые', SANS),
  g('sora', 'Sora', 'Рекомендуемые', SANS),
  g('lora', 'Lora', 'Рекомендуемые', SERIF),
  g('jetbrains', 'JetBrains Mono', 'Рекомендуемые', MONO),

  // Без засечек (Google)
  g('roboto', 'Roboto', 'Без засечек', SANS),
  g('open-sans', 'Open Sans', 'Без засечек', SANS),
  g('lato', 'Lato', 'Без засечек', SANS),
  g('montserrat', 'Montserrat', 'Без засечек', SANS),
  g('poppins', 'Poppins', 'Без засечек', SANS),
  g('nunito', 'Nunito', 'Без засечек', SANS),
  g('work-sans', 'Work Sans', 'Без засечек', SANS),
  g('rubik', 'Rubik', 'Без засечек', SANS),
  g('source-sans', 'Source Sans 3', 'Без засечек', SANS),
  g('raleway', 'Raleway', 'Без засечек', SANS),
  g('plex-sans', 'IBM Plex Sans', 'Без засечек', SANS),
  g('mulish', 'Mulish', 'Без засечек', SANS),
  g('figtree', 'Figtree', 'Без засечек', SANS),
  g('quicksand', 'Quicksand', 'Без засечек', SANS),

  // С засечками (Google)
  g('merriweather', 'Merriweather', 'С засечками', SERIF),
  g('playfair', 'Playfair Display', 'С засечками', SERIF),
  g('pt-serif', 'PT Serif', 'С засечками', SERIF),
  g('source-serif', 'Source Serif 4', 'С засечками', SERIF),
  g('bitter', 'Bitter', 'С засечками', SERIF),
  g('eb-garamond', 'EB Garamond', 'С засечками', SERIF),
  g('cormorant', 'Cormorant', 'С засечками', SERIF),

  // Моноширинные (Google)
  g('fira-code', 'Fira Code', 'Моноширинный', MONO),
  g('roboto-mono', 'Roboto Mono', 'Моноширинный', MONO),
  g('space-mono', 'Space Mono', 'Моноширинный', MONO, '400;700'),
  g('plex-mono', 'IBM Plex Mono', 'Моноширинный', MONO),

  // Декоративные (Google)
  g('caveat', 'Caveat', 'Декоративный', 'cursive'),
  g('pacifico', 'Pacifico', 'Декоративный', 'cursive', '400'),
  g('lobster', 'Lobster', 'Декоративный', 'cursive', '400'),
  g('comfortaa', 'Comfortaa', 'Декоративный', SANS),
];

export const DEFAULT_FONT_ID = 'comfortaa';

export function getFont(id: string | null | undefined): FontOption {
  return fontOptions.find(f => f.id === id) ?? fontOptions[0];
}

/** URL стиля Google Fonts для подгрузки шрифта. */
export function googleFontHref(font: FontOption): string {
  const family = (font.google ?? '').replace(/ /g, '+');
  const weights = font.weights ?? '400;700';
  return `https://fonts.googleapis.com/css2?family=${family}:wght@${weights}&display=swap`;
}
