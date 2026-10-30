export const errorMessages: Record<string, string> = {
  INVALID_CREDENTIALS: 'نام کاربری/ایمیل یا گذرواژه درست نیست.',
  EMAIL_NOT_VERIFIED: 'ایمیل شما هنوز تأیید نشده است.',
  EMAIL_TAKEN: 'این ایمیل قبلاً ثبت شده است.',
  USERNAME_TAKEN: 'این نام کاربری قبلاً گرفته شده است.',
  VALIDATION_ERROR: 'لطفاً خطاهای فرم را برطرف کنید.',
  OTP_INVALID: 'کد اشتباه است.',
  OTP_EXPIRED: 'کد منقضی شده؛ کد جدید بگیرید.',
  OTP_TOO_MANY_ATTEMPTS: 'تلاش‌های زیادی انجام شد؛ کد جدید بگیرید.',
  OTP_RESEND_TOO_SOON: 'کمی صبر کنید و دوباره تلاش کنید.',
  TOO_MANY_REQUESTS: 'درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.',
  TOO_MANY_LOGIN_ATTEMPTS: 'تلاش‌های ورود زیاد بود؛ کمی بعد دوباره تلاش کنید.',
  UNAUTHENTICATED: 'ابتدا وارد شوید.',
  USER_NOT_FOUND: 'حساب کاربری پیدا نشد.',
  NETWORK_ERROR: 'ارتباط با سرور برقرار نشد.',
};

export function messageFor(error: unknown): string {
  const code = (error as { code?: string } | null)?.code;
  return (code && errorMessages[code]) || 'مشکلی پیش آمد؛ دوباره تلاش کنید.';
}
