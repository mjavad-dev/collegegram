import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail } from 'lucide-react';
import AuthCard from '../components/layout/AuthCard';
import Button from '../components/ui/Button';
import FormTitle from '../components/ui/FormTitle';
import TextField from '../components/ui/TextField';
import { api, ApiError } from '../lib/apiClient';
import { messageFor } from '../lib/errorMessages';

const schema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, { message: 'ایمیل را وارد کنید.' })
    .pipe(z.email({ message: 'ایمیل معتبر نیست.' })),
});

type ForgotValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<ApiError | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({ resolver: zodResolver(schema) });

  async function onSubmit({ email }: ForgotValues) {
    setServerError(null);
    try {
      await api('/auth/password/forgot', { method: 'POST', body: { email } });
      navigate('/reset-password', { state: { email } });
    } catch (err) {
      setServerError(err instanceof ApiError ? err : new ApiError(0, 'UNKNOWN', ''));
    }
  }

  return (
    <AuthCard>
      <form className="flex flex-col gap-[24px]" noValidate onSubmit={handleSubmit(onSubmit)}>
        <FormTitle title="بازیابی گذرواژه" subtitle="ایمیل خود را وارد کنید." />

        {serverError && (
          <div role="alert" className="rounded-field bg-active px-[14px] py-[10px] text-sub text-on-active">
            {messageFor(serverError)}
          </div>
        )}

        <TextField
          label="ایمیل"
          icon={Mail}
          type="email"
          placeholder="example@mail.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <Button type="submit" loading={isSubmitting}>
          ارسال کد بازیابی
        </Button>

        <p className="text-center text-sub text-muted">
          گذرواژه را به یاد آورده‌اید؟{' '}
          <Link to="/login" className="font-bold text-primary">
            ورود
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}