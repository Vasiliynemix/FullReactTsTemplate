import Box from '@mui/material/Box';
import { useEffect, useRef, useState } from 'react';

interface FitTextProps {
  children: string;
  /** Максимальный размер шрифта в px. */
  maxFontSize?: number;
  /** Минимальный размер шрифта в px, после которого переходим к переносу. */
  minFontSize?: number;
  /** Максимум строк при переносе. */
  maxLines?: number;
}

// Переиспользуемый offscreen-canvas для измерения ширины текста без обращения к DOM.
let measureCanvas: HTMLCanvasElement | null = null;
function measureWidth(text: string, font: string) {
  measureCanvas ??= document.createElement('canvas');
  const ctx = measureCanvas.getContext('2d');
  if (!ctx) return 0;
  ctx.font = font;
  return ctx.measureText(text).width;
}

/**
 * Уменьшает размер шрифта так, чтобы текст помещался в доступную ширину в одну
 * строку; если он по-прежнему не помещается при `minFontSize`, текст переносится
 * максимум на `maxLines` строк (с обрезкой). Высота строки остаётся стабильной,
 * потому что родитель задаёт фиксированный minHeight.
 */
export function FitText({
  children,
  maxFontSize = 16,
  minFontSize = 11,
  maxLines = 2,
}: FitTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [fontSize, setFontSize] = useState(maxFontSize);
  const [wrap, setWrap] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const recompute = () => {
      const available = el.clientWidth;
      // Пропускаем, пока подпись свёрнута/скрыта, чтобы избежать мерцания.
      if (available < 40) return;

      const cs = getComputedStyle(el);
      const widthAt = (size: number) =>
        measureWidth(children, `${cs.fontWeight} ${size}px ${cs.fontFamily}`);

      let size = maxFontSize;
      while (size > minFontSize && widthAt(size) > available) {
        size -= 0.5;
      }
      setWrap(widthAt(size) > available);
      setFontSize(size);
    };

    recompute();
    const observer = new ResizeObserver(recompute);
    observer.observe(el);
    return () => observer.disconnect();
  }, [children, maxFontSize, minFontSize]);

  return (
    <Box
      component="span"
      ref={ref}
      sx={{
        display: 'block',
        width: '100%',
        overflow: 'hidden',
        fontSize: `${fontSize}px`,
        lineHeight: 1.2,
        whiteSpace: wrap ? 'normal' : 'nowrap',
        wordBreak: 'break-word',
        ...(wrap && {
          display: '-webkit-box',
          WebkitBoxOrient: 'vertical',
          WebkitLineClamp: maxLines,
        }),
      }}
    >
      {children}
    </Box>
  );
}
