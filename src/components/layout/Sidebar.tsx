import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import { NavLink } from 'react-router';

import { roleAtLeast } from '../../features/auth/roles';
import { useAuth } from '../../features/auth/useAuth';
import { appBarSurface } from '../../theme/surfaces';
import { DragScroll } from '../ui/DragScroll';
import { FitText } from '../ui/FitText';
import { bottomNavItems, type NavItem, navItems } from './navConfig';

interface SidebarProps {
  /** Мини-вариант для десктопа: подписи исчезают, остаются центрированные иконки. */
  collapsed: boolean;
  onToggleCollapse: () => void;
  /** Состояние открытия временной (мобильной) панели. */
  mobileOpen: boolean;
  onClose: () => void;
}

/**
 * Один пункт навигации (общий для верхней и нижней зон).
 * Динамику сворачивания (отступы и плавное исчезновение подписей) задаём через
 * `sx` — это гарантированно перебивает базовые стили из темы.
 */
function NavButton({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  onNavigate: () => void;
}) {
  return (
    <ListItem disablePadding sx={{ mb: 0.5 }}>
      <Tooltip title={collapsed ? item.label : ''} placement="right">
        <ListItemButton
          component={NavLink}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          // 16px центрируют иконку 24px в свёрнутой полосе 72px (плюс 8px от List).
          // Сайдбар цветной → текст/иконки белые, hover/active — белым оверлеем.
          sx={{
            px: collapsed ? '16px' : undefined,
            // В свёрнутом виде центрируем иконку (иначе min-width у ListItemIcon
            // прижимает её влево и справа появляется лишний отступ).
            justifyContent: collapsed ? 'center' : undefined,
            color: '#fff',
            '& .MuiListItemIcon-root': { color: 'inherit' },
            '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
            '&.active': {
              backgroundColor: 'rgba(255, 255, 255, 0.18)',
              color: '#fff',
            },
            '&.active .MuiListItemIcon-root': { color: '#fff' },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: collapsed ? 0 : undefined,
              mr: collapsed ? 0 : 2,
              justifyContent: 'center',
            }}
          >
            {item.icon}
          </ListItemIcon>
          <ListItemText
            disableTypography
            primary={<FitText>{item.label}</FitText>}
            sx={{
              m: 0,
              overflow: 'hidden',
              opacity: collapsed ? 0 : 1,
              maxWidth: collapsed ? 0 : 200,
              transition: theme =>
                theme.transitions.create(['opacity', 'max-width'], {
                  duration: theme.transitions.duration.standard,
                }),
            }}
          />
        </ListItemButton>
      </Tooltip>
    </ListItem>
  );
}

/**
 * Навигация сайдбара: основная зона сверху (фиксированная, без скролла — лишнее
 * просто обрезается) и закреплённая у низа зона `bottomNavItems` (0-n пунктов),
 * которая всегда остаётся внизу.
 */
function SidebarNav({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate: () => void;
}) {
  const { user } = useAuth();
  // Показываем пункт, если у него нет minRole или роль пользователя достаточна.
  const canSee = (item: NavItem) =>
    !item.minRole || (!!user && roleAtLeast(user.role, item.minRole));
  const topItems = navItems.filter(canSee);
  const bottomItems = bottomNavItems.filter(canSee);

  return (
    <Box
      sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}
    >
      <DragScroll sx={{ flexGrow: 1, minHeight: 0 }}>
        <List sx={{ px: 1, py: 1 }}>
          {topItems.map((item, index) => (
            <NavButton
              key={`${item.to}-${index}`}
              item={item}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </List>
      </DragScroll>
      {bottomItems.length > 0 && (
        <>
          <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.12)' }} />
          <List sx={{ px: 1, py: 1, flexShrink: 0 }}>
            {bottomItems.map((item, index) => (
              <NavButton
                key={`${item.to}-${index}`}
                item={item}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ))}
          </List>
        </>
      )}
    </Box>
  );
}

/**
 * Боковая панель:
 * - десктоп (md+): панель в обычном потоке, сворачивается по ширине;
 * - мобильные: временная выезжающая панель.
 */
export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onClose,
}: SidebarProps) {
  return (
    <>
      {/* Десктоп: постоянная панель, сворачивается по ширине. */}
      <Box
        component="aside"
        sx={theme => ({
          ...appBarSurface(theme),
          color: '#fff',
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          flexShrink: 0,
          height: '100%',
          overflowX: 'hidden',
          borderRight: 1,
          borderColor: 'divider',
          width: collapsed
            ? theme.layout.drawerWidthCollapsed
            : theme.layout.drawerWidth,
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.standard,
          }),
        })}
      >
        <SidebarNav collapsed={collapsed} onNavigate={() => {}} />
      </Box>

      {/* Круглая кнопка-шеврон на правой границе сайдбара (только десктоп).
          position: fixed, чтобы её не обрезал overflowX: hidden панели;
          left анимируется вместе с шириной. */}
      <IconButton
        onClick={onToggleCollapse}
        aria-label={
          collapsed ? 'Развернуть боковую панель' : 'Свернуть боковую панель'
        }
        size="small"
        sx={theme => ({
          display: { xs: 'none', md: 'inline-flex' },
          position: 'fixed',
          top: '50%',
          transform: 'translateY(-50%)',
          left:
            (collapsed
              ? theme.layout.drawerWidthCollapsed
              : theme.layout.drawerWidth) - 14,
          zIndex: theme.zIndex.drawer + 1,
          width: 28,
          height: 28,
          // Под цвет сайдбара (всегда цветной, белый контент) — не зависит от темы.
          ...appBarSurface(theme),
          color: '#fff',
          border: 1,
          borderColor: 'rgba(255, 255, 255, 0.35)',
          boxShadow: 2,
          transition: theme.transitions.create(['left', 'box-shadow'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.standard,
          }),
          '&:hover': { ...appBarSurface(theme), boxShadow: 4 },
        })}
      >
        {collapsed ? (
          <ChevronRightIcon fontSize="small" />
        ) : (
          <ChevronLeftIcon fontSize="small" />
        )}
      </IconButton>

      {/* Мобильные: временная выезжающая панель. */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={theme => ({
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            ...appBarSurface(theme),
            color: '#fff',
            width: theme.layout.drawerWidth,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
          },
        })}
      >
        <SidebarNav collapsed={false} onNavigate={onClose} />
      </Drawer>
    </>
  );
}
