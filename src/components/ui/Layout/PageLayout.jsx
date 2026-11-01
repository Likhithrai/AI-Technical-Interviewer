import React from 'react';

/**
 * PageLayout - Wrapper component for full-page views with ambient background lighting
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {string} [props.className='']
 * @param {boolean} [props.showGlow=true] Whether to show background ambient glows
 */
export const PageLayout = ({ children, className = '', showGlow = true, ...props }) => {
  return (
    <div className={`min-h-screen bg-darker text-slate-100 flex flex-col relative overflow-x-hidden ${className}`} {...props}>
      {showGlow && (
        <>
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/15 rounded-full blur-[120px] pointer-events-none z-0" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-secondary/15 rounded-full blur-[120px] pointer-events-none z-0" />
        </>
      )}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col w-full">
        {children}
      </div>
    </div>
  );
};

export default PageLayout;
