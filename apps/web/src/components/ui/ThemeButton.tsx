import { Sun } from 'lucide-react';

export default function ThemeButton() {
  return (
    <button
      type="button"
      aria-label="تغییر تم"
      className="flex size-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-outline bg-surface-low text-primary"
    >
      <Sun size={20} strokeWidth={1.75} />
    </button>
  );
}
