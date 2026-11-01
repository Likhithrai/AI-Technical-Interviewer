import React from 'react';

/**
 * TextArea - Reusable multi-line input field
 */
export const TextArea = ({
  label,
  error,
  helperText,
  value,
  onChange,
  placeholder,
  rows = 4,
  maxLength,
  className = '',
  id,
  required = false,
  ...props
}) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <div className="flex justify-between items-center mb-1.5">
          <label htmlFor={inputId} className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
            {label} {required && <span className="text-red-400">*</span>}
          </label>
          {maxLength && (
            <span className="text-xs text-slate-500 font-mono">
              {(value || '').length}/{maxLength}
            </span>
          )}
        </div>
      )}
      <textarea
        id={inputId}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        className={`block w-full text-sm rounded-xl border bg-slate-900/60 text-slate-100 placeholder-slate-500 p-3.5 leading-relaxed transition-all duration-200 focus:outline-none focus:ring-2 focus:border-transparent resize-y ${
          error ? 'border-red-500/70 focus:ring-red-500' : 'border-slate-800 focus:ring-primary focus:border-primary/50 hover:border-slate-700'
        }`}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-red-400 font-medium">⚠️ {error}</p>}
      {helperText && !error && <p className="mt-1.5 text-xs text-slate-500">{helperText}</p>}
    </div>
  );
};

export default TextArea;
