import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { RequireAuth } from '../components/auth/RequireAuth';
import { RequireRole } from '../components/auth/RequireRole';
import { AppLayout } from '../components/layout/AppLayout';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Role } from '../features/auth/roles';
import { AccountPage } from '../pages/AccountPage';
import { AdminPage } from '../pages/AdminPage';
import { EmbedPage } from '../pages/EmbedPage';
import { LoginPage } from '../pages/LoginPage';
import { MyAccountPage } from '../pages/MyAccountPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ReferralPage } from '../pages/ReferralPage';
import { RegisterPage } from '../pages/RegisterPage';
import { SettingsPage } from '../pages/SettingsPage';
import { SubscriptionsPage } from '../pages/SubscriptionsPage';
import { TopUpPage } from '../pages/TopUpPage';
import { UsersPage } from '../pages/UsersPage';

// Маршруты: публичные (логин/регистрация) и защищённые (внутри RequireAuth).
// Админка дополнительно закрыта RequireRole (manager и выше).
const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          // Стартовая страница — «Мой аккаунт».
          { index: true, element: <MyAccountPage /> },
          { path: 'subscriptions', element: <SubscriptionsPage /> },
          { path: 'referral', element: <ReferralPage /> },
          { path: 'balance', element: <TopUpPage /> },
          { path: 'embed', element: <EmbedPage /> },
          {
            element: <RequireRole minRole={Role.MANAGER} />,
            children: [{ path: 'users', element: <UsersPage /> }],
          },
          {
            element: <RequireRole minRole={Role.MANAGER} />,
            children: [
              { path: 'accounts/:accountId', element: <AccountPage /> },
            ],
          },
          { path: 'settings', element: <SettingsPage /> },
          {
            element: <RequireRole minRole={Role.MANAGER} />,
            children: [{ path: 'admin', element: <AdminPage /> }],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
