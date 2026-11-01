import React from 'react';
import { motion } from 'framer-motion';

/**
 * Loader - Full screen or section backdrop loading component
 */
export const Loader = ({ text = 'Loading...', fullScreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        className="w-12 h-12 border-4 border-slate-800 border-t-primary rounded-full mb-4 shadow-lg shadow-primary/20"
      />
      <p className="text-sm font-semibold text-slate-300 animate-pulse">{text}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-darker flex items-center justify-center relative overflow-hidden">
        <div className="absolute w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        {content}
      </div>
    );
  }

  return content;
};

export default Loader;
