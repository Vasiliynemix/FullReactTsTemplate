import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import { useQueryClient } from '@tanstack/react-query';
import { memo, useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';

import { type Column, ResourceList } from '../components/data/ResourceList';
import { DateField } from '../components/ui/DateField';
import { Role, roleAtLeast } from '../features/auth/roles';
import { useAuth } from '../features/auth/useAuth';
import { AccountsCell } from '../features/users/AccountsCell';
import type { User } from '../features/users/types';
import { UserCreateDrawer } from '../features/users/UserCreateDrawer';
import { UserDetailDrawer } from '../features/users/UserDetailDrawer';

// Интервал автообновления (мс) — один на список и на карточку, чтобы данные в
// таблице и в открытом drawer'е оставались синхронными.
const USERS_REFRESH_MS = 5000;

// Предопределённые фильтры списка: роль (role__in), статус (is_active__in,
// булево) и дата регистрации (created_at__ge/__le) — уходят в URL и на бэк.
const USER_FILTERS = [
  {
    field: 'role',
    label: 'Роль',
    type: 'multiselect' as const,
    options: [
      { value: 'user', label: 'Пользователь' },
      { value: 'manager', label: 'Менеджер' },
      { value: 'admin', label: 'Администратор' },
      { value: 'service', label: 'Сервис' },
    ],
  },
  {
    field: 'is_active',
    label: 'Статус',
    type: 'multiselect' as const,
    options: [
      { value: 'true', label: 'Активен' },
      { value: 'false', label: 'Неактивен' },
    ],
  },
  {
    field: 'created_at',
    label: 'Регистрация',
    type: 'daterange' as const,
  },
];

// Колонки зависят от openAccounts (клик по чипам счетов открывает drawer).
function createColumns(openAccounts: (user: User) => void): Column<User>[] {
  return [
    { key: 'id', header: 'ID', render: user => user.id },
    {
      key: 'email',
      header: 'Email',
      render: user => user.email,
      sortField: 'email',
    },
    {
      key: 'full_name',
      header: 'Имя',
      render: user => user.full_name,
      sortField: 'full_name',
    },
    {
      key: 'created_at',
      header: 'Дата создания',
      render: user => <DateField value={user.created_at} />,
      sortField: 'created_at',
    },
    {
      key: 'updated_at',
      header: 'Дата обновления',
      render: user => <DateField value={user.updated_at} />,
      sortField: 'updated_at',
    },
    {
      key: 'accounts',
      header: 'Аккаунты',
      width: 220,
      clamp: false, // чипы переносятся — не режем нижний ряд
      render: user => (
        <AccountsCell
          accounts={user.accounts}
          maxVisible={0}
          onOpen={() => openAccounts(user)}
        />
      ),
    },
    {
      key: 'role',
      header: 'Роль',
      render: user => <Chip label={user.role} size="small" color="secondary" />,
    },
    {
      key: 'is_active',
      header: 'Статус',
      render: user => (
        <Chip
          label={user.is_active ? 'Активен' : 'Неактивен'}
          size="small"
          color={user.is_active ? 'success' : 'default'}
          variant="outlined"
        />
      ),
    },
  ];
}

// memo — чтобы переключение сайдбара (ререндер AppLayout) не перерисовывало
// тяжёлую таблицу: у страницы нет пропсов, ререндер от родителя гасится.
export const UsersPage = memo(function UsersPage() {
  // Открытые drawer'ы держим в URL: ?_show=userId (карточка) и ?_accounts=userId
  // (счета). Переживают переход на счёт и возврат «назад». Префикс `_` —
  // ResourceList не шлёт эти параметры на бэк.
  const [searchParams, setSearchParams] = useSearchParams();
  const drawerShowUserId = searchParams.get('_show');
  const drawerAccountsUserId = searchParams.get('_accounts');
  const drawerCreateUserId = searchParams.get('_create');
  const drawerProfileUserId = searchParams.get('_profile');

  // Удаление доступно только админам и выше (бэк тоже закрыт ролью admin).
  const { user: currentUser } = useAuth();
  const canDelete = !!currentUser && roleAtLeast(currentUser.role, Role.ADMIN);

  const queryClient = useQueryClient();
  // Диалог создания пользователя (локальное состояние — deep-link не нужен).
  const [createOpen, setCreateOpen] = useState(false);

  // Виды плашки стекаются: карточка (?_show) → счета (?_accounts) → создание
  // счёта (?_create), поэтому правим параметры по отдельности. undefined — не
  // трогаем, null — убираем, строка — ставим. Префикс `_` — ResourceList не шлёт
  // эти параметры на бэк.
  const setDrawers = useCallback(
    (changes: {
      show?: string | null;
      accounts?: string | null;
      create?: string | null;
      profile?: string | null;
    }) => {
      setSearchParams(
        prev => {
          const next = new URLSearchParams(prev);
          if (changes.show !== undefined) {
            if (changes.show) next.set('_show', changes.show);
            else next.delete('_show');
          }
          if (changes.accounts !== undefined) {
            if (changes.accounts) next.set('_accounts', changes.accounts);
            else next.delete('_accounts');
          }
          if (changes.create !== undefined) {
            if (changes.create) next.set('_create', changes.create);
            else next.delete('_create');
          }
          if (changes.profile !== undefined) {
            if (changes.profile) next.set('_profile', changes.profile);
            else next.delete('_profile');
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  // Клик по строке/иконке карточки — карточка (счета закрываем).
  const openShow = useCallback(
    (user: User) => setDrawers({ show: user.id, accounts: null }),
    [setDrawers],
  );
  // Чип/иконка счетов в таблице — только счета (карточку закрываем).
  const openAccounts = useCallback(
    (user: User) => setDrawers({ show: null, accounts: user.id }),
    [setDrawers],
  );
  // Кнопка «Счета» внутри карточки — счета поверх, карточку оставляем открытой.
  const openAccountsOverShow = useCallback(
    (userId: string) => setDrawers({ accounts: userId }),
    [setDrawers],
  );
  // Кнопка «Добавить счёт» — форма создания поверх счетов.
  const openCreate = useCallback(
    (userId: string) => setDrawers({ create: userId }),
    [setDrawers],
  );
  // Кнопка «Добавить профиль» в карточке — форма профиля внутри карточки.
  const openProfile = useCallback(
    (userId: string) => setDrawers({ profile: userId }),
    [setDrawers],
  );
  const closeProfile = useCallback(
    () => setDrawers({ profile: null }),
    [setDrawers],
  );
  // Закрыть всю плашку (карточка + счета + создание + форма профиля).
  const closeAll = useCallback(
    () =>
      setDrawers({ show: null, accounts: null, create: null, profile: null }),
    [setDrawers],
  );
  // Вернуться от счетов к карточке (счета открыты поверх карточки).
  const backToShow = useCallback(
    () => setDrawers({ accounts: null }),
    [setDrawers],
  );
  // Вернуться от создания к счетам.
  const backFromCreate = useCallback(
    () => setDrawers({ create: null }),
    [setDrawers],
  );

  // Пользователь создан: обновляем список и открываем его карточку.
  const handleUserCreated = useCallback(
    (created: User) => {
      void queryClient.invalidateQueries({ queryKey: ['resource', '/users'] });
      setCreateOpen(false);
      setDrawers({ show: created.id, accounts: null, create: null });
    },
    [queryClient, setDrawers],
  );

  const columns = useMemo(() => createColumns(openAccounts), [openAccounts]);

  return (
    <>
      <ResourceList<User>
        refreshInterval={USERS_REFRESH_MS}
        title="Пользователи"
        path="/users"
        columns={columns}
        getRowId={user => user.id}
        emptyText="Пользователей нет"
        searchable={true}
        searchPlaceholder="Поиск по email / имени"
        filters={USER_FILTERS}
        defaultSort={{ field: 'created_at', order: 'desc' }}
        onCreate={() => setCreateOpen(true)}
        createLabel="Создать"
        selectedRowId={
          drawerShowUserId ?? drawerAccountsUserId ?? drawerCreateUserId
        }
        onRowClick={openShow}
        actionsHeader="Действия"
        deletable={canDelete}
        confirmDeleteText={user =>
          `Удалить «${user.full_name}»? Вместе с пользователем удалятся его счета, транзакции и профиль.`
        }
        onDeleted={() => closeAll()}
        rowActions={user => (
          <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
            <Tooltip title="Карточка">
              <IconButton size="small" onClick={() => openShow(user)}>
                <InfoOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Счета">
              <IconButton size="small" onClick={() => openAccounts(user)}>
                <AccountBalanceWalletOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        )}
      />
      <UserDetailDrawer
        showId={drawerShowUserId}
        accountsId={drawerAccountsUserId}
        createId={drawerCreateUserId}
        profileId={drawerProfileUserId}
        onClose={closeAll}
        onBack={backToShow}
        onBackFromCreate={backFromCreate}
        refreshInterval={USERS_REFRESH_MS}
        onOpenAccounts={openAccountsOverShow}
        onOpenCreate={openCreate}
        onOpenProfile={openProfile}
        onCloseProfile={closeProfile}
      />
      <UserCreateDrawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleUserCreated}
      />
    </>
  );
});
