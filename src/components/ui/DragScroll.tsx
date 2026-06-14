import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';
import { type ReactNode, useRef } from 'react';

interface DragScrollProps {
  children: ReactNode;
  sx?: SxProps<Theme>;
}

/**
 * Вертикально прокручиваемая область «как свайпер»: тач — нативный свайп,
 * мышь — перетаскивание (grab), скролл-бар скрыт. Если во время перетаскивания
 * был сдвиг, клик по вложенному элементу гасится (чтобы drag не срабатывал как
 * переход по ссылке).
 */
export function DragScroll({ children, sx }: DragScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startY: 0, startTop: 0, moved: false });

  return (
    <Box
      ref={ref}
      onPointerDown={event => {
        // Тач/перо прокручиваются нативно; перетаскиваем только мышью.
        if (event.pointerType !== 'mouse') return;
        const el = ref.current;
        if (!el) return;
        drag.current = {
          active: true,
          startY: event.clientY,
          startTop: el.scrollTop,
          moved: false,
        };
      }}
      onPointerMove={event => {
        const el = ref.current;
        const state = drag.current;
        if (!el || !state.active) return;
        const dy = event.clientY - state.startY;
        if (Math.abs(dy) > 4) state.moved = true;
        el.scrollTop = state.startTop - dy;
      }}
      onPointerUp={() => {
        drag.current.active = false;
      }}
      onPointerLeave={() => {
        drag.current.active = false;
      }}
      onClickCapture={event => {
        if (drag.current.moved) {
          event.preventDefault();
          event.stopPropagation();
          drag.current.moved = false;
        }
      }}
      sx={[
        {
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          // Скрываем скролл-бар, оставляя саму прокрутку.
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          cursor: 'grab',
          '&:active': { cursor: 'grabbing' },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Box>
  );
}
