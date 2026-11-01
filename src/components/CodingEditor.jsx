import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Play, Trash2, Loader2, Terminal, Sliders } from 'lucide-react';
import { LanguageSelector } from './ui/Interview/LanguageSelector';
import { Button } from './ui/Form/Button';
import { Skeleton } from './ui/Feedback/Skeleton';
import { apiFetch } from '../services/api';

const DEFAULT_SNIPPETS = {
  javascript: '// Write your JavaScript solution exactly here\nconsole.log("Hello from JavaScript!");\n',
  python: '# Write your Python solution exactly here\nprint("Hello from Python!")\n',
  java: '// Write your Java solution exactly here\nclass Main {\n  public static void main(String[] args) {\n    System.out.println("Hello from Java!");\n  }\n}',
  cpp: '// Write your C++ solution exactly here\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello from C++!";\n    return 0;\n}'
};

const CodingEditor = ({ code, onChange, defaultLanguage = 'javascript' }) => {
  const [language, setLanguage] = useState(defaultLanguage);
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [activeMobileTab, setActiveMobileTab] = useState('editor'); // 'editor' | 'input' | 'console'

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    onChange(DEFAULT_SNIPPETS[newLang] || '');
    setOutput('');
  };

  const handleClear = () => {
    onChange(DEFAULT_SNIPPETS[language] || '');
    setOutput('');
    setCustomInput('');
  };

  const runCode = async () => {
    setLoading(true);
    setOutput('');
    setActiveMobileTab('console');

    const token = localStorage.getItem('accessToken');

    try {
      const res = await apiFetch('/code/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify({
          code,
          language,
          input: customInput
        })
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || `Execution Failed (${res.status})`);
      }

      const execData = json.data || {};

      if (execData.status === 'timeout') {
        setOutput(`⏱️ Execution Timeout (${execData.executionTime}):\n${execData.error}`);
      } else if (execData.error) {
        setOutput(`❌ Error (${execData.executionTime}):\n${execData.error}`);
      } else {
        setOutput(`🚀 Output (${execData.executionTime}):\n${execData.output}`);
      }
    } catch (err) {
      setOutput(`Execution Exception: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#1e1e1e] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl z-10 w-full h-full">
      {/* Header Bar */}
      <div className="bg-[#2d2d2d] border-b border-[#333] px-4 py-2.5 flex items-center justify-between flex-wrap gap-2">
        <LanguageSelector language={language} onChange={handleLanguageChange} />
        
        {/* Mobile Tab Buttons (Visible on mobile/tablet) */}
        <div className="flex md:hidden items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveMobileTab('editor')}
            className={`px-2.5 py-1 rounded ${activeMobileTab === 'editor' ? 'bg-slate-700 text-white' : 'text-slate-400'}`}
          >
            Code
          </button>
          <button
            onClick={() => setActiveMobileTab('input')}
            className={`px-2.5 py-1 rounded ${activeMobileTab === 'input' ? 'bg-slate-700 text-white' : 'text-slate-400'}`}
          >
            Input
          </button>
          <button
            onClick={() => setActiveMobileTab('console')}
            className={`px-2.5 py-1 rounded ${activeMobileTab === 'console' ? 'bg-slate-700 text-white' : 'text-slate-400'}`}
          >
            Console
          </button>
        </div>

        <div className="flex items-center gap-2 ml-auto sm:ml-0">
          <button 
            onClick={handleClear}
            className="text-xs bg-transparent hover:bg-slate-700 text-slate-400 hover:text-red-400 px-2.5 py-1.5 rounded transition-colors flex items-center gap-1 font-semibold focus:outline-none"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
          <Button 
            size="sm"
            onClick={runCode}
            isLoading={loading}
            icon={Play}
            className="!bg-slate-700 hover:!bg-slate-600 text-xs py-1 px-3"
          >
            Run Code
          </Button>
        </div>
      </div>

      {/* Editor Main Content Area */}
      <div className="flex-1 flex flex-col md:flex-row min-h-[300px] relative w-full h-full overflow-hidden">
        
        {/* Code Editor Panel */}
        <div className={`flex-1 relative w-full h-full ${activeMobileTab !== 'editor' ? 'hidden md:block' : 'block'}`}>
          <Editor
            height="100%"
            language={language}
            theme="vs-dark"
            value={code}
            onChange={(val) => onChange(val || '')}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              padding: { top: 16 },
              scrollBeyondLastLine: false,
              wordWrap: 'on'
            }}
          />
        </div>

        {/* Custom Input Panel (Mobile overlay mode when selected) */}
        <div className={`w-full md:hidden p-4 bg-[#1a1a1a] ${activeMobileTab !== 'input' ? 'hidden' : 'block'}`}>
          <label className="block text-xs font-mono text-slate-400 font-bold uppercase mb-2">Custom Test Input</label>
          <textarea
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Provide any custom arguments/inputs here..."
            className="w-full h-48 bg-slate-900 text-slate-200 font-mono text-xs p-3 rounded-xl border border-slate-800 focus:outline-none resize-none"
          />
        </div>

        {/* Console Panel (Mobile overlay mode when selected) */}
        <div className={`w-full md:hidden p-4 bg-[#1a1a1a] ${activeMobileTab !== 'console' ? 'hidden' : 'block'}`}>
          <label className="block text-xs font-mono text-slate-400 font-bold uppercase mb-2">Execution Console</label>
          <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 min-h-[180px] overflow-y-auto">
            {loading ? (
              <div className="space-y-2">
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="text" width="80%" />
              </div>
            ) : (
              <pre className={`text-xs font-mono whitespace-pre-wrap ${output.includes('Error') || output.includes('Timeout') ? 'text-red-400' : 'text-emerald-400'}`}>
                {output || 'No output generated. Press "Run Code" to compile.'}
              </pre>
            )}
          </div>
        </div>

      </div>

      {/* Desktop Dynamic Test Cases & Console Output Panel */}
      <div className="hidden md:flex border-t border-[#333] h-52 bg-[#1a1a1a]">
        {/* Custom Test Inputs */}
        <div className="w-1/3 border-r border-[#333] flex flex-col">
          <div className="px-3 py-1.5 bg-[#252525] border-b border-[#333] text-[10px] font-mono text-slate-400 font-bold tracking-widest uppercase flex justify-between items-center">
            <span>Custom Test Input</span>
            <Sliders className="w-3 h-3 text-slate-500" />
          </div>
          <textarea
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Provide custom arguments/inputs..."
            className="flex-1 w-full bg-transparent text-slate-300 font-mono text-xs p-3 focus:outline-none resize-none placeholder-slate-700"
          />
        </div>

        {/* Console Output */}
        <div className="w-2/3 flex flex-col">
          <div className="px-3 py-1.5 bg-[#252525] border-b border-[#333] text-[10px] font-mono text-slate-400 font-bold tracking-widest uppercase flex justify-between items-center">
            <span>Execution Console</span>
            <Terminal className="w-3 h-3 text-slate-500" />
          </div>
          <div className="flex-1 p-3 overflow-y-auto">
            {loading ? (
              <div className="flex items-center gap-2 text-slate-500 font-mono text-xs animate-pulse pt-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" /> Awaiting backend execution...
              </div>
            ) : (
              <pre className={`text-sm font-mono whitespace-pre-wrap ${output.includes('Error') || output.includes('Timeout') ? 'text-red-400' : 'text-emerald-400'} leading-relaxed`}>
                {output || <span className="text-slate-600">No output generated. Press "Run Code" to compile.</span>}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodingEditor;
