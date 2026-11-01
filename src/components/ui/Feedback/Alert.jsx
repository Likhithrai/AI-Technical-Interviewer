import React from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

/**
 * Alert - Static inline alert message banner
 */
export const Alert = ({ title, children, type = 'error', className = '' }) => {
  const styles = {
    error: { bg: 'bg-red-500/10 border-red-500/30 text-red-400', icon: <AlertCircle className="w-5 h-5 shrink-0" /> },
    success: { bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400', icon: <CheckCircle2 className="w-5 h-5 shrink-0" /> },
    warning: { bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400', icon: <AlertTriangle className="w-5 h-5 shrink-0" /> },
    info: { bg: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400', icon: <Info className="w-5 h-5 shrink-0" /> }
  };

  const current = styles[type] || styles.error;

  return (
    <div className={`p-4 rounded-xl border flex items-start gap-3 text-sm ${current.bg} ${className}`}>
      {current.icon}
      <div className="flex-1">
        {title && <h4 className="font-bold mb-1">{title}</h4>}
        <div className="leading-relaxed">{children}</div>
      </div>
    </div>
  );
};

export default Alert;
