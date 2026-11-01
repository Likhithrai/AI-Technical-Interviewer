import React from 'react';
import { Card } from '../Layout/Card';

/**
 * ChartCard - Container card wrapper for charts and visual analytics
 */
export const ChartCard = ({ title, subtitle, children, action, className = '' }) => {
  return (
    <Card className={`flex flex-col ${className}`}>
      <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-4">
        <div>
          <h3 className="text-base font-bold text-white">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div className="flex-1 w-full min-h-[200px] flex items-center justify-center">{children}</div>
    </Card>
  );
};

export default ChartCard;
