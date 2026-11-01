import React from 'react';
import { Clock } from 'lucide-react';

/**
 * Timer - Timer indicator badge with warning highlights
 */
export const Timer = ({ seconds = 0, isWarning = false }) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-colors ${
        isWarning
          ? 'bg-red-500/10 border-red-500/40 text-red-400 animate-pulse'
          : 'bg-slate-900/60 border-slate-800 text-slate-300'
      }`}
    >
      <Clock className="w-4 h-4 text-primary" />
      <span>{formatted}</span>
    </div>
  );
};

export default Timer;
