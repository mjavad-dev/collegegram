
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';

import AuthLayout from '../components/layout/AuthLayout';
import AuthTabs from '../components/ui/AuthTabs';
import Button from '../components/ui/Button';
import FormTitle from '../components/ui/FormTitle';
import TextField from '../components/ui/TextField';

import { api, ApiError } from '../lib/apiClient';
import { messageFor } from '../lib/errorMessages';

// اعتبارسنجی فرم ثبت‌نام در فرانت
const schema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'ایمیل را وارد کنید.')
    .email('ایمیل معتبر نیست.'),

  username: z
    .string()
    .trim()
    .min(3, 'نام کاربری حداقل ۳ کاراکتر باشد.')
    .max(30, 'نام کاربری حداکثر ۳۰ کاراکتر باشد.')
    .regex(
      /^[a-zA-Z0-9_]+$/,
      'نام کاربری فقط می‌تواند شامل حروف انگلیسی، عدد و _ باشد.',
    ),

  password: z
    .string()
    .min(8, 'گذرواژه حداقل ۸ کاراکتر باشد.')
    .max(32, 'گذرواژه حداکثر ۳۲ کاراکتر باشد.')
    .regex(/[a-z]/, 'گذرواژه باید حداقل یک حرف کوچک انگلیسی داشته باشد.')
    .regex(/[A-Z]/, 'گذرواژه باید حداقل یک حرف بزرگ انگلیسی داشته باشد.')
    .regex(
      /[^a-zA-Z0-9]/,
      'گذرواژه باید حداقل یک کاراکتر خاص داشته باشد.',
    ),

acceptTerms: z.boolean().refine((value) => value === true, {
  message: 'برای ثبت‌نام باید با قوانین و حریم خصوصی موافقت کنید.',
}),
});

type RegisterValues = z.input<typeof schema>;

export default function RegisterPage() {
  const navigate = useNavigate();

  const [serverError, setServerError] = useState<ApiError | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      username: '',
      password: '',
      acceptTerms: false,
    },
  });

  const acceptTerms = watch('acceptTerms');

  async function onSubmit(values: RegisterValues) {
    setServerError(null);

    try {
      const data = await api<{ user: { email: string } }>(
        '/auth/register',
        {
          method: 'POST',
          body: {
            ...values,
            email: values.email.trim().toLowerCase(),
            username: values.username.trim().toLowerCase(),
          },
        },
      );

      navigate('/verify-email', {
        state: { email: data.user.email },
      });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409 && err.fields) {
          if (err.fields.email) {
            setError('email', {
              type: 'server',
              message: err.fields.email,
            });
          }

          if (err.fields.username) {
            setError('username', {
              type: 'server',
              message: err.fields.username,
            });
          }

          return;
        }

        if (err.status === 400 && err.fields) {
          if (err.fields.email) {
            setError('email', {
              type: 'server',
              message: err.fields.email,
            });
          }

          if (err.fields.username) {
            setError('username', {
              type: 'server',
              message: err.fields.username,
            });
          }

          if (err.fields.password) {
            setError('password', {
              type: 'server',
              message: err.fields.password,
            });
          }

          if (err.fields.acceptTerms) {
            setError('acceptTerms', {
              type: 'server',
              message: err.fields.acceptTerms,
            });
          }

          return;
        }

        setServerError(err);
      } else {
        setServerError(
          new ApiError(0, 'UNKNOWN', ''),
        );
      }
    }
  }

  return (
    <AuthLayout tabs={<AuthTabs />}>
      <form
        className="flex flex-col"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
      >
        <FormTitle
          title="ساخت حساب تازه"
          subtitle="برای پیوستن به دوستانتان اطلاعات زیر را وارد کنید."
          className="pb-[26px]"
        />

        {serverError && (
          <div
            role="alert"
            className="mb-[16px] rounded-field bg-active px-[14px] py-[10px] text-sub text-on-active"
          >
            {messageFor(serverError)}
          </div>
        )}

        <TextField
          label="ایمیل"
          icon={Mail}
          type="email"
          placeholder="مثلاً name@example.com"
          autoComplete="email"
          error={errors.email?.message}
          className="pb-[20px]"
          {...register('email')}
        />

        <TextField
          label="نام کاربری"
          icon={User}
          placeholder="مثلاً maryam_23"
          autoComplete="username"
          error={errors.username?.message}
          className="pb-[20px]"
          {...register('username')}
        />

        <TextField
          label="گذرواژه"
          icon={Lock}
          type={showPassword ? 'text' : 'password'}
          placeholder="گذرواژه خود را وارد کنید"
          autoComplete="new-password"
          error={errors.password?.message}
          className="pb-[20px]"
          end={
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={
                showPassword
                  ? 'مخفی کردن گذرواژه'
                  : 'نمایش گذرواژه'
              }
              className="shrink-0 cursor-pointer text-muted"
            >
              {showPassword ? (
                <EyeOff size={18} strokeWidth={1.75} />
              ) : (
                <Eye size={18} strokeWidth={1.75} />
              )}
            </button>
          }
          {...register('password')}
        />

        <div className="pb-[24px]">
          <label className="flex cursor-pointer items-start gap-[8px] text-sub text-muted">
            <input
              type="checkbox"
              className="mt-[3px] size-[16px] shrink-0 accent-primary"
              {...register('acceptTerms')}
            />

            <span>
              با{' '}
              <Link
                to="/terms"
                className="font-semibold text-primary underline"
              >
                قوانین
              </Link>{' '}
              و{' '}
              <Link
                to="/privacy"
                className="font-semibold text-primary underline"
              >
                حریم خصوصی
              </Link>{' '}
              موافقم.
            </span>
          </label>

          {errors.acceptTerms?.message && (
            <p
              role="alert"
              className="mt-[6px] text-[11px] leading-[20px] text-error"
            >
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          loading={isSubmitting}
          disabled={!acceptTerms}
        >
          ساخت حساب
        </Button>
      </form>
    </AuthLayout>
  );
}
