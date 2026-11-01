import React from 'react';

/**
 * Footer - Standardized bottom footer component
 */
export const Footer = ({ className = '' }) => {
  return (
    <footer className={`border-t border-slate-800/80 bg-slate-950/40 py-6 px-4 sm:px-8 mt-auto ${className}`}>
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div>© {new Date().getFullYear()} AI Interviewer. All rights reserved.</div>
        <div className="flex items-center gap-6">
          <span className="hover:text-slate-400 cursor-pointer transition-colors">Privacy Policy</span>
          <span className="hover:text-slate-400 cursor-pointer transition-colors">Terms of Service</span>
          <span className="hover:text-slate-400 cursor-pointer transition-colors">Support</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
