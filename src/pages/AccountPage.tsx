import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';

import { type Column, ResourceList } from '../components/data/ResourceList';
import { DateField } from '../components/ui/DateField';
import { TransactionCreateDrawer } from '../features/accounts/TransactionCreateDrawer';
import type { AccountDetail, Transaction } from '../features/accounts/types';
import type { User } from '../features/users/types';
import { isApiError } from '../lib/api/ApiError';
import { http } from '../lib/api/client';
import { formatMoney } from '../lib/format';

const KIND_LABEL: Record<string, string> = {
  deposit: 'Пополнение',
  withdrawal: 'Списание',
};

// Колонки транзакций. sortField = имя поля (для клиентской сортировки в ResourceList).
const txColumns: Column<Transaction>[] = [
  {
    key: 'created_at',
    header: 'Дата',
    render: tx => <DateField value={tx.created_at} />,
    sortField: 'created_at',
    width: 200,
  },
  {
    key: 'kind',
    header: 'Тип',
    render: tx => KIND_LABEL[tx.kind] ?? tx.kind,
  },
  {
    key: 'amount',
    header: 'Сумма',
    sortField: 'amount',
    render: tx => (
      <Box
        component="span"
        sx={{
          fontWeight: 700,
          color: tx.amount < 0 ? 'error.main' : 'success.main',
        }}
      >
        {formatMoney(tx.amount)}
      </Box>
    ),
  },
  {
    key: 'acquirer',
    header: 'Эквайер',
    render: tx => tx.acquirer,
  },
  {
    key: 'categories',
    header: 'Категории',
    clamp: false, // чипы переносятся — не режем нижний ряд
    render: tx => (
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {tx.categories.map(category => (
          <Chip
            key={category.id}
            label={category.name}
            size="small"
            variant="outlined"
          />
        ))}
      </Box>
    ),
    width: 260,
  },
];

export function AccountPage() {
  const { accountId = '' } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [txCreateOpen, setTxCreateOpen] = useState(false);
  // Откуда пришли (URL списка с page/sort/q/_show/_accounts) — в параметре _from.
  // Через URL (а не router state): переживает перезагрузку и любые ремаунты, и
  // протаскивается через свитчер счетов.
  const from = searchParams.get('_from') || null;

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['account', accountId],
    queryFn: () => http.get<AccountDetail>(`/accounts/${accountId}`),
    enabled: Boolean(accountId),
  });

  // Владелец счёта — чтобы дать селект по его другим счетам (кэш общий с drawer).
  const { data: owner } = useQuery({
    queryKey: ['user', data?.user_id],
    queryFn: () => http.get<User>(`/users/${data?.user_id}`),
    enabled: Boolean(data?.user_id),
  });

  const ownerAccounts = owner?.accounts ?? [];

  return (
    <Box
      sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          gap: 1.5,
          flexShrink: 0,
          flexWrap: 'wrap',
        }}
      >
        <IconButton
          onClick={() =>
            navigate(
              from ?? (data ? `/users?_accounts=${data.user_id}` : '/users'),
            )
          }
          aria-label="Назад"
        >
          <ArrowBackIcon />
        </IconButton>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography
            variant="h1"
            sx={{ fontSize: { xs: '1.4rem', sm: '2rem' } }}
            noWrap
          >
            {data?.name ?? 'Счёт'}
          </Typography>
          {data && (
            <Typography color="text.secondary" noWrap>
              Баланс: {formatMoney(data.balance)} · транзакций:{' '}
              {data.transactions.length}
            </Typography>
          )}
        </Box>

        {ownerAccounts.length > 1 && (
          <TextField
            select
            size="small"
            label="Счёт"
            value={accountId}
            onChange={event =>
              navigate(
                `/accounts/${event.target.value}?_from=${encodeURIComponent(
                  from ?? '',
                )}`,
                { replace: true },
              )
            }
            sx={{
              minWidth: { xs: '100%', sm: 240 },
              flexShrink: 0,
            }}
          >
            {ownerAccounts.map(account => (
              <MenuItem key={account.id} value={account.id}>
                {account.name} — {formatMoney(account.balance)}
              </MenuItem>
            ))}
          </TextField>
        )}
      </Stack>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {isApiError(error) ? error.message : 'Не удалось загрузить счёт'}
        </Alert>
      )}

      {isLoading ? (
        <Box sx={{ flex: 1, display: 'grid', placeItems: 'center' }}>
          <CircularProgress />
        </Box>
      ) : (
        // Транзакции встроены в ответ счёта — отдаём их в ResourceList как items
        // (клиентские пагинация/сортировка/поиск).
        <ResourceList<Transaction>
          items={data?.transactions ?? []}
          columns={txColumns}
          getRowId={tx => tx.id}
          storageKey="account-transactions"
          emptyText="Транзакций нет"
          defaultSort={{ field: 'created_at', order: 'desc' }}
          columnsToggle={false}
          onCreate={() => setTxCreateOpen(true)}
          onRefresh={() => void refetch()}
          refreshing={isFetching}
          refreshInterval={5000} // автообновление каждые 5 секунд
        />
      )}

      <TransactionCreateDrawer
        accountId={accountId}
        open={txCreateOpen}
        onClose={() => setTxCreateOpen(false)}
        onCreated={() => {
          // Обновляем счёт (его транзакции/баланс) и владельца (баланс в карточке).
          void queryClient.invalidateQueries({
            queryKey: ['account', accountId],
          });
          if (data?.user_id) {
            void queryClient.invalidateQueries({
              queryKey: ['user', data.user_id],
            });
          }
          setTxCreateOpen(false);
        }}
      />
    </Box>
  );
}
