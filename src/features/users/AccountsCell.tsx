import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import type { MouseEvent as ReactMouseEvent } from 'react';

import { formatMoney } from '../../lib/format';
import type { Account } from './types';

interface AccountsCellProps {
  accounts: Account[];
  /** Сколько счетов показывать чипами. 0 — только сводный чип «N аккаунтов». */
  maxVisible?: number;
  /** Если передан — чипы кликабельны и по клику вызывают этот обработчик. */
  onOpen?: () => void;
}

// Русское склонение: 1 аккаунт, 2 аккаунта, 5 аккаунтов.
function pluralAccounts(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'аккаунт';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20))
    return 'аккаунта';
  return 'аккаунтов';
}

// Список «имя — баланс» для тултипа (ограничен по высоте, со скроллом).
function accountsTooltip(items: Account[]) {
  return (
    <Box sx={{ maxHeight: '40vh', overflowY: 'auto', pr: 0.5 }}>
      {items.map(account => (
        <Box key={account.id}>
          {account.name} — {formatMoney(account.balance)}
        </Box>
      ))}
    </Box>
  );
}

/**
 * Счета пользователя чипами. Первый чип — итог по всем счетам. При maxVisible > 0
 * показываем до maxVisible счетов + «+N»; при maxVisible = 0 — один чип
 * «N аккаунтов». Полный список с балансами — в тултипе.
 */
export function AccountsCell({
  accounts,
  maxVisible = 3,
  onOpen,
}: AccountsCellProps) {
  if (!accounts || accounts.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        —
      </Typography>
    );
  }

  const total = accounts.reduce((sum, account) => sum + account.balance, 0);
  const visible = accounts.slice(0, maxVisible);
  const rest = accounts.slice(maxVisible);

  // Когда передан onOpen — чипы кликабельны. stopPropagation, чтобы клик по чипу
  // не всплывал до onClick строки таблицы (иначе откроется карточка, а не счета).
  const clickProps = onOpen
    ? {
        onClick: (event: ReactMouseEvent) => {
          event.stopPropagation();
          onOpen();
        },
        clickable: true,
      }
    : {};

  return (
    <Box
      sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, alignItems: 'center' }}
    >
      <Tooltip title={`Итого по ${accounts.length} счетам`}>
        <Chip
          {...clickProps}
          label={`Σ ${formatMoney(total)}`}
          size="small"
          color="primary"
        />
      </Tooltip>

      {visible.map(account => (
        <Tooltip key={account.id} title={formatMoney(account.balance)}>
          <Chip
            {...clickProps}
            label={account.name}
            size="small"
            variant="outlined"
          />
        </Tooltip>
      ))}

      {maxVisible === 0 ? (
        <Tooltip title={accountsTooltip(accounts)}>
          <Chip
            {...clickProps}
            label={`${accounts.length} ${pluralAccounts(accounts.length)}`}
            size="small"
            color="secondary"
          />
        </Tooltip>
      ) : (
        rest.length > 0 && (
          <Tooltip title={accountsTooltip(rest)}>
            <Chip
              {...clickProps}
              label={`+${rest.length}`}
              size="small"
              color="secondary"
            />
          </Tooltip>
        )
      )}
    </Box>
  );
}
