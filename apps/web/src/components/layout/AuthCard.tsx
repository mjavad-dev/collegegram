import type { ReactNode } from 'react';
import Brand from '../ui/Brand';
import ThemeButton from '../ui/ThemeButton';

export default function AuthCard({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-page p-4">
      <div className="w-full max-w-[520px] rounded-shell border border-outline-variant bg-surface p-[16px]">
        <div className="flex flex-col gap-[24px] px-[24px] py-[24px] sm:px-[40px]">
          <header className="flex items-center justify-between">
            <Brand />
            <ThemeButton />
          </header>
          {children}
        </div>
      </div>
    </main>
  );
}
