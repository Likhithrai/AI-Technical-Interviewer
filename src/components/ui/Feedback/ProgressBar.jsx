import React from 'react';
import { motion } from 'framer-motion';

/**
 * ProgressBar - Animated progress indicator bar
 */
export const ProgressBar = ({ progress = 0, showLabel = false, height = 'h-2', className = '' }) => {
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center text-xs font-semibold text-slate-400 mb-1.5 font-mono">
          <span>Progress</span>
          <span>{Math.round(clamped)}%</span>
        </div>
      )}
      <div className={`w-full ${height} bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/50`}>
        <motion.div
          className="h-full bg-gradient-to-r from-primary via-secondary to-accent rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
