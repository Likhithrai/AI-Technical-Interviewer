import React from 'react';

/**
 * Container - Responsive layout container
 * @param {Object} props
 * @param {'sm'|'md'|'lg'|'xl'|'2xl'|'full'} [props.size='xl'] Max width size
 * @param {string} [props.className=''] Additional Tailwind classes
 * @param {React.ReactNode} props.children
 */
export const Container = ({ size = 'xl', className = '', children, ...props }) => {
  const sizeClasses = {
    sm: 'max-w-screen-sm',
    md: 'max-w-screen-md',
    lg: 'max-w-screen-lg',
    xl: 'max-w-screen-xl',
    '2xl': 'max-w-screen-2xl',
    full: 'max-w-full'
  };

  return (
    <div
      className={`w-full mx-auto px-4 sm:px-6 lg:px-8 ${sizeClasses[size] || sizeClasses.xl} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Container;
