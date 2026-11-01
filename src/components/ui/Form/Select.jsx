import React from 'react';

/**
 * Select - Custom styled dropdown selector
 */
export const Select = ({ label, options = [], value, onChange, className = '', id, icon: Icon, ...props }) => {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <select
          id={selectId}
          value={value}
          onChange={onChange}
          className={`block w-full text-sm rounded-xl border border-slate-800 bg-slate-900/60 text-slate-100 py-2.5 ${
            Icon ? 'pl-9' : 'pl-3.5'
          } pr-8 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all cursor-pointer`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-slate-900 text-slate-100">
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default Select;
