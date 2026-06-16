import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { z } from 'zod';

import { ResourceCreate } from '../../components/data/ResourceCreate';
import {
  ResourceShow,
  type ShowField,
} from '../../components/data/ResourceShow';
import { DateField } from '../../components/ui/DateField';
import { http } from '../../lib/api/client';
import { formatMoney } from '../../lib/format';
import type { Account, Profile, User } from './types';

// Поля карточки пользователя (описание — отдельно от раскладки, как в react-admin).
const userFields: ShowField<User>[] = [
  { key: 'id', label: 'ID', render: user => user.id },
  { key: 'email', label: 'Email', render: user => user.email },
  { key: 'full_name', label: 'Имя', render: user => user.full_name },
  {
    key: 'role',
    label: 'Роль',
    render: user => <Chip label={user.role} size="small" color="secondary" />,
  },
  {
    key: 'is_active',
    label: 'Статус',
    render: user => (
      <Chip
        label={user.is_active ? 'Активен' : 'Неактивен'}
        size="small"
        color={user.is_active ? 'success' : 'default'}
        variant="outlined"
      />
    ),
  },
  {
    key: 'accounts_count',
    label: 'Счетов',
    render: user => user.accounts.length,
  },
  {
    key: 'accounts_total',
    label: 'Сумма по счетам',
    render: user =>
      formatMoney(user.accounts.reduce((sum, acc) => sum + acc.balance, 0)),
  },
  {
    key: 'created_at',
    label: 'Дата создания',
    render: user => <DateField value={user.created_at} />,
  },
  {
    key: 'updated_at',
    label: 'Дата обновления',
    render: user => <DateField value={user.updated_at} />,
  },
  {
    key: 'avatar_url',
    label: 'Аватар',
    fullWidth: true,
    render: user =>
      user.profile?.avatar_url ? (
        <Link
          href={user.profile.avatar_url}
          target="_blank"
          rel="noopener"
          sx={{ wordBreak: 'break-all' }}
        >
          {user.profile.avatar_url}
        </Link>
      ) : (
        '—'
      ),
  },
  {
    key: 'bio',
    label: 'Bio',
    fullWidth: true,
    render: user => user.profile?.bio || '—',
  },
];

// Схема формы создания счёта (бэк ждёт user_id + name; баланс стартует с 0).
const accountCreateSchema = z.object({
  name: z.string().min(1, 'Введите название счёта'),
});
type AccountCreateValues = z.infer<typeof accountCreateSchema>;

// Схема формы профиля (PUT /users/{id}/profile, upsert). Оба поля необязательны.
const profileSchema = z.object({
  avatar_url: z.union([z.literal(''), z.string().url('Некорректная ссылка')]),
  bio: z.string().max(500, 'Не более 500 символов'),
});
type ProfileValues = z.infer<typeof profileSchema>;

/**
 * Единый правый drawer для пользователя — master-detail в одной модалке (без
 * стека Drawer'ов). Три вида в горизонтальном «треке»: карточка (showId) →
 * счета (accountsId) → создание счёта (createId). Каждый следующий «над»
 * предыдущим, в шапке стрелка «назад». Состояние во всех параметрах URL —
 * переживает переход на счёт и кнопки «назад».
 */
export function UserDetailDrawer({
  showId,
  accountsId,
  createId,
  profileId,
  onClose,
  onBack,
  onBackFromCreate,
  onOpenAccounts,
  onOpenCreate,
  onOpenProfile,
  onCloseProfile,
  refreshInterval,
}: {
  showId: string | null;
  accountsId: string | null;
  createId: string | null;
  /** Открыта форма создания профиля для этого userId (внутри карточки). */
  profileId: string | null;
  /** Авто-обновление данных карточки (мс) — синхронно с поллингом списка. */
  refreshInterval?: number;
  onClose: () => void;
  /** Счета → карточка. */
  onBack: () => void;
  /** Создание → счета. */
  onBackFromCreate: () => void;
  /** Карточка → счета. */
  onOpenAccounts: (userId: string) => void;
  /** Счета → создание счёта. */
  onOpenCreate: (userId: string) => void;
  /** Карточка → форма профиля. */
  onOpenProfile: (userId: string) => void;
  /** Закрыть форму профиля (после сохранения/отмены). */
  onCloseProfile: () => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  // Полный URL списка — чтобы «назад» со страницы счёта вернул точно сюда (с
  // открытыми карточкой/счетами). Держим в ref и читаем на момент клика: строки
  // счетов всегда в DOM и мемоизируются React Compiler'ом по стабильной ссылке
  // accounts — обычное замыкание захватило бы устаревший from.
  const fromRef = useRef('');
  useEffect(() => {
    fromRef.current = location.pathname + location.search;
  }, [location]);

  const creating = Boolean(createId);
  const showingAccounts = Boolean(accountsId);
  const userId = createId ?? accountsId ?? showId;
  const open = userId != null;

  // Позиция «трека»: 0 карточка, 1 счета, 2 создание.
  const viewIndex = creating ? 2 : showingAccounts ? 1 : 0;
  // Стрелка «назад»: создание → счета, счета (поверх карточки) → карточка.
  const canGoBack = creating || (showingAccounts && Boolean(showId));
  const backHandler = creating ? onBackFromCreate : onBack;
  const title = creating
    ? 'Новый счёт'
    : showingAccounts
      ? 'Счета'
      : 'Пользователь';

  const { data: user, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => http.get<User>(`/users/${userId}`),
    enabled: open,
    // Синхронно со списком: если включён поллинг, карточка тоже обновляется.
    refetchInterval: refreshInterval,
  });

  const accounts = user?.accounts ?? [];
  const total = accounts.reduce((sum, account) => sum + account.balance, 0);

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      sx={{ zIndex: theme => theme.zIndex.modal + 10 }}
      slotProps={{ paper: { sx: { width: { xs: '100%', sm: 520 } } } }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            p: 2,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          {canGoBack && (
            <IconButton onClick={backHandler} aria-label="Назад" edge="start">
              <ArrowBackIcon />
            </IconButton>
          )}
          {/* Аватар по ссылке из профиля (если есть). */}
          <Avatar
            src={user?.profile?.avatar_url ?? undefined}
            alt={user?.full_name}
            sx={{ flexShrink: 0, alignSelf: 'center' }}
          />
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="h6" noWrap>
              {title}
            </Typography>
            {user && (
              <Typography variant="body2" color="text.secondary" noWrap>
                {user.full_name} · {user.email}
              </Typography>
            )}
          </Box>
          <IconButton onClick={onClose} aria-label="Закрыть">
            <CloseIcon />
          </IconButton>
        </Box>

        {isLoading ? (
          <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
            <CircularProgress />
          </Box>
        ) : (
          // Master-detail в одной модалке: три панели в горизонтальном «треке».
          // Переключение вида двигает трек на треть — плавный слайд в обе стороны
          // (раньше эффект давали стекающиеся Drawer'ы).
          <Box sx={{ flex: 1, overflow: 'hidden', minHeight: 0 }}>
            <Box
              sx={{
                display: 'flex',
                height: '100%',
                width: '300%',
                transform: `translateX(-${(viewIndex * 100) / 3}%)`,
                transition: theme =>
                  theme.transitions.create('transform', {
                    easing: theme.transitions.easing.easeInOut,
                    duration: theme.transitions.duration.standard,
                  }),
              }}
            >
              {/* Панель «Карточка»: полная информация + кнопка перехода к счетам. */}
              <Box
                sx={{
                  width: '33.3333%',
                  height: '100%',
                  overflow: 'auto',
                  p: 2,
                }}
              >
                <ResourceShow<User> record={user} fields={userFields}>
                  {record => (
                    <Stack spacing={2} sx={{ alignItems: 'stretch' }}>
                      <Button
                        variant="outlined"
                        startIcon={<AccountBalanceWalletOutlinedIcon />}
                        onClick={() => onOpenAccounts(record.id)}
                        sx={{ alignSelf: 'flex-start' }}
                      >
                        Счета ({record.accounts.length})
                      </Button>

                      {/* Профиль: есть — данные уже в полях выше; нет — кнопка с
                          формой создания (PUT /users/{id}/profile, upsert). */}
                      {!record.profile &&
                        (profileId ? (
                          <Box>
                            <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                              Новый профиль
                            </Typography>
                            <ResourceCreate<ProfileValues, Profile>
                              key={record.id}
                              path={`/users/${record.id}/profile`}
                              method="PUT"
                              idempotency={false}
                              schema={profileSchema}
                              defaultValues={{ avatar_url: '', bio: '' }}
                              fields={[
                                {
                                  name: 'avatar_url',
                                  label: 'Ссылка на аватар',
                                  placeholder: 'https://…',
                                },
                                {
                                  name: 'bio',
                                  label: 'Bio',
                                  type: 'multiline',
                                },
                              ]}
                              transform={values => ({
                                ...(values.avatar_url
                                  ? { avatar_url: values.avatar_url }
                                  : {}),
                                ...(values.bio ? { bio: values.bio } : {}),
                              })}
                              submitLabel="Сохранить профиль"
                              successMessage="Профиль создан"
                              onSuccess={() => {
                                void queryClient.invalidateQueries({
                                  queryKey: ['user', record.id],
                                });
                                onCloseProfile();
                              }}
                            />
                          </Box>
                        ) : (
                          <Button
                            variant="outlined"
                            startIcon={<AddIcon />}
                            onClick={() => onOpenProfile(record.id)}
                            sx={{ alignSelf: 'flex-start' }}
                          >
                            Добавить профиль
                          </Button>
                        ))}
                    </Stack>
                  )}
                </ResourceShow>
              </Box>

              {/* Панель «Счета»: таблица счетов + кнопка создания нового. */}
              <Box
                sx={{
                  width: '33.3333%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 0,
                }}
              >
                <TableContainer sx={{ flex: 1 }}>
                  <Table stickyHeader size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell
                          sx={{ bgcolor: 'background.paper', fontWeight: 700 }}
                        >
                          Название
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{ bgcolor: 'background.paper', fontWeight: 700 }}
                        >
                          Баланс
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {accounts.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={2} align="center" sx={{ py: 4 }}>
                            <Typography color="text.secondary">
                              Нет счетов
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ) : (
                        accounts.map(account => (
                          <TableRow
                            key={account.id}
                            hover
                            onClick={() =>
                              navigate(
                                `/accounts/${account.id}?_from=${encodeURIComponent(
                                  fromRef.current,
                                )}`,
                              )
                            }
                            sx={{ cursor: 'pointer' }}
                          >
                            <TableCell>{account.name}</TableCell>
                            <TableCell align="right">
                              {formatMoney(account.balance)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>

                {/* Кнопка создания — всегда (даже если счетов нет). */}
                <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => userId && onOpenCreate(userId)}
                  >
                    Добавить счёт
                  </Button>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    px: 2,
                    pb: 2,
                  }}
                >
                  <Typography sx={{ fontWeight: 700 }}>Итого</Typography>
                  <Typography sx={{ fontWeight: 700 }}>
                    {formatMoney(total)}
                  </Typography>
                </Box>
              </Box>

              {/* Панель «Создание счёта»: форма ResourceCreate (POST /accounts). */}
              <Box
                sx={{
                  width: '33.3333%',
                  height: '100%',
                  overflow: 'auto',
                  p: 2,
                }}
              >
                {createId && (
                  <ResourceCreate<AccountCreateValues, Account>
                    key={createId}
                    path="/accounts"
                    schema={accountCreateSchema}
                    defaultValues={{ name: '' }}
                    fields={[
                      {
                        name: 'name',
                        label: 'Название счёта',
                        placeholder: 'Напр. Основной',
                      },
                    ]}
                    transform={values => ({
                      user_id: createId,
                      name: values.name,
                    })}
                    submitLabel="Создать счёт"
                    successMessage="Счёт создан"
                    onSuccess={() => {
                      // Обновляем карточку/счета пользователя и список юзеров.
                      void queryClient.invalidateQueries({
                        queryKey: ['user', createId],
                      });
                      void queryClient.invalidateQueries({
                        queryKey: ['resource', '/users'],
                      });
                      onBackFromCreate();
                    }}
                  />
                )}
              </Box>
            </Box>
          </Box>
        )}
      </Box>
    </Drawer>
  );
}
