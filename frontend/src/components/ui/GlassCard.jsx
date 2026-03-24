import React from 'react';
import { motion } from 'framer-motion';

const GlassCard = ({ children, className = '', delay = 0, noSlide = false, ...props }) => {
  const CardComponent = noSlide ? 'div' : motion.div;

  const animationProps = noSlide ? {} : {
    initial: { opacity: 0, y: 28, filter: 'blur(4px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: delay }
  };

  return (
    <CardComponent
      className={`liquid-glass ${className}`}
      {...animationProps}
      {...props}
    >
      {children}
    </CardComponent>
  );
};

export default GlassCard;
