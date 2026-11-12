import { Ban, Lock } from 'lucide-react';

type Props = {
  kind: 'private' | 'blocked';
};

const content = {
  private: {
    title: 'این حساب خصوصی است',
    text: 'برای دیدن پست‌ها باید دنبالش کنی و درخواستت پذیرفته شود.',
  },
  blocked: {
    title: 'این حساب مسدود است',
    text: 'تا وقتی مسدود است، پست‌هایش را نمی‌بینی.',
  },
};

export default function LockedState({ kind }: Props) {
  const Icon = kind === 'private' ? Lock : Ban;
  const { title, text } = content[kind];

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
