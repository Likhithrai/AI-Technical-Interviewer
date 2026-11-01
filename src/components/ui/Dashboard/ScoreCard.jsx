import React from 'react';
import { motion } from 'framer-motion';
import { Award } from 'lucide-react';

/**
 * ScoreCard - Circular score gauge indicator card
 */
export const ScoreCard = ({ score = 0, title = 'Overall Score', max = 100 }) => {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - score / max);

  return (
    <div className="flex flex-col items-center justify-center p-6 text-center">
      <div className="relative w-48 h-48 flex items-center justify-center mb-4">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="96"
            cy="96"
            r={radius}
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            className="text-slate-800"
          />
          <motion.circle
            cx="96"
            cy="96"
            r={radius}
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="text-primary"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-black text-white">{score}</span>
          <span className="text-xs text-slate-400 font-semibold uppercase">/ {max}</span>
        </div>
        <div className="absolute -bottom-2 -right-2 bg-slate-800 p-2.5 rounded-full border border-slate-700 shadow-lg text-amber-400">
          <Award className="w-6 h-6" />
        </div>
      </div>
      <h3 className="text-lg font-bold text-white">{title}</h3>
    </div>
  );
};

export default ScoreCard;
