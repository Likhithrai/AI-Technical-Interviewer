import React from 'react';

/**
 * Radio - Accessible radio option item
 */
export const Radio = ({ label, value, name, checked, onChange, disabled = false, className = '' }) => {
  return (
    <label className={`inline-flex items-center gap-2.5 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <div className="relative">
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="sr-only peer"
        />
        <div className="w-5 h-5 rounded-full border border-slate-700 bg-slate-900 peer-checked:border-primary peer-checked:bg-primary/20 flex items-center justify-center transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
          {checked && <div className="w-2 h-2 rounded-full bg-primary" />}
        </div>
      </div>
      {label && <span className="text-sm font-medium text-slate-300">{label}</span>}
    </label>
  );
};

export default Radio;
