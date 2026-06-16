import { z } from 'zod';

import { Role } from './roles';

// Zod-схемы форм. Из них же выводятся типы значений (z.infer) — один источник
// правды для валидации и типов.

export const loginSchema = z.object({
  email: z.string().min(1, 'Введите email').email('Некорректный email'),
  password: z.string().min(1, 'Введите пароль'),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    full_name: z.string().min(1, 'Введите имя'),
    email: z.string().min(1, 'Введите email').email('Некорректный email'),
    password: z.string().min(8, 'Минимум 8 символов'),
    confirm: z.string().min(1, 'Повторите пароль'),
    role: z.enum([Role.USER, Role.MANAGER, Role.ADMIN]),
  })
  .refine(values => values.password === values.confirm, {
    path: ['confirm'],
    message: 'Пароли не совпадают',
  });

export type RegisterValues = z.infer<typeof registerSchema>;
