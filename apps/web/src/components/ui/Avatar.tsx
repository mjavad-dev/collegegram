import { UserRound } from 'lucide-react';
import { safeImageSrc } from '../../lib/posts';

type Props = {
  src: string | null;
  name: string;
  size?: number;
};

export default function Avatar({ src, name, size = 88 }: Props) {
  const safe = safeImageSrc(src);

  if (safe) {
    return (
      <img
        src={safe}
        alt={`تصویر ${name}`}
        style={{ width: size, height: size }}
        className="shrink-0 rounded-full object-cover"
      />
    );
  }

  return (
    <span
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-full bg-subtle text-muted"
    >
      <UserRound size={Math.round(size * 0.45)} strokeWidth={1.5} />
    </span>
  );
}
