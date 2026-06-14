import { createContext } from 'react';

export type NotifySeverity = 'success' | 'info' | 'warning' | 'error';

export interface NotifyOptions {
  severity?: NotifySeverity;
  /** Время до автозакрытия, мс. */
  duration?: number;
}

export type NotifyFn = (message: string, options?: NotifyOptions) => void;

export const NotificationContext = createContext<NotifyFn | null>(null);
