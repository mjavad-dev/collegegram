import { useState, type ReactNode } from 'react';
import { Grid2X2, Bookmark, Tag } from 'lucide-react';

const tabs = [
  { id: 'posts', label: 'پست‌ها', Icon: Grid2X2 },
  { id: 'saved', label: 'ذخیره‌شده', Icon: Bookmark },
  { id: 'tagged', label: 'تگ‌شده', Icon: Tag },
] as const;

type TabId = (typeof tabs)[number]['id'];

export default function ProfileTabs({ postsPanel }: { postsPanel?: ReactNode }) {
  const [activeTab, setActiveTab] = useState<TabId>('posts');

  return (
    <>

      <div
        dir="rtl"
        className="flex h-[49px] w-full border-t border-[#EBE9E4]"
        role="tablist"
        aria-label="بخش‌های پروفایل"
      >
        {tabs.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;

          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(id)}
              className={`flex h-[48px] flex-1 items-center justify-center gap-2 border-t-2 transition-colors ${
                isActive
                  ? 'border-[#1C1917] text-[#1C1917] font-semibold'
                  : 'border-transparent text-[#78716C] font-normal'
              }`}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span className="text-[13px] leading-[22px]">{label}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" hidden={activeTab !== 'posts'} className="pt-[16px] sm:pt-[20px]">
        {postsPanel}
      </div>
      {activeTab !== 'posts' && (
        <p className="py-[48px] text-center text-sub text-muted">این بخش بعدا اضافه می‌شه!</p>
      )}
    </>
  );
}
