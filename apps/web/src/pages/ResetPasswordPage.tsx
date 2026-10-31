import { useState } from 'react';
import { Link } from 'react-router';
import { Eye, EyeOff, Lock, CircleCheck } from 'lucide-react';
import AuthCard from '../components/layout/AuthCard';
import Button from '../components/ui/Button';
import FormTitle from '../components/ui/FormTitle';
import TextField from '../components/ui/TextField';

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

export default function ResetPasswordPage() {
    const [showNew, setShowNew] = useState(false);
    const [showRepeat, setShowRepeat] = useState(false);

    return (
        <AuthCard>
            <form className="flex flex-col gap-[24px]" noValidate onSubmit={(e) => e.preventDefault()}>
                <FormTitle
                    align="start"
                    title="گذرواژه تازه"
                    subtitle="کد ارسال‌شده را وارد کنید و گذرواژه تازه بگذارید."
                />

                <TextField
                    label="کد تأیید ۶ رقمی"
                    icon={CircleCheck}
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="- - - - - -"
                autoComplete="one-time-code"
                />

                <TextField
                    label="گذرواژه تازه"
                    icon={Lock}
                    type={showNew ? 'text' : 'password'}
                    placeholder="****************"
                    autoComplete="new-password"
                    end={<EyeToggle shown={showNew} onToggle={() => setShowNew((v) => !v)} />}
                />

                <TextField
                    label="تکرار گذرواژه"
                    icon={Lock}
                    type={showRepeat ? 'text' : 'password'}
                    placeholder="گذرواژه را دوباره وارد کنید"
                    autoComplete="new-password"
                    end={<EyeToggle shown={showRepeat} onToggle={() => setShowRepeat((v) => !v)} />}
                />

                <Button type="submit">ذخیره گذرواژه</Button>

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