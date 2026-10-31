
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import AuthLayout from '../components/layout/AuthLayout';
import Button from '../components/ui/Button';
import FormTitle from '../components/ui/FormTitle';
import TextField from '../components/ui/TextField';
import OtpInput from '../components/ui/OtpInput';
import Countdown from '../components/ui/Countdown';
import { api, ApiError } from '../lib/apiClient';
import { messageFor } from '../lib/errorMessages';
import { useAuth, type User as AuthUser } from '../context/auth';

type RequestOtpResponse = {
  message: string;
};

type VerifyOtpResponse = {
  token: string;
  user: AuthUser;
};

export default function LoginOtpPage() {
  const navigate = useNavigate();
  const auth = useAuth();

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [serverError, setServerError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  async function requestCode() {
    setServerError(null);
    setLoading(true);

    try {
      await api<RequestOtpResponse>('/auth/otp/request', {
        method: 'POST',
        body: { email: email.trim().toLowerCase() },
      });

      setStep('otp');
      setCanResend(false);
      setCode('');
      setResetKey((previous) => previous + 1);
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error
          : new ApiError(0, 'UNKNOWN', ''),
      );
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode() {
    setServerError(null);
    setLoading(true);

    try {
      const data = await api<VerifyOtpResponse>('/auth/otp/verify', {
        method: 'POST',
        body: {
          email: email.trim().toLowerCase(),
          code,
        },
      });

      auth.login(data.token, data.user);
      navigate('/home', { replace: true });
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error
          : new ApiError(0, 'UNKNOWN', ''),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      footer={
        <>
          <span className="text-muted">حساب کاربری ندارید؟</span>
          <Link to="/register" className="font-bold text-primary">
            ثبت‌نام
          </Link>
        </>
      }
    >
      <div className="flex flex-col">
        <FormTitle
          title={step === 'email' ? 'کد تأیید را وارد کنید' : 'کد تأیید را وارد کنید'}
          subtitle={
            step === 'email'
              ? 'برای ورود، ایمیل خود را وارد کنید.'
              : `کد تأیید به ایمیل ${email} ارسال شده است.`
          }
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

        {step === 'email' ? (
          <>
            <TextField
              label="ایمیل"
              type="email"
              placeholder="example@email.com"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="pb-[32px]"
            />

            <Button
              type="button"
              loading={loading}
              disabled={!email.trim()}
              onClick={requestCode}
            >
              ارسال کد تأیید
            </Button>
          </>
        ) : (
          <>
            <OtpInput
              value={code}
              onChange={setCode}
              disabled={loading}
            />

            <div className="flex items-center justify-between py-[20px] text-[12px]">
              <span className="text-muted">کد را دریافت نکرده‌اید؟</span>

              {canResend ? (
                <button
                  type="button"
                  disabled={loading}
                  onClick={requestCode}
                  className="font-semibold text-primary disabled:opacity-50"
                >
                  ارسال مجدد کد
                </button>
              ) : (
                <Countdown
                  key={resetKey}
                  initialSeconds={60}
                  onComplete={() => setCanResend(true)}
                />
              )}
            </div>

            <Button
              type="button"
              loading={loading}
              disabled={code.length !== 6}
              onClick={verifyCode}
            >
              تأیید و ورود
            </Button>

            <button
              type="button"
              onClick={() => {
                setStep('email');
                setCode('');
                setServerError(null);
              }}
              className="mt-[20px] text-center text-[13px] font-semibold text-muted"
            >
              تغییر ایمیل
            </button>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
