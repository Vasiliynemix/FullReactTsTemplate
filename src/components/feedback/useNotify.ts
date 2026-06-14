import { useContext } from 'react';

import { NotificationContext, type NotifyFn } from './notificationContext';

/** Доступ к функции показа уведомления. Внутри <NotificationProvider>. */
export function useNotify(): NotifyFn {
  const notify = useContext(NotificationContext);
  if (!notify) {
    throw new Error(
      'useNotify должен использоваться внутри <NotificationProvider>',
    );
  }
  return notify;
}
