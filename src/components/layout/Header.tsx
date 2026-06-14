import LogoutIcon from '@mui/icons-material/LogoutOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import { useNavigate } from 'react-router';

import { useAuth } from '../../features/auth/useAuth';
import { appBarSurface } from '../../theme/surfaces';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';

interface HeaderProps {
  /** Открывает мобильную панель навигации. */
  onMenuClick: () => void;
}

/**
 * Верхняя панель во всю ширину: логотип слева, переключатель темы и выход
 * справа. На мобильных слева добавляется кнопка-гамбургер. Находится в обычном
 * потоке (position: static) — за скрытие при скролле отвечает обёртка в AppLayout.
 */
export function Header({ onMenuClick }: HeaderProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={theme => ({
        color: '#fff',
        // Нижняя линия через inset-тень: обёртка с overflow: hidden (анимация
        // схлопывания) обрезала бы обычный borderBottom.
        boxShadow: 'inset 0 -1px 0 var(--mui-palette-divider)',
        ...appBarSurface(theme),
      })}
    >
      <Toolbar>
        <IconButton
          edge="start"
          color="inherit"
          aria-label="Открыть навигацию"
          onClick={onMenuClick}
          sx={{ mr: 1, display: { md: 'none' } }}
        >
          <MenuIcon />
        </IconButton>
        <Logo />
        <Box sx={{ flexGrow: 1 }} />
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <ThemeToggle />
          <Tooltip title="Выйти">
            <IconButton
              color="inherit"
              aria-label="Выйти"
              onClick={handleLogout}
            >
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
