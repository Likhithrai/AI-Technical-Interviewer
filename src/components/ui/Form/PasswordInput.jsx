import React, { useState } from 'react';
import { Input } from './Input';
import { Lock, Eye, EyeOff } from 'lucide-react';

/**
 * PasswordInput - Password field with eye visibility toggle
 */
export const PasswordInput = ({ label = 'Password', placeholder = '••••••••', ...props }) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <Input
        label={label}
        type={showPassword ? 'text' : 'password'}
        icon={Lock}
        placeholder={placeholder}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShowPassword(prev => !prev)}
        className="absolute right-3.5 top-[34px] text-slate-500 hover:text-slate-300 transition-colors focus:outline-none"
        aria-label={showPassword ? 'Hide password' : 'Show password'}
      >
        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
};

export default PasswordInput;
