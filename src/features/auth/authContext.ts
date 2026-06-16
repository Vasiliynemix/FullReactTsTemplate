import { createContext } from 'react';

import type { CurrentUser, LoginRequest, RegisterRequest } from './api';
import type { RememberedSession } from './rememberedSessions';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface AuthContextValue {
  user: CurrentUser | null;
  status: AuthStatus;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  /** Быстрый вход по запомненной сессии (без пароля). */
  resume: (session: RememberedSession) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
