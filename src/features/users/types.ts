import type { Role } from '../auth/roles';

// Счёт пользователя (AccountRead на бэке). balance — в минорных единицах (копейки).
export interface Account {
  id: string;
  user_id: string;
  name: string;
  balance: number;
}

// Профиль пользователя (ProfileRead на бэке, связь one-to-one). Может отсутствовать.
export interface Profile {
  bio: string | null;
  avatar_url: string | null;
}

// Пользователь (UserRead на бэке).
export interface User {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  role: Role;
  created_at: Date;
  updated_at: Date;
  accounts: Account[];
  profile: Profile | null;
}
