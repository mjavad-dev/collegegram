import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { z } from 'zod';
import { Mail } from 'lucide-react';
import AuthLayout from '../components/layout/AuthLayout';
import AuthTabs from '../components/ui/AuthTabs';
import Button from '../components/ui/Button';
import Countdown from '../components/ui/Countdown';
import FormTitle from '../components/ui/FormTitle';
import OtpInput from '../components/ui/OtpInput';
import TextField from '../components/ui/TextField';
import { api, ApiError } from '../lib/apiClient';
import { messageFor } from '../lib/errorMessages';

const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

const footer = (
  <>
    <span className="text-muted">قبلاً ثبت‌نام کرده‌اید؟</span>
    <Link to="/login" className="font-bold text-primary">
      ورود
    </Link>
  </>
);

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { email?: string; needsCode?: boolean } | null;
  const initialEmail = state?.email ?? '';

  const [step, setStep] = useState<'email' | 'code' | 'done'>(
    initialEmail && !state?.needsCode ? 'code' : 'email',
  );
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const [round, setRound] = useState(0);

  async function sendCode(event?: FormEvent) {
    event?.preventDefault();
    setError(null);

    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setError(email.trim() ? 'ایمیل معتبر نیست.' : 'ایمیل را وارد کنید.');
      return;
    }

    const goToCodeStep = () => {
      setEmail(parsed.data);
      setCode('');
      setCanResend(false);
      setRound((value) => value + 1);
      setStep('code');
    };

    setBusy(true);
    try {
      await api('/auth/resend-verification', { method: 'POST', body: { email: parsed.data } });
      goToCodeStep();
    } catch (err) {
      if (err instanceof ApiError && err.code === 'OTP_RESEND_TOO_SOON') goToCodeStep();
      else setError(messageFor(err));
    } finally {
      setBusy(false);
    }
  }

  async function verify(value: string) {
    if (value.length !== 6 || busy) return;

    setBusy(true);
    setError(null);
    try {
      await api('/auth/verify-email', { method: 'POST', body: { email, code: value } });
      setStep('done');
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setBusy(false);
    }
  }

  function handleCodeChange(value: string) {
    setCode(value);
    if (value.length === 6) verify(value);
  }

  if (step === 'done') {
    return (
      <AuthLayout tabs={<AuthTabs />}>
        <div className="flex flex-col">
          <FormTitle
            title="ایمیل شما تأیید شد"
            subtitle="حالا می‌توانید وارد حساب خود شوید."
            className="pb-[26px]"
          />
          <Button onClick={() => navigate('/login', { replace: true })}>ورود</Button>
        </div>
      </AuthLayout>
    );
  }

  if (step === 'email') {
    return (
      <AuthLayout tabs={<AuthTabs />} footer={footer}>
        <form className="flex flex-col" noValidate onSubmit={sendCode}>
          <FormTitle title="تأیید ایمیل" subtitle="ایمیلی که با آن ثبت‌نام کرده‌اید را وارد کنید." className="pb-[26px]" />

          <TextField
            label="ایمیل"
            icon={Mail}
            type="email"
            dir="ltr"
            placeholder="name@example.com"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={error}
            className="pb-[40px]"
          />

          <Button type="submit" loading={busy}>
            ارسال کد
          </Button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout tabs={<AuthTabs />} footer={footer}>
      <form
        className="flex flex-col"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          verify(code);
        }}
      >
        <FormTitle title="تأیید ایمیل" subtitle="کد ۶ رقمی ایمیل‌شده را وارد کنید." className="pb-[26px]" />

        <div className="flex flex-col gap-[6px] pb-[40px]">
          <p className="text-label font-semibold text-muted">
            کد ارسال‌شده به <bdi dir="ltr">{email}</bdi>
          </p>
          <OtpInput value={code} onChange={handleCodeChange} disabled={busy} error={error} />
        </div>

        <Button type="submit" loading={busy} disabled={code.length !== 6}>
          تأیید ایمیل
        </Button>

        <div className="mt-[16px] flex items-center justify-center gap-[16px] text-[13px] leading-[20px] font-semibold text-muted">
          {canResend ? (
            <button type="button" onClick={() => sendCode()} className="cursor-pointer text-primary">
              ارسال دوباره‌ی کد
            </button>
          ) : (
            <span>
              ارسال دوباره تا <Countdown key={round} initialSeconds={60} onComplete={() => setCanResend(true)} />
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setStep('email');
              setError(null);
            }}
            className="cursor-pointer"
          >
            تغییر ایمیل →
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
