import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CircleCheck, Eye, EyeOff, Lock } from 'lucide-react';
import AuthCard from '../components/layout/AuthCard';
import Button from '../components/ui/Button';
import FormTitle from '../components/ui/FormTitle';
import PasswordRules from '../components/ui/PasswordRules';
import TextField from '../components/ui/TextField';
import { api, ApiError } from '../lib/apiClient';
import { messageFor } from '../lib/errorMessages';
import { isPasswordValid, PASSWORD_MAX } from '../lib/passwordRules';
import { useForm, useWatch } from 'react-hook-form';

const schema = z
  .object({
    code: z
      .string({ error: 'کد را وارد کنید.' })
      .trim()
      .regex(/^\d{6}$/, { message: 'کد ۶ رقمی است.' }),
    newPassword: z
      .string({ error: 'گذرواژه تازه را وارد کنید.' })
      .refine(isPasswordValid, { message: 'گذرواژه همه‌ی شرط‌های زیر را ندارد.' }),
    repeat: z
      .string({ error: 'تکرار گذرواژه را وارد کنید.' })
      .min(1, { message: 'تکرار گذرواژه را وارد کنید.' }),
  })
  .refine((values) => values.newPassword === values.repeat, {
    message: 'گذرواژه‌ها یکسان نیستند.',
    path: ['repeat'],
  });

type ResetValues = z.infer<typeof schema>;

function EyeToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? 'مخفی کردن گذرواژه' : 'نمایش گذرواژه'}
      className="shrink-0 cursor-pointer text-muted"
    >
      {shown ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
    </button>
  );
}

function ResetForm({ email }: { email: string }) {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<ApiError | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [showRepeat, setShowRepeat] = useState(false);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({ resolver: zodResolver(schema) });

  const passwordValue = useWatch({ control, name: 'newPassword' }) ?? '';
  const showRules = Boolean(errors.newPassword) || (passwordValue.length > 0 && !isPasswordValid(passwordValue));
 
  async function onSubmit({ code, newPassword }: ResetValues) {
    setServerError(null);
    try {
      await api('/auth/password/reset', { method: 'POST', body: { email, code, newPassword } });
      setDone(true);
    } catch (err) {
      const apiError = err instanceof ApiError ? err : new ApiError(0, 'UNKNOWN', '');
      for (const [field, message] of Object.entries(apiError.fields ?? {})) {
        if (field === 'code' || field === 'newPassword') setError(field, { message });
      }
      setServerError(apiError);
    }
  }

  if (done) {
    return (
      <AuthCard>
        <div className="flex flex-col gap-[24px]">
          <FormTitle
            align="start"
            title="گذرواژه تغییر کرد"
            subtitle="حالا می‌توانید با گذرواژه تازه وارد شوید."
          />
          <Button onClick={() => navigate('/login', { replace: true })}>ورود</Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <form className="flex flex-col gap-[24px]" noValidate onSubmit={handleSubmit(onSubmit)}>
        <FormTitle
          align="start"
          title="گذرواژه تازه"
          subtitle={
            <>
              اگر <bdi className="font-semibold text-ink">{email}</bdi> ثبت شده باشد، کدی برایش ارسال شده است. کد را
              وارد کنید و گذرواژه تازه بگذارید.
            </>
          }
        />

        {serverError && (
          <div role="alert" className="rounded-field bg-active px-[14px] py-[10px] text-sub text-on-active">
            {messageFor(serverError)}
          </div>
        )}

        <TextField
          label="کد تأیید ۶ رقمی"
          icon={CircleCheck}
          inputMode="numeric"
          maxLength={6}
          placeholder="– – – – – –"
          autoComplete="one-time-code"
          error={errors.code?.message}
          {...register('code')}
        />

        <TextField
          label="گذرواژه تازه"
          icon={Lock}
          type={showNew ? 'text' : 'password'}
          maxLength={PASSWORD_MAX}
          placeholder="****************"
          autoComplete="new-password"
          error={errors.newPassword?.message}
          end={<EyeToggle shown={showNew} onToggle={() => setShowNew((v) => !v)} />}
          {...register('newPassword')}
        />

        {showRules && <PasswordRules value={passwordValue} />}

        <TextField
          label="تکرار گذرواژه"
          icon={Lock}
          type={showRepeat ? 'text' : 'password'}
          maxLength={PASSWORD_MAX}
          placeholder="گذرواژه را دوباره وارد کنید"
          autoComplete="new-password"
          error={errors.repeat?.message}
          end={<EyeToggle shown={showRepeat} onToggle={() => setShowRepeat((v) => !v)} />}
          {...register('repeat')}
        />

        <Button type="submit" loading={isSubmitting}>
          ذخیره گذرواژه
        </Button>

        <Link to="/forgot-password" className="text-sub text-muted">
          تغییر شناسه →
        </Link>
        <p className="text-sub text-muted">
          گذرواژه را به یاد آورده‌اید؟{' '}
          <Link to="/login" className="text-sub text-muted">
            ورود
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  const location = useLocation();
  const email = (location.state as { email?: string } | null)?.email;

  if (!email) return <Navigate to="/forgot-password" replace />;

  return <ResetForm email={email} />;
}