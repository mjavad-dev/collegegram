import type { ReactNode } from 'react';
import Brand from '../ui/Brand';
import ThemeButton from '../ui/ThemeButton';
import collage from '../../assets/collage.webp';

type AuthLayoutProps = {
  tabs?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
};

export default function AuthLayout({ tabs, footer, children }: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-page p-4">
      <div className="flex w-full max-w-[1162px] gap-[16px] rounded-shell border border-outline-variant bg-surface p-[16px] lg:h-[730px]">
        <section className="flex min-w-0 flex-1 flex-col justify-between px-[16px] py-[24px] sm:px-[40px]">
          <header className="flex items-center justify-between gap-[12px]">
            <Brand />
            <div className="flex items-center gap-[10px]">
              {tabs}
              <ThemeButton />
            </div>
          </header>
          <div className="flex flex-1 flex-col items-center justify-center py-[32px]">
            <div className="w-full max-w-[390px]">{children}</div>
          </div>
          {footer && <footer className="flex items-center justify-center gap-[8px] text-sub">{footer}</footer>}
        </section>

        <aside className="hidden w-[480px] shrink-0 flex-col items-center justify-between overflow-hidden rounded-showcase bg-show pt-[48px] lg:flex xl:w-[542px]">
          <h2 className="px-[24px] text-center text-showcase font-extrabold text-show-text">
            لحظه‌های روزمره‌ی <span className="text-show-accent">دوستان نزدیکتان</span>
            <br />
            را ببینید.
          </h2>
          <img src={collage} alt="" className="-mb-[20px] w-full max-w-[520px]" />
        </aside>
      </div>
    </main>
  );
}
