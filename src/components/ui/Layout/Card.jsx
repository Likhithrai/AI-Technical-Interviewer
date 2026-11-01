import React from 'react';
import { motion } from 'framer-motion';

/**
 * Card - Glassmorphic card container with optional Framer Motion animations
 */
export const Card = ({ children, hoverable = false, className = '', onClick, ...props }) => {
  const Component = hoverable || onClick ? motion.div : 'div';
  const animationProps = (hoverable || onClick) ? {
    whileHover: { y: -3, transition: { duration: 0.2 } },
    whileTap: onClick ? { scale: 0.98 } : undefined
  } : {};

  return (
    <Component
      onClick={onClick}
      className={`glass-card rounded-2xl p-5 sm:p-6 border border-slate-800 ${
        hoverable ? 'hover:border-slate-700 hover:bg-slate-900/60 cursor-pointer transition-colors shadow-lg hover:shadow-primary/5' : ''
      } ${className}`}
      {...animationProps}
      {...props}
    >
      {children}
    </Component>
  );
};

export default Card;
