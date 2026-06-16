import Diversity3RoundedIcon from '@mui/icons-material/Diversity3Rounded';

import { PagePlaceholder } from '../components/ui/PagePlaceholder';

export function ReferralPage() {
  return (
    <PagePlaceholder
      title="Реферальная система"
      subtitle="Приглашайте друзей и получайте бонусы."
      icon={<Diversity3RoundedIcon sx={{ fontSize: 48 }} />}
      heading="Ваша реферальная программа"
      description="Раздел в разработке: персональная ссылка-приглашение, список приглашённых и начисленные вознаграждения."
    />
  );
}
