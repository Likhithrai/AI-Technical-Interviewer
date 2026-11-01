import React from 'react';

/**
 * Section - Structured content section wrapper
 */
export const Section = ({ title, subtitle, action, children, className = '', ...props }) => {
  return (
    <section className={`py-6 sm:py-8 ${className}`} {...props}>
      {(title || subtitle || action) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            {title && <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">{title}</h2>}
            {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
          </div>
          {action && <div className="flex items-center gap-3">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
};

export default Section;
