import AdminIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import DashboardIcon from '@mui/icons-material/DashboardOutlined';
import HomeIcon from '@mui/icons-material/HomeOutlined';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import type { ReactNode } from 'react';

import { Role } from '../../features/auth/roles';

export interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
  /** Точное совпадение пути (используйте для индексного маршрута "/"). */
  end?: boolean;
  /** Минимальная роль для показа пункта (сайдбар фильтрует по ней). */
  minRole?: Role;
}

// Основная навигация (верх сайдбара). Скроллится, если пунктов много.
// Добавьте маршрут здесь + соответствующий <Route> в `app/router.tsx`.
export const navItems: NavItem[] = [
  { label: 'Home', to: '/', icon: <HomeIcon />, end: true },
  { label: 'Dashboard', to: '/dashboard', icon: <DashboardIcon /> },
  {
    label: 'Админка',
    to: '/admin',
    icon: <AdminIcon />,
    minRole: Role.MANAGER,
  },
];

// Нижняя навигация — всегда закреплена у низа сайдбара (под основным списком,
// даже когда тот скроллится). Можно держать 0-n пунктов.
export const bottomNavItems: NavItem[] = [
  { label: 'Settings', to: '/settings', icon: <SettingsIcon /> },
];
