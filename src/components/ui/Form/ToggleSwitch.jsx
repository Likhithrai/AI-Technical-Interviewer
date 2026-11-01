import React from 'react';
import { motion } from 'framer-motion';

/**
 * ToggleSwitch - Animated boolean toggle switch
 */
export const ToggleSwitch = ({ label, enabled, onChange, disabled = false, className = '' }) => {
  return (
    <label className={`inline-flex items-center gap-3 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <div
        onClick={() => !disabled && onChange(!enabled)}
        className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 ${
          enabled ? 'bg-primary' : 'bg-slate-800 border border-slate-700'
        }`}
      >
        <motion.div
          animate={{ x: enabled ? 20 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="w-4 h-4 rounded-full bg-white shadow-md"
        />
      </div>
      {label && <span className="text-sm font-medium text-slate-300">{label}</span>}
    </label>
  );
};

export default ToggleSwitch;
