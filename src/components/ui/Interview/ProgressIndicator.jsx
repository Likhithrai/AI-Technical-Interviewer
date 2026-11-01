import React from 'react';
import { motion } from 'framer-motion';

/**
 * ProgressIndicator - Top question progress bar
 */
export const ProgressIndicator = ({ current = 0, total = 20 }) => {
  const percentage = Math.min(100, Math.max(0, ((current + 1) / total) * 100));

  return (
    <div className="w-full h-1.5 bg-slate-800 relative overflow-hidden">
      <motion.div
        className="h-full bg-gradient-to-r from-primary via-secondary to-accent"
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
      />
    </div>
  );
};

export default ProgressIndicator;
