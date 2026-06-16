import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { z } from 'zod';

import { ResourceCreate } from '../../components/data/ResourceCreate';
import type { User } from './types';

// POST /users ждёт { email, full_name } (UserCreate на бэке).
const userCreateSchema = z.object({
  email: z.string().min(1, 'Введите email').email('Некорректный email'),
  full_name: z.string().min(1, 'Введите имя'),
});
type UserCreateValues = z.infer<typeof userCreateSchema>;

/**
 * Правый drawer создания пользователя — форма на обобщённом ResourceCreate
 * (POST /users). Drawer (а не диалог): полей может быть много, раскладка
 * вертикальная со скроллом. onCreated вызывается после успеха (закрыть + обновить).
 */
export function UserCreateDrawer({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (created: User) => void;
}) {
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
          <Typography variant="h6" sx={{ flexGrow: 1, minWidth: 0 }} noWrap>
            Новый пользователь
          </Typography>
          <IconButton onClick={onClose} aria-label="Закрыть">
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {/* Монтируем только при открытии — форма сбрасывается на каждое открытие. */}
          {open && (
            <ResourceCreate<UserCreateValues, User>
              path="/users"
              schema={userCreateSchema}
              defaultValues={{ email: '', full_name: '' }}
              fields={[
                { name: 'full_name', label: 'Имя', autoComplete: 'name' },
                { name: 'email', label: 'Email', autoComplete: 'email' },
              ]}
              submitLabel="Создать пользователя"
              successMessage="Пользователь создан"
              onSuccess={onCreated}
            />
          )}
        </Box>
      </Box>
    </Drawer>
  );
}
