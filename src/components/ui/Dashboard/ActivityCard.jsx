import React from 'react';
import { Card } from '../Layout/Card';
import { CheckCircle, Clock } from 'lucide-react';

/**
 * ActivityCard - Renders a past interview attempt item card
 */
export const ActivityCard = ({ role, date, score, duration, status, isFallback, onClick }) => {
  return (
    <Card hoverable onClick={onClick} className="flex flex-col justify-between">
      <div className="flex justify-between items-start mb-3">
        <div className="flex bg-slate-800/80 border border-slate-700/50 px-2.5 py-1 rounded-lg gap-1.5 text-primary items-center">
          {status === 'completed' ? <CheckCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
          <span className="text-xs font-bold font-mono">
            {status !== 'completed' ? 'In progress' : isFallback ? 'Estimate' : `Score: ${score}/100`}
          </span>
        </div>
        <span className="text-xs text-slate-500 font-medium">{date}</span>
      </div>

      <h3 className="text-base font-bold text-white mb-2">{role}</h3>

      <div className="flex items-center text-xs text-slate-400 gap-1.5">
        <Clock className="w-3.5 h-3.5 text-slate-500" />
        <span>{duration}</span>
      </div>
    </Card>
  );
};

export default ActivityCard;
