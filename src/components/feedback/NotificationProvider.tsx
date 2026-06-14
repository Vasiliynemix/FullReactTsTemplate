import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  NotificationContext,
  type NotifyFn,
  type NotifySeverity,
} from './notificationContext';

interface NotificationData {
  id: number;
  message: string;
  severity: NotifySeverity;
  duration: number;
}

function NotificationItem({
  item,
  onRemove,
}: {
  item: NotificationData;
  /** Стабильная (useCallback) функция — поэтому таймер ставится один раз. */
  onRemove: (id: number) => void;
}) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(item.id), item.duration);
    return () => clearTimeout(timer);
  }, [item.id, item.duration, onRemove]);

  return (
    <Alert
      severity={item.severity}
      variant="filled"
      onClose={() => onRemove(item.id)}
      sx={{ boxShadow: 6 }}
    >
      {item.message}
    </Alert>
  );
}

/** Провайдер тост-уведомлений: стек MUI Alert в правом нижнем углу. */
export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<NotificationData[]>([]);
  const idRef = useRef(0);

  const remove = useCallback((id: number) => {
    setItems(prev => prev.filter(item => item.id !== id));
  }, []);

  const notify = useCallback<NotifyFn>((message, options) => {
    const id = (idRef.current += 1);
    setItems(prev => [
      ...prev,
      {
        id,
        message,
        severity: options?.severity ?? 'info',
        duration: options?.duration ?? 4000,
      },
    ]);
  }, []);

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      <Stack
        spacing={1}
        sx={theme => ({
          position: 'fixed',
          bottom: 16,
          right: 16,
          zIndex: theme.zIndex.snackbar,
          width: 'min(90vw, 360px)',
        })}
      >
        {items.map(item => (
          <NotificationItem key={item.id} item={item} onRemove={remove} />
        ))}
      </Stack>
    </NotificationContext.Provider>
  );
}
