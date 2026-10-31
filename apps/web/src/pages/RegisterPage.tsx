import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AtSign, Mail } from 'lucide-react';
import AuthLayout from '../components/layout/AuthLayout';
import AuthTabs from '../components/ui/AuthTabs';
import Button from '../components/ui/Button';
import FormTitle from '../components/ui/FormTitle';
import PasswordField from '../components/ui/PasswordField';
import PasswordRules from '../components/ui/PasswordRules';
import TextField from '../components/ui/TextField';
import { api, ApiError } from '../lib/apiClient';
import { messageFor } from '../lib/errorMessages';
import { isPasswordValid, PASSWORD_MAX } from '../lib/passwordRules';

const schema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, { message: 'ایمیل را وارد کنید.' })
    .pipe(z.email({ message: 'ایمیل معتبر نیست.' })),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, { message: 'نام کاربری حداقل ۳ کاراکتر باشد.' })
    .max(30, { message: 'نام کاربری حداکثر ۳۰ کاراکتر باشد.' })
    .regex(/^[a-z0-9_]+$/, { message: 'نام کاربری فقط می‌تواند حروف انگلیسی، عدد و _ داشته باشد.' }),
  password: z
    .string()
    .min(1, { message: 'گذرواژه را وارد کنید.' })
    .refine(isPasswordValid, { message: 'گذرواژه همه‌ی شرط‌های زیر را ندارد.' }),
  acceptTerms: z.boolean().refine((value) => value, { message: 'برای ثبت‌نام باید با قوانین موافقت کنید.' }),
});

type RegisterInput = z.input<typeof schema>;
type RegisterValues = z.output<typeof schema>;
type FieldName = keyof RegisterInput;

const fieldNames: FieldName[] = ['email', 'username', 'password', 'acceptTerms'];

export default function RegisterPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<ApiError | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput, unknown, RegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', username: '', password: '', acceptTerms: false },
  });

  const passwordValue = useWatch({ control, name: 'password' }) ?? '';
  const showRules = Boolean(errors.password) || (passwordValue.length > 0 && !isPasswordValid(passwordValue));

  async function onSubmit(values: RegisterValues) {
    setServerError(null);
    try {
      const data = await api<{ user: { email: string } }>('/auth/register', { method: 'POST', body: values });
      navigate('/verify-email', { state: { email: data.user.email } });
    } catch (err) {
      const apiError = err instanceof ApiError ? err : new ApiError(0, 'UNKNOWN', '');
      const fields = apiError.fields ?? {};
      const knownFields = fieldNames.filter((name) => fields[name]);

      for (const name of knownFields) setError(name, { type: 'server', message: fields[name] });
      if (knownFields.length === 0) setServerError(apiError);
    }
  }

  return (
    <AuthLayout
      tabs={<AuthTabs />}
      footer={
        <>
          <span className="text-muted">قبلاً ثبت‌نام کرده‌اید؟</span>
          <Link to="/login" className="font-bold text-primary">
            ورود
          </Link>
        </>
      }
    >
      <form className="flex flex-col" noValidate onSubmit={handleSubmit(onSubmit)}>
        <FormTitle title="ساخت حساب تازه" subtitle="چند ثانیه وقت می‌برد." className="pb-[26px]" />

        {serverError && (
          <div role="alert" className="mb-[16px] rounded-field bg-active px-[14px] py-[10px] text-sub text-on-active">
            {messageFor(serverError)}
          </div>
        )}

        <TextField
          label="ایمیل"
          icon={Mail}
          type="email"
          dir="ltr"
          placeholder="name@example.com"
          autoComplete="email"
          error={errors.email?.message}
          className="pb-[20px]"
          {...register('email')}
        />

        <TextField
          label="نام کاربری"
          icon={AtSign}
          dir="ltr"
          placeholder="maryam_23"
          autoComplete="username"
          error={errors.username?.message}
          className="pb-[20px]"
          {...register('username')}
        />

        <PasswordField
          label="گذرواژه"
          placeholder="گذرواژه خود را وارد کنید"
          autoComplete="new-password"
          maxLength={PASSWORD_MAX}
          error={errors.password?.message}
          className="pb-[20px]"
          {...register('password')}
        />

        {showRules && (
          <div className="pb-[20px]">
            <PasswordRules value={passwordValue} />
          </div>
        )}

        <div className="pb-[24px]">
          <label className="flex cursor-pointer items-center gap-[8px] text-sub text-ink">
            <input type="checkbox" className="size-[18px] shrink-0 accent-primary" {...register('acceptTerms')} />
            با قوانین و حریم خصوصی موافقم
          </label>
          {errors.acceptTerms?.message && (
            <p role="alert" className="mt-[6px] text-[11px] leading-[20px] text-error">
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        <Button type="submit" loading={isSubmitting}>
          ایجاد حساب
        </Button>
      </form>
    </AuthLayout>
  );
}
