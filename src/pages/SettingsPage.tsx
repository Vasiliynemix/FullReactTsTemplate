import RestartAltIcon from '@mui/icons-material/RestartAlt';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import type { Theme } from '@mui/material/styles';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { type ReactNode, useState } from 'react';

import { useBottomNav } from '../components/layout/bottomNavContext';
import { NavOrderEditor } from '../components/layout/NavOrderEditor';
import { AnimationsToggle } from '../components/ui/AnimationsToggle';
import { AppearanceSection } from '../components/ui/AppearanceSection';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { DensityPicker } from '../components/ui/DensityPicker';
import { FontPicker } from '../components/ui/FontPicker';
import { RadiusPicker } from '../components/ui/RadiusPicker';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { Role } from '../features/auth/roles';
import { useAuth } from '../features/auth/useAuth';
import { resetAppearance } from '../theme/resetAppearance';

// Строка настройки: подпись слева, контрол справа (на узких — в столбик).
function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{
        alignItems: { sm: 'center' },
        justifyContent: 'space-between',
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        )}
      </Box>
      {/* На узких — контрол во всю ширину строки (toggle-группы переносятся,
          а не вылезают за край). */}
      <Box sx={{ flexShrink: 0, width: { xs: '100%', sm: 'auto' } }}>
        {children}
      </Box>
    </Stack>
  );
}

export function SettingsPage() {
  const [resetOpen, setResetOpen] = useState(false);
  const { user } = useAuth();
  const { enabled: bottomNav, setEnabled: setBottomNav } = useBottomNav();
  // Гамбургер/мобильная навигация активны ниже md (см. Header/Sidebar) — именно
  // там осмысленна настройка нижнего меню. На десктопе (md+) её прячем.
  const isBurgerLayout = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md'),
  );
  // Нижнее меню — только для обычных пользователей и только в «бургер»-раскладке.
  const canUseBottomNav = user?.role === Role.USER && isBurgerLayout;

  return (
    <Stack spacing={3}>
      <Typography variant="h1" sx={{ fontSize: { xs: '1.4rem', sm: '2rem' } }}>
        Настройки
      </Typography>

      {/* Темы — отдельным сворачиваемым блоком (большая сетка). */}
      <AppearanceSection />

      {/* Остальные параметры — строка под строкой. */}
      <Card>
        <CardContent>
          <Stack spacing={2.5} divider={<Divider flexItem />}>
            <SettingRow title="Режим" description="Светлая / тёмная">
              <ThemeToggle />
            </SettingRow>
            <SettingRow
              title="Анимации"
              description="Переходы и эффекты во всём приложении"
            >
              <AnimationsToggle />
            </SettingRow>
            <SettingRow title="Плотность" description="Отступы и размер шрифта">
              <DensityPicker />
            </SettingRow>
            <SettingRow title="Скругление" description="Радиус углов">
              <RadiusPicker />
            </SettingRow>

            {/* Нижнее меню на мобилках — только для роли user. */}
            {canUseBottomNav && (
              <>
                <SettingRow
                  title="Нижнее меню"
                  description="Навигация снизу на телефоне (вместо гамбургера)"
                >
                  <Switch
                    checked={bottomNav}
                    onChange={(_, value) => setBottomNav(value)}
                    slotProps={{ input: { 'aria-label': 'Нижнее меню' } }}
                  />
                </SettingRow>

                {/* Порядок пунктов меню — появляется анимированно при включении. */}
                <Collapse in={bottomNav} unmountOnExit>
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      Порядок меню
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 1.5 }}
                    >
                      Перетащите пункты, чтобы изменить порядок нижнего меню.
                    </Typography>
                    <NavOrderEditor />
                  </Box>
                </Collapse>
              </>
            )}

            {/* Шрифт — подпись сверху, широкое поле снизу. */}
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Шрифт
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 1.5 }}
              >
                Перекрывает шрифт темы. Веб-шрифты подгружаются автоматически.
              </Typography>
              <FontPicker />
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Сброс настроек к значениям по умолчанию (чистит localStorage). */}
      <Box>
        <Button
          variant="outlined"
          color="error"
          startIcon={<RestartAltIcon />}
          onClick={() => setResetOpen(true)}
        >
          Сбросить настройки
        </Button>
      </Box>

      <ConfirmDialog
        open={resetOpen}
        title="Сбросить настройки?"
        message="Оформление (тема, режим, плотность, скругление, шрифт, анимации) и навигация (нижнее меню и порядок его пунктов) вернутся к значениям по умолчанию. Страница перезагрузится."
        confirmLabel="Сбросить"
        confirmColor="error"
        onConfirm={resetAppearance}
        onCancel={() => setResetOpen(false)}
      />
    </Stack>
  );
}
