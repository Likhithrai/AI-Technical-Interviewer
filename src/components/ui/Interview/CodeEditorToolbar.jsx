import React from 'react';
import { LanguageSelector } from './LanguageSelector';
import { Trash2, Play, Loader2 } from 'lucide-react';
import { Button } from '../Form/Button';

/**
 * CodeEditorToolbar - Monaco editor header bar with language selector and run actions
 */
export const CodeEditorToolbar = ({ language, onLanguageChange, onClear, onRun, isLoading }) => {
  return (
    <div className="bg-[#2d2d2d] border-b border-[#333] px-4 py-2 flex items-center justify-between">
      <LanguageSelector language={language} onChange={onLanguageChange} />

      <div className="flex items-center gap-2">
        <button
          onClick={onClear}
          className="text-xs bg-transparent hover:bg-slate-700 text-slate-400 hover:text-red-400 px-3 py-1.5 rounded transition-colors flex items-center gap-1 font-semibold focus:outline-none"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear
        </button>
        <Button
          size="sm"
          onClick={onRun}
          isLoading={isLoading}
          icon={Play}
          variant="secondary"
          className="!bg-slate-700 hover:!bg-slate-600 text-xs py-1 px-3"
        >
          Run Code
        </Button>
      </div>
    </div>
  );
};

export default CodeEditorToolbar;
