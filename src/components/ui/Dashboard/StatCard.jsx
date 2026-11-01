import React from 'react';
import { Card } from '../Layout/Card';

/**
 * StatCard - Metric card displaying value, label, and icon
 */
export const StatCard = ({ title, value, change, icon: Icon, trend = 'up' }) => {
  return (
    <Card hoverable className="flex items-center justify-between">
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-extrabold text-white mt-1">{value}</h3>
        {change && (
          <span className={`inline-block text-xs font-semibold mt-1 ${trend === 'up' ? 'text-emerald-400' : 'text-red-400'}`}>
            {change}
          </span>
        )}
      </div>
      {Icon && (
        <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
          <Icon className="w-6 h-6" />
        </div>
      )}
    </Card>
  );
};

export default StatCard;
