import { Link, useNavigate } from 'react-router';
import { Mail } from 'lucide-react';
import AuthCard from '../components/layout/AuthCard';
import Button from '../components/ui/Button';
import FormTitle from '../components/ui/FormTitle';
import TextField from '../components/ui/TextField';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  return (
    <AuthCard>
      <form
        className="flex flex-col gap-[24px]"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          navigate('/reset-password');
        }}
      >
        <FormTitle title="بازیابی گذرواژه" subtitle="ایمیل خود را وارد کنید." />

        <TextField label="ایمیل" icon={Mail} type="email" placeholder="example@mail.com" autoComplete="email" />

        <Button type="submit">ارسال کد بازیابی</Button>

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