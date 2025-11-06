import React from 'react';
import { motion } from 'framer-motion';

const GradientButton = ({ 
  children, 
  onClick, 
  size = 'md', 
  icon = null,
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`
        ${sizeClasses[size]}
        relative overflow-hidden rounded-lg font-semibold
        bg-gradient-to-r from-purple-500 to-pink-500
        hover:shadow-lg hover:shadow-purple-500/25
        transition-all duration-300
        flex items-center justify-center gap-2
        group
        ${className}
      `}
    >
      {/* Shimmer effect */}
      <div className="absolute inset-0 -top-1 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
      
      {icon && (
        <span className="group-hover:rotate-12 transition-transform duration-300">
          {icon}
        </span>
      )}
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
};

export default GradientButton;
