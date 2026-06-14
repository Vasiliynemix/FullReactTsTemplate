// Роли и иерархия — зеркало app/security/roles.py на бэке.
// (enum не используем — в tsconfig включён erasableSyntaxOnly.)
export const Role = {
  USER: 'user',
  MANAGER: 'manager',
  ADMIN: 'admin',
  SERVICE: 'service',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

// Числовой уровень: чем больше — тем больше прав. Должен совпадать с _LEVELS.
const LEVELS: Record<string, number> = {
  [Role.USER]: 10,
  [Role.MANAGER]: 20,
  [Role.ADMIN]: 30,
  [Role.SERVICE]: 30,
};

/** True, если `role` имеет уровень не ниже `minimum`. */
export function roleAtLeast(role: string, minimum: Role): boolean {
  return (LEVELS[role] ?? 0) >= (LEVELS[minimum] ?? 0);
}
