import React from 'react';

/**
 * Header - Page title and section header layout component
 */
export const Header = ({ title, description, badge, action, className = '' }) => {
  return (
    <div className={`mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 ${className}`}>
      <div>
        {badge && <div className="mb-2">{badge}</div>}
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{title}</h1>
        {description && <p className="text-slate-400 mt-1.5 text-sm sm:text-base leading-relaxed">{description}</p>}
      </div>
      {action && <div className="flex items-center gap-3 shrink-0">{action}</div>}
    </div>
  );
};

export default Header;
