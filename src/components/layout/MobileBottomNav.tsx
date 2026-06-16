import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Paper from '@mui/material/Paper';
import { NavLink, useLocation } from 'react-router';

import { roleAtLeast } from '../../features/auth/roles';
import { useAuth } from '../../features/auth/useAuth';
import { useBottomNav } from './bottomNavContext';
import { allNavItems, type NavItem, orderNavItems } from './navConfig';

/**
 * Нижнее меню навигации для мобилок (альтернатива гамбургеру + drawer). Включается
 * личной настройкой и показывается только на xs. Видны только пункты, доступные
 * роли пользователя.
 */
export function MobileBottomNav() {
  const { user } = useAuth();
  const { order } = useBottomNav();
  const location = useLocation();

  const canSee = (item: NavItem) =>
    !item.minRole || (!!user && roleAtLeast(user.role, item.minRole));
  // Доступные пункты в пользовательском порядке.
  const items = orderNavItems(allNavItems.filter(canSee), order);

  // Активный пункт: точное совпадение для end, иначе по префиксу пути.
  const current =
    items.find(item =>
      item.end
        ? location.pathname === item.to
        : location.pathname.startsWith(item.to),
    )?.to ?? false;

  // Динамический размер подписи: чем больше пунктов, тем мельче (чтобы не
  // наезжали друг на друга).
  const labelFont =
    items.length >= 6 ? '0.55rem' : items.length === 5 ? '0.62rem' : '0.7rem';

  return (
    <Paper
      square
      elevation={3}
      sx={{
        display: { xs: 'block', md: 'none' },
        flexShrink: 0,
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <BottomNavigation showLabels value={current}>
        {items.map(item => (
          <BottomNavigationAction
            key={item.to}
            component={NavLink}
            to={item.to}
            end={item.end}
            value={item.to}
            label={item.short ?? item.label}
            icon={item.icon}
            sx={{
              minWidth: 0,
              px: 0.25,
              // Подпись не переносим и не даём «прыгать» размеру при выборе.
              '& .MuiBottomNavigationAction-label': {
                fontSize: labelFont,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
              },
              '& .MuiBottomNavigationAction-label.Mui-selected': {
                fontSize: labelFont,
              },
            }}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
}
