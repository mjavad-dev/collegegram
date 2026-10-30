import { Eye, Lock, User } from 'lucide-react';
import { Link } from 'react-router';
import AuthLayout from '../components/layout/AuthLayout';
import Button from '../components/ui/Button';
import FormTitle from '../components/ui/FormTitle';
import TextField from '../components/ui/TextField';

export default function LoginPage() {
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
      <form className="flex flex-col" noValidate onSubmit={(e) => e.preventDefault()}>
        <FormTitle title="خوش آمدید!" subtitle="برای ادامه وارد حساب خود شوید." className="pb-[26px]" />

        <TextField
          label="نام کاربری یا ایمیل"
          icon={User}
          placeholder="مثلاً maryam.rz"
          autoComplete="username"
          className="pb-[32px]"
        />

        <TextField
          label="گذرواژه"
          icon={Lock}
          type="password"
          placeholder="گذرواژه خود را وارد کنید"
          autoComplete="current-password"
          className="pb-[40px]"
          labelEnd={
            <Link to="/forgot-password" className="text-[12px] leading-[18px] font-semibold text-primary">
              گذرواژه را فراموش کرده‌اید؟
            </Link>
          }
          end={<Eye size={18} strokeWidth={1.75} className="shrink-0 text-muted" />}
        />

        <Button type="submit">ورود</Button>

        <div className="flex items-center gap-[12px] py-[16px]">
          <span className="h-px flex-1 bg-outline-variant" />
          <span className="text-[12px] leading-[20px] text-muted">یا</span>
          <span className="h-px flex-1 bg-outline-variant" />
        </div>

        <Button variant="outline">ورود با کد تایید</Button>
      </form>
    </AuthLayout>
  );
}
