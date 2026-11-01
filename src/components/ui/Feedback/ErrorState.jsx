import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '../Form/Button';

/**
 * ErrorState - Error placeholder block with retry button
 */
export const ErrorState = ({ title = 'Something went wrong', description = 'An unexpected error occurred. Please try again.', onRetry }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center rounded-2xl border border-red-500/20 bg-red-500/5">
      <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mb-4">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-bold text-white mb-1.5">{title}</h3>
      <p className="text-sm text-slate-400 max-w-sm mb-5 leading-relaxed">{description}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="danger" size="sm" icon={RefreshCw}>
          Try Again
        </Button>
      )}
    </div>
  );
};

export default ErrorState;
