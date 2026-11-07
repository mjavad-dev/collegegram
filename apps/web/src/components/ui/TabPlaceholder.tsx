import { Bookmark, Tag, type LucideIcon } from 'lucide-react';

export type PlaceholderTab = 'saved' | 'tagged';

const content: Record<PlaceholderTab, { icon: LucideIcon; title: string; text: string }> = {
  saved: {
    icon: Bookmark,
    title: 'هنوز چیزی ذخیره نکرده‌ای',
    text: 'پست‌هایی که ذخیره کنی فقط برای خودت این‌جا دیده می‌شوند.',
  },
  tagged: {
    icon: Tag,
    title: 'هنوز در پستی تگ نشده‌ای',
    text: 'وقتی دوستانت تو را در پستی تگ کنند، این‌جا می‌بینی‌اش.',
  },
};

export default function TabPlaceholder({ tab }: { tab: PlaceholderTab }) {
  const { icon: Icon, title, text } = content[tab];

  return (
    <div className="flex flex-col items-center gap-[12px] px-[16px] py-[64px] text-center">
      <span className="flex size-[48px] items-center justify-center rounded-full bg-subtle text-muted">
        <Icon size={22} strokeWidth={1.75} />
      </span>
      <h2 className="text-input font-bold text-ink">{title}</h2>
      <p className="text-sub text-muted">{text}</p>
    </div>
  );
}
