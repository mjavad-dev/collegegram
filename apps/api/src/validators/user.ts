import { z } from 'zod';

export const emailSchema = z
  .string({ message: 'ایمیل را وارد کنید.' })
  .trim()
  .toLowerCase()
  .email({ message: 'ایمیل معتبر نیست.' });

export const usernameSchema = z
  .string({ message: 'نام کاربری را وارد کنید.' })
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,30}$/, { message: 'نام کاربری ۳ تا ۳۰ حرف انگلیسی، عدد یا _ باشد.' });

export const passwordSchema = z
  .string({ message: 'گذرواژه را وارد کنید.' })
  .min(8, { message: 'گذرواژه حداقل ۸ کاراکتر باشد.' })
  .max(32, { message: 'گذرواژه حداکثر ۳۲ کاراکتر باشد.' })
  .regex(/[a-z]/, { message: 'گذرواژه باید حرف کوچک انگلیسی داشته باشد.' })
  .regex(/[A-Z]/, { message: 'گذرواژه باید حرف بزرگ انگلیسی داشته باشد.' })
  .regex(/[0-9]/, { message: 'گذرواژه باید عدد داشته باشد.' })
  .regex(/[^A-Za-z0-9\s]/, { message: 'گذرواژه باید یک نماد (مثل ! @ #) داشته باشد.' });
  
export const codeSchema = z
  .string({ message: 'کد را وارد کنید.' })
  .regex(/^\d{6}$/, { message: 'کد ۶ رقمی است.' });

export const registerSchema = z.object({
  email: emailSchema,
  username: usernameSchema,
  password: passwordSchema,
  acceptTerms: z.literal(true, { message: 'پذیرش قوانین لازم است.' }),
});

export const verifyEmailSchema = z.object({ email: emailSchema, code: codeSchema });
export const emailOnlySchema = z.object({ email: emailSchema });

export const loginSchema = z.object({
  identifier: z
    .string({ message: 'نام کاربری یا ایمیل را وارد کنید.' })
    .trim()
    .toLowerCase()
    .min(1, { message: 'نام کاربری یا ایمیل را وارد کنید.' }),
  password: z.string({ message: 'گذرواژه را وارد کنید.' }).min(1, { message: 'گذرواژه را وارد کنید.' }),
  rememberMe: z.boolean().optional().default(false),
});

export const resetPasswordSchema = z.object({
  email: emailSchema,
  code: codeSchema,
  newPassword: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
export type EmailOnlyInput = z.infer<typeof emailOnlySchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;