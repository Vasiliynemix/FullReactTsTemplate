import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { useEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router';

import { useLocalStorageState } from '../../hooks/useLocalStorageState';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

/**
 * Каркас приложения. Раскладка — flex-колонка (шапка + тело), тело — flex-строка
 * (сайдбар + контент). Всё в обычном потоке, без position: fixed и calc-сдвигов:
 *
 * - сворачивание сайдбара меняет только его ширину и не трогает шапку;
 * - контент скроллится в собственном контейнере, поэтому скроллбар начинается
 *   из-под шапки;
 * - при скролле вниз шапка схлопывается по высоте, сайдбар и контент уезжают
 *   вверх; при скролле вверх шапка возвращается.
 */
export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useLocalStorageState(
    'sidebar:collapsed',
    false,
  );
  const [headerHidden, setHeaderHidden] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Текущее состояние без замыкания на ререндер — для логики скролла.
  const hiddenRef = useRef(false);

  // Прячем шапку при скролле вниз, показываем при скролле вверх.
  // Схлопывание шапки меняет размер контейнера контента и само порождает
  // события скролла, поэтому: throttle через rAF, порог в px и «лок» на время
  // анимации — иначе состояние дрожит (бесконечно сворачивается/разворачивается).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let last = el.scrollTop;
    let lockUntil = 0;
    let raf = 0;

    const evaluate = () => {
      raf = 0;
      const now = performance.now();
      const current = el.scrollTop;
      // Во время анимации игнорируем вызванные ею события, но обновляем базу.
      if (now < lockUntil) {
        last = current;
        return;
      }
      const delta = current - last;
      last = current;
      if (Math.abs(delta) < 8) return;

      if (delta > 0 && current > 64 && !hiddenRef.current) {
        hiddenRef.current = true;
        setHeaderHidden(true);
        lockUntil = now + 400;
      } else if (delta < 0 && hiddenRef.current) {
        hiddenRef.current = false;
        setHeaderHidden(false);
        lockUntil = now + 400;
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(evaluate);
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100dvh',
        overflow: 'hidden',
        bgcolor: 'background.default',
      }}
    >
      {/* Обёртка шапки: при скролле вниз схлопывает высоту до нуля. */}
      <Box
        sx={theme => ({
          flexShrink: 0,
          overflow: 'hidden',
          height: headerHidden ? 0 : { xs: 56, sm: 64 },
          transition: theme.transitions.create('height', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.standard,
          }),
        })}
      >
        <Header onMenuClick={() => setMobileOpen(open => !open)} />
      </Box>

      {/* Тело: сайдбар + скроллящийся контент. */}
      <Box sx={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(value => !value)}
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />
        <Box
          component="main"
          ref={scrollRef}
          sx={{ flex: 1, minWidth: 0, overflowY: 'auto' }}
        >
          <Container maxWidth="lg" sx={{ py: 4 }}>
            <Outlet />
          </Container>
        </Box>
      </Box>
    </Box>
  );
}
