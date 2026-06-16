import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';

import { PagePlaceholder } from '../components/ui/PagePlaceholder';

export function TopUpPage() {
  return (
    <PagePlaceholder
      title="Пополнение баланса"
      subtitle="Выберите сумму и способ оплаты."
      icon={<AccountBalanceWalletRoundedIcon sx={{ fontSize: 48 }} />}
      heading="Пополните баланс"
      description="Раздел в разработке: ввод суммы, выбор способа оплаты и история пополнений."
    />
  );
}
