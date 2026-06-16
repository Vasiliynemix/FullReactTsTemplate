import { type ReactNode, useEffect, useMemo } from 'react';

import { useLocalStorageState } from '../hooks/useLocalStorageState';
import { FontContext, type FontContextValue } from './fontContext';
import { DEFAULT_FONT_ID, getFont, googleFontHref } from './fonts';

const LINK_ID = 'app-dynamic-font';

/**
 * Хранит выбранный шрифт в localStorage и подгружает Google-шрифт по требованию
 * (один <link>, меняем href). Выбор перекрывает шрифт темы (см. ThemeRegistry).
 */
export function FontProvider({ children }: { children: ReactNode }) {
  const [fontId, setFontId] = useLocalStorageState<string>(
    'theme:font',
    DEFAULT_FONT_ID,
  );

  // Подгружаем стиль выбранного Google-шрифта (или убираем link для системных).
  useEffect(() => {
    const font = getFont(fontId);
    let link = document.getElementById(LINK_ID) as HTMLLinkElement | null;
    if (!font.google) {
      link?.remove();
      return;
    }
    if (!link) {
      link = document.createElement('link');
      link.id = LINK_ID;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    link.href = googleFontHref(font);
  }, [fontId]);

  const value = useMemo<FontContextValue>(() => {
    const font = getFont(fontId);
    return { fontId, setFontId, fontStack: font.stack || null };
  }, [fontId, setFontId]);

  return <FontContext.Provider value={value}>{children}</FontContext.Provider>;
}
