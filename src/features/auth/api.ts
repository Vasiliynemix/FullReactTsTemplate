import { http } from '../../lib/api/client';
import { tokenStore } from '../../lib/api/tokenStore';
import type { TokenPair } from '../../lib/api/types';
import type { Role } from './roles';

// Доменный слой поверх HTTP-клиента (эндпоинты /auth бэка).
// Рефреш токенов клиент делает автоматически.

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  role: Role;
}

export interface CurrentUser {
  id: string;
  role: string;
  sid: string;
}

/** Логин: сохраняем полученную пару токенов. */
export async function login(body: LoginRequest): Promise<TokenPair> {
  const pair = await http.post<TokenPair>('/auth/login', body, { auth: false });
  tokenStore.set(pair);
  return pair;
}

/** Восстановление сессии по refresh-токену (быстрый вход без пароля). */
export async function resumeSession(refreshToken: string): Promise<TokenPair> {
  const pair = await http.post<TokenPair>(
    '/auth/refresh',
    { refresh_token: refreshToken },
    { auth: false },
  );
  tokenStore.set(pair);
  return pair;
}

/** Регистрация. Бэк возвращает UserRead и НЕ логинит — тело нам не нужно. */
export async function register(body: RegisterRequest): Promise<void> {
  await http.post('/auth/register', body, { auth: false });
}

/** Выход: дёргаем бэк и в любом случае чистим локальные токены. */
export async function logout(): Promise<void> {
  try {
    await http.post('/auth/logout');
  } finally {
    tokenStore.clear();
  }
}

/** Текущий пользователь (по access-токену). */
export function fetchCurrentUser(): Promise<CurrentUser> {
  return http.get<CurrentUser>('/auth/me');
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

/** Смена пароля текущего пользователя (нужен текущий пароль). */
export async function changePassword(
  body: ChangePasswordRequest,
): Promise<void> {
  await http.post('/auth/change-password', body);
}
