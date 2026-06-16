import CardMembershipRoundedIcon from '@mui/icons-material/CardMembershipRounded';

import { PagePlaceholder } from '../components/ui/PagePlaceholder';

export function SubscriptionsPage() {
  return (
    <PagePlaceholder
      title="Мои подписки"
      subtitle="Активные и прошлые подписки, статусы и продление."
      icon={<CardMembershipRoundedIcon sx={{ fontSize: 48 }} />}
      heading="Здесь появятся ваши подписки"
      description="Раздел в разработке: список тарифов, срок действия и управление автопродлением."
    />
  );
}
