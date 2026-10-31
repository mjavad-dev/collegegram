
import { useEffect, useState } from 'react';

type CountdownProps = {
  initialSeconds?: number;
  resetKey?: number;
  onComplete?: () => void;
};

export default function Countdown({
  initialSeconds = 60,
  resetKey = 0,
  onComplete,
}: CountdownProps) {
  const [remainingSeconds, setRemainingSeconds] =
    useState(initialSeconds);

  useEffect(() => {
    setRemainingSeconds(initialSeconds);
  }, [initialSeconds, resetKey]);

  useEffect(() => {
    if (remainingSeconds <= 0) {
      onComplete?.();
      return;
    }

    const timerId = setInterval(() => {
      setRemainingSeconds((previous) => previous - 1);
    }, 1000);

    return () => {
      clearInterval(timerId);
    };
  }, [remainingSeconds, onComplete]);

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <span dir="ltr" className="tabular-nums">
      {formattedTime}
    </span>
  );
}
