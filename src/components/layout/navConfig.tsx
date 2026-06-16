import WalletIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import AdminIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import SubscriptionsIcon from '@mui/icons-material/CardMembershipOutlined';
import ReferralIcon from '@mui/icons-material/Diversity3Outlined';
import AccountIcon from '@mui/icons-material/ManageAccountsOutlined';
import PeopleIcon from '@mui/icons-material/PeopleOutlined';
import SettingsIcon from '@mui/icons-material/SettingsOutlined';
import EmbedIcon from '@mui/icons-material/WebOutlined';
import type { ReactNode } from 'react';

import { Role } from '../../features/auth/roles';

export interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
  /** Короткая подпись для нижнего меню на мобилках (по умолчанию = label). */
  short?: string;
  /** Точное совпадение пути (используйте для индексного маршрута "/"). */
  end?: boolean;
  /** Минимальная роль для показа пункта (сайдбар фильтрует по ней). */
  minRole?: Role;
}

// Основная навигация (верх сайдбара). Скроллится, если пунктов много.
// Добавьте маршрут здесь + соответствующий <Route> в `app/router.tsx`.
export const navItems: NavItem[] = [
  {
    label: 'Мой аккаунт',
    short: 'Аккаунт',
    to: '/',
    icon: <AccountIcon />,
    end: true,
  },
  {
    label: 'Мои подписки',
    short: 'Подписки',
    to: '/subscriptions',
    icon: <SubscriptionsIcon />,
  },
  {
    label: 'Реферальная система',
    short: 'Рефералы',
    to: '/referral',
    icon: <ReferralIcon />,
  },
  {
    label: 'Пополнение баланса',
    short: 'Баланс',
    to: '/balance',
    icon: <WalletIcon />,
  },
  {
    label: 'Встроенная страница',
    short: 'Страница',
    to: '/embed',
    icon: <EmbedIcon />,
  },
  {
    label: 'Пользователи',
    short: 'Юзеры',
    to: '/users',
    icon: <PeopleIcon />,
    minRole: Role.MANAGER,
  },
  {
    label: 'Админка',
    short: 'Админ',
    to: '/admin',
    icon: <AdminIcon />,
    minRole: Role.MANAGER,
  },
];

// Нижняя навигация — всегда закреплена у низа сайдбара (под основным списком,
// даже когда тот скроллится). Можно держать 0-n пунктов.
export const bottomNavItems: NavItem[] = [
  {
    label: 'Настройки оформления',
    short: 'Настройки',
    to: '/settings',
    icon: <SettingsIcon />,
  },
];

// Все пункты (для пользовательского порядка нижнего меню) — порядок по умолчанию.
export const allNavItems: NavItem[] = [...navItems, ...bottomNavItems];
export const defaultNavOrder: string[] = allNavItems.map(item => item.to);

/**
 * Сортирует пункты по сохранённому порядку (массив `to`). Пункты, которых нет в
 * порядке, уходят в конец, сохраняя исходную последовательность.
 */
export function orderNavItems(items: NavItem[], order: string[]): NavItem[] {
  const rank = new Map(order.map((to, index) => [to, index]));
  return [...items].sort(
    (a, b) =>
      (rank.get(a.to) ?? Number.MAX_SAFE_INTEGER) -
      (rank.get(b.to) ?? Number.MAX_SAFE_INTEGER),
  );
}
