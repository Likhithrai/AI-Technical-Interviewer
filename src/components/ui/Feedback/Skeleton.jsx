import React from 'react';

/**
 * Skeleton - Shimmer placeholder loader component
 * @param {'text'|'title'|'avatar'|'card'|'rect'|'circle'} [variant='text']
 */
export const Skeleton = ({ variant = 'text', width, height, className = '', count = 1 }) => {
  const baseClasses = 'skeleton-shimmer rounded-lg';

  const variants = {
    text: 'h-4 w-full',
    title: 'h-7 w-3/4',
    avatar: 'w-10 h-10 rounded-full',
    card: 'h-32 w-full rounded-2xl',
    rect: 'h-24 w-full',
    circle: 'rounded-full'
  };

  const style = {
    ...(width ? { width } : {}),
    ...(height ? { height } : {})
  };

  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          style={style}
          className={`${baseClasses} ${variants[variant] || variants.text} ${className}`}
        />
      ))}
    </>
  );
};

export default Skeleton;
