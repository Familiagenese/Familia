import React from 'react';
import { motion } from 'motion/react';

interface RevealBlockProps {
  order?: number;
  className?: string;
  children: React.ReactNode;
}

export const RevealBlock: React.FC<RevealBlockProps> = ({
  order = 0,
  className = '',
  children,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.34,
        delay: Math.min(order * 0.065, 0.45),
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
