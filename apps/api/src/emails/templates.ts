interface EmailTemplate {
  subject: string;
  text: string;
  html: string;
}
export const passwordResetTemplate = (otpCode: string): EmailTemplate => {
  return {
    subject: "بازیابی رمز عبور کالج‌گرام",
    text: `سلام،

برای بازیابی رمز عبور حساب شما درخواستی ثبت شده است.

کد تأیید شما: ${otpCode}

اگر شما این درخواست را ثبت نکرده‌اید، می‌توانید این ایمیل را نادیده بگیرید.`,
    html: `
<div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #222; line-height: 1.8;">
  <p>سلام،</p>
  <p>برای بازیابی رمز عبور حساب شما درخواستی ثبت شده است. برای ادامه، کد تأیید زیر را وارد کنید:</p>

  <p style="text-align: center; margin: 24px 0;">
    <strong style="display: inline-block; font-size: 28px; letter-spacing: 6px; padding: 12px 24px; background: #f3f4f6; border-radius: 8px; direction: ltr;">${otpCode}</strong>
  </p>

  <p style="color: #666; font-size: 13px;">اگر شما این درخواست را ثبت نکرده‌اید، می‌توانید این ایمیل را نادیده بگیرید؛ رمز عبور شما تغییری نخواهد کرد.</p>
</div>`,
  };
};

export const loginOtpTemplate = (otpCode: string, minutes: number): EmailTemplate => {
  return {
    subject: "کد ورود به کالج‌گرام",
    text: `سلام،

کد ورود شما: ${otpCode}

این کد تا ${minutes} دقیقه معتبر است.`,
    html: `
<div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #222; line-height: 1.8;">
  <p>سلام،</p>
  <p>برای ورود به کالج‌گرام، کد زیر را وارد کنید:</p>

  <p style="text-align: center; margin: 24px 0;">
    <strong style="display: inline-block; font-size: 28px; letter-spacing: 6px; padding: 12px 24px; background: #f3f4f6; border-radius: 8px; direction: ltr;">${otpCode}</strong>
  </p>

  <p style="color: #666; font-size: 13px;">این کد تا ${minutes} دقیقه معتبر است.</p>
</div>`,
  };
};

export const verifyEmailTemplate = (
  otpCode: string,
): EmailTemplate => {
  return {
    subject: "تأیید ایمیل در کالج‌گرام",
    text: `سلام،

برای تأیید آدرس ایمیل شما در کالج‌گرام درخواستی ثبت شده است.

کد تأیید شما: ${otpCode}

اگر شما این درخواست را ثبت نکرده‌اید، می‌توانید این ایمیل را نادیده بگیرید.`,
    html: `
<div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #222; line-height: 1.8;">
  <p>سلام،</p>
  <p>برای تأیید آدرس ایمیل خود در کالج‌گرام، کد زیر را وارد کنید:</p>

  <p style="text-align: center; margin: 24px 0;">
    <strong style="display: inline-block; font-size: 28px; letter-spacing: 6px; padding: 12px 24px; background: #f3f4f6; border-radius: 8px; direction: ltr;">${otpCode}</strong>
  </p>

  <p style="color: #666; font-size: 13px;">اگر شما این درخواست را ثبت نکرده‌اید، می‌توانید این ایمیل را نادیده بگیرید.</p>
</div>`,
  };
};
