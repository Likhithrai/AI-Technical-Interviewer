import React from 'react';
import { Code2 } from 'lucide-react';

/**
 * LanguageSelector - Code language picker dropdown
 */
export const LanguageSelector = ({ language, onChange }) => {
  return (
    <div className="flex items-center gap-2">
      <Code2 className="w-4 h-4 text-slate-400" />
      <select
        value={language}
        onChange={(e) => onChange(e.target.value)}
        className="bg-[#1e1e1e] text-slate-200 text-xs font-mono px-2.5 py-1 rounded border border-slate-700 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer hover:border-slate-600 transition-colors"
        aria-label="Select programming language"
      >
        <option value="javascript">JavaScript</option>
        <option value="python">Python</option>
        <option value="java">Java</option>
      </select>
    </div>
  );
};

export default LanguageSelector;
