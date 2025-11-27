import { useState, useEffect } from 'react';
import { getTimeRemaining } from '../../src/utils/format';

interface CountdownTimerProps {
  endTime: bigint;
}

export const CountdownTimer = ({ endTime }: CountdownTimerProps) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const updateTime = () => {
      const remaining = getTimeRemaining(endTime);
      setTimeLeft(remaining);
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  return (
    <div className="flex gap-2 text-center">
      {['hours', 'minutes', 'seconds'].map((unit) => {
        const value = unit === 'hours' ? timeLeft.hours : unit === 'minutes' ? timeLeft.minutes : timeLeft.seconds;
        const label = unit === 'hours' ? 'h' : unit === 'minutes' ? 'm' : 's';
        return (
          <div key={unit} className="flex flex-col items-center">
            <div className="bg-slate-900 text-white w-10 h-10 rounded-lg flex items-center justify-center font-mono font-bold text-lg shadow-lg">
              {String(value).padStart(2, '0')}
            </div>
            <span className="text-[10px] text-slate-400 font-medium uppercase mt-1">{label}</span>
          </div>
        );
      })}
    </div>
  );
};

