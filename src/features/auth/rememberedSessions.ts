/**
 * Запомненные сессии для быстрого входа («вернуться как …»). На каждый аккаунт
 * храним refresh-токен в localStorage — по нему восстанавливаем сессию без
 * пароля (через /auth/refresh). Это удобство ценой хранения токена в JS —
 * согласуется с уже выбранным Bearer-режимом (tokenStore тоже в localStorage).
 */
export interface RememberedSession {
  email: string;
  refreshToken: string;
  /** Когда сохранили (мс) — для сортировки «последний сверху». */
  savedAt: number;
}

const KEY = 'auth:remembered';
const ACTIVE_KEY = 'auth:active_email';

function read(): RememberedSession[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as RememberedSession[]) : [];
  } catch {
    return [];
  }
}

function write(list: RememberedSession[]): void {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export const rememberedSessions = {
  /** Список, последний использованный — первым. */
  list(): RememberedSession[] {
    return read().sort((a, b) => b.savedAt - a.savedAt);
  },
  /** Сохранить/обновить сессию аккаунта (по email — уникально). */
  save(email: string, refreshToken: string): void {
    const list = read().filter(s => s.email !== email);
    list.push({ email, refreshToken, savedAt: Date.now() });
    write(list);
  },
  /** Забыть конкретный аккаунт. */
  remove(email: string): void {
    write(read().filter(s => s.email !== email));
  },
  clear(): void {
    localStorage.removeItem(KEY);
  },
};

/** Email активного аккаунта — чтобы при выходе обновить его refresh-токен. */
export const activeEmail = {
  get: (): string | null => localStorage.getItem(ACTIVE_KEY),
  set: (email: string): void => localStorage.setItem(ACTIVE_KEY, email),
  clear: (): void => localStorage.removeItem(ACTIVE_KEY),
};
