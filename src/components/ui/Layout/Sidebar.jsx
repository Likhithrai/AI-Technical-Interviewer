import React from 'react';

/**
 * Sidebar - Collapsible side panel component for dashboard navigation
 */
export const Sidebar = ({ children, className = '', isCollapsed = false }) => {
  return (
    <aside
      className={`bg-slate-900/60 backdrop-blur-md border-r border-slate-800 flex flex-col transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-64'
      } ${className}`}
    >
      <div className="flex-1 p-4 overflow-y-auto">{children}</div>
    </aside>
  );
};

export default Sidebar;
