import { useEffect, useRef, useState } from 'react';

const toPersianDigits = (text: string) => text.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

type CountdownProps = {
  initialSeconds?: number;
  onComplete?: () => void;
};

export default function Countdown({ initialSeconds = 60, onComplete }: CountdownProps) {
  const [remaining, setRemaining] = useState(initialSeconds);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    if (remaining <= 0) {
      onCompleteRef.current?.();
      return;
    }
    const timer = setTimeout(() => setRemaining((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
  const seconds = String(remaining % 60).padStart(2, '0');

  return (
    <span dir="ltr" className="tabular-nums">
      {toPersianDigits(`${minutes}:${seconds}`)}
    </span>
  );
}
