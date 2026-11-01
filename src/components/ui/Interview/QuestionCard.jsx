import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code, MessageSquare, Mic } from 'lucide-react';

/**
 * QuestionCard - Render prompt text with category badge and difficulty indicator
 */
export const QuestionCard = ({ question, index, total }) => {
  if (!question) return null;

  const isCode = question.type === 'code';
  const isVoice = question.type === 'voice';

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={question.id || index}
        initial={{ opacity: 0, x: -15 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 15 }}
        transition={{ duration: 0.3 }}
        className="space-y-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-700">
            {isCode ? <Code className="w-3.5 h-3.5 text-cyan-400" /> : isVoice ? <Mic className="w-3.5 h-3.5 text-secondary" /> : <MessageSquare className="w-3.5 h-3.5 text-primary" />}
            {isCode ? 'Coding Challenge' : isVoice ? 'Voice / Scenario' : 'Behavioral & Experience'}
          </span>
          <span className="text-xs font-mono text-slate-500">
            Question {index + 1} of {total}
          </span>
        </div>

        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white leading-relaxed whitespace-pre-wrap">
          {question.prompt}
        </h2>
      </motion.div>
    </AnimatePresence>
  );
};

export default QuestionCard;
