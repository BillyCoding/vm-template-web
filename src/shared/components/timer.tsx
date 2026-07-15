import { differenceInSeconds } from 'date-fns';
import { useEffect, useState } from 'react';

interface TimerProps {
  startDate: Date;
  className?: string;
}

export function Timer({ startDate, className }: TimerProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(() =>
    differenceInSeconds(new Date(), startDate)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds(differenceInSeconds(new Date(), startDate));
    }, 1000);

    return () => clearInterval(interval);
  }, [startDate]);

  const minutes = Math.floor(elapsedSeconds / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (elapsedSeconds % 60).toString().padStart(2, '0');

  return (
    <span className={className}>
      {minutes}:{seconds}
    </span>
  );
}
