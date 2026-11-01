import React from 'react';
import { Check } from 'lucide-react';

/**
 * Checkbox - Custom styled accessible checkbox
 */
export const Checkbox = ({ label, checked, onChange, disabled = false, className = '', id }) => {
  const checkboxId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <label htmlFor={checkboxId} className={`inline-flex items-center gap-2.5 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <div className="relative">
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="sr-only peer"
        />
        <div className="w-5 h-5 rounded-md border border-slate-700 bg-slate-900 peer-checked:bg-primary peer-checked:border-primary transition-all flex items-center justify-center peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
          {checked && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
        </div>
      </div>
      {label && <span className="text-sm font-medium text-slate-300">{label}</span>}
    </label>
  );
};

export default Checkbox;
