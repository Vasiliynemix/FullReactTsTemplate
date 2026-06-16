import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { ResourceCreate } from '../../components/data/ResourceCreate';
import { http } from '../../lib/api/client';
import type { AccountDetail, Category } from './types';

// Транзакция = депозит/списание. Путь зависит от kind; тело — AmountRequest
// (amount в копейках > 0, acquirer, category_ids для депозита).
const txCreateSchema = z.object({
  kind: z.enum(['deposit', 'withdrawal']),
  amount: z
    .string()
    .trim()
    .min(1, 'Введите сумму')
    .refine(v => Number(v) > 0, 'Сумма должна быть больше 0'),
  acquirer: z.string().min(1, 'Выберите эквайер'),
  categories: z.array(z.string()),
});
type TxCreateValues = z.infer<typeof txCreateSchema>;

const KIND_OPTIONS = [
  { value: 'deposit', label: 'Пополнение' },
  { value: 'withdrawal', label: 'Списание' },
];
const ACQUIRER_OPTIONS = [{ value: 'memory', label: 'memory (заглушка)' }];

/**
 * Правый drawer создания транзакции (депозит/списание) для счёта. Категории
 * (multiselect) тянем с GET /categories. После успеха — onCreated (обновить счёт).
 */
export function TransactionCreateDrawer({
  accountId,
  open,
  onClose,
  onCreated,
}: {
  accountId: string;
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  // Категории грузим только когда drawer открыт.
  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => http.get<Category[]>('/categories'),
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  const categoryOptions = (categories ?? []).map(c => ({
    value: c.id,
    label: c.name,
  }));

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
            Новая транзакция
          </Typography>
          <IconButton onClick={onClose} aria-label="Закрыть">
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {isLoading ? (
            <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
              <CircularProgress />
            </Box>
          ) : (
            open && (
              <ResourceCreate<TxCreateValues, AccountDetail>
                path={values =>
                  `/accounts/${accountId}/${
                    values.kind === 'withdrawal' ? 'withdraw' : 'deposit'
                  }`
                }
                schema={txCreateSchema}
                defaultValues={{
                  kind: 'deposit',
                  amount: '',
                  acquirer: 'memory',
                  categories: [],
                }}
                fields={[
                  {
                    name: 'kind',
                    label: 'Тип',
                    type: 'select',
                    options: KIND_OPTIONS,
                  },
                  {
                    name: 'amount',
                    label: 'Сумма, ₽',
                    placeholder: '0.00',
                    helperText: 'В рублях; спишется/зачислится в копейках',
                  },
                  {
                    name: 'acquirer',
                    label: 'Эквайер',
                    type: 'select',
                    options: ACQUIRER_OPTIONS,
                  },
                  {
                    name: 'categories',
                    label: 'Категории',
                    type: 'multiselect',
                    options: categoryOptions,
                    helperText: 'Учитываются для пополнения',
                  },
                ]}
                transform={values => ({
                  amount: Math.round(Number(values.amount) * 100),
                  acquirer: values.acquirer,
                  category_ids: values.categories,
                })}
                submitLabel="Создать транзакцию"
                successMessage="Транзакция создана"
                onSuccess={onCreated}
              />
            )
          )}
        </Box>
      </Box>
    </Drawer>
  );
}
