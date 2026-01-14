
import React, { useState, useEffect, useRef } from 'react';
import { audioService } from '../../services/audioService';

interface TimerProps {
  initialSeconds: number;
  onComplete: () => void;
  label: string;
  color?: 'indigo' | 'amber' | 'emerald' | 'purple';
  redAt?: number; // De drempelwaarde wanneer de timer rood moet worden
}

const Timer: React.FC<TimerProps> = ({ initialSeconds, onComplete, label, color = "indigo", redAt = 10 }) => {
  const [seconds, setSeconds] = useState(initialSeconds);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const colorMap = {
    indigo: 'text-indigo-500',
    amber: 'text-amber-500',
    emerald: 'text-emerald-500',
    purple: 'text-purple-500',
    red: 'text-red-500'
  };

  useEffect(() => {
    if (seconds <= 0) {
      audioService.playPhaseComplete();
      onCompleteRef.current();
      return;
    }

    const timer = setInterval(() => {
      setSeconds((prev) => {
        const next = prev - 1;
        // Speel tik-geluid in de laatste 3 seconden
        if (next >= 0 && next <= 3) {
          audioService.playTick();
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds]);

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const progress = seconds / initialSeconds;
  const offset = circumference - progress * circumference;

  // Kleur wordt rood op basis van de meegegeven drempelwaarde
  const isRed = seconds <= redAt;
  const activeColor = isRed ? 'red' : color;

  return (
    <div className="flex flex-col items-center justify-center space-y-4 py-4 animate-in fade-in zoom-in-90 duration-300">
      <div className="relative flex items-center justify-center">
        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke="currentColor"
            strokeWidth="6"
            fill="transparent"
            className="text-slate-100"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke="currentColor"
            strokeWidth="6"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`${colorMap[activeColor]} transition-all duration-1000 ease-linear`}
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className={`text-4xl font-black tabular-nums leading-none transition-colors duration-300 ${isRed ? 'text-red-600' : 'text-slate-800'}`}>
            {seconds}
          </span>
          <span className={`text-[10px] font-bold uppercase mt-1 ${isRed ? 'text-red-400' : 'text-slate-400'}`}>sec</span>
        </div>
      </div>
      <div className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 text-center px-6 max-w-[200px] leading-relaxed">
        {label}
      </div>
    </div>
  );
};

export default Timer;
