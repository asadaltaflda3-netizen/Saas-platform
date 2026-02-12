import React, { useState, useRef, useEffect } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';

export interface MotionCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'glass' | 'gradient' | 'neon';
  hover?: boolean;
  tilt?: boolean;
  glow?: boolean;
  delay?: number;
}

export const MotionCard: React.FC<MotionCardProps> = ({ 
  children, 
  className, 
  variant = 'default',
  hover = true,
  tilt = false,
  glow = false,
  delay = 0
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  
  const scale = useSpring(1);
  const rotateX = useSpring(0);
  const rotateY = useSpring(0);
  const y = useSpring(0);

  const variants = {
    default: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -15, 
        rotateY: 15 
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 30 
        }
      },
      hover: {
        scale: 1.05,
        rotateX: tilt ? 5 : 0,
        rotateY: tilt ? -5 : 0,
        transition: { 
          type: "spring", 
          stiffness: 400, 
          damping: 25 
        }
      }
    },
    glass: {
      hidden: { 
        opacity: 0, 
        scale: 0.9,
        backdropFilter: 'blur(10px)',
        background: 'rgba(255, 255, 255, 0.1)'
      },
      visible: { 
        opacity: 1, 
        scale: 1,
        backdropFilter: 'blur(0px)',
        background: 'rgba(255, 255, 255, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
        transition: { 
          type: "spring", 
          stiffness: 100, 
          damping: 25 
        }
      },
      hover: {
        scale: 1.02,
        backdropFilter: 'blur(0px)',
        background: 'rgba(255, 255, 255, 0.15)',
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.18)',
        transition: { 
          type: "spring", 
          stiffness: 200, 
          damping: 20 
        }
      }
    },
    gradient: {
      hidden: { 
        opacity: 0, 
        scale: 0.8,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        backgroundSize: '200% 200%',
        backgroundPosition: 'center center'
      },
      visible: { 
        opacity: 1, 
        scale: 1,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        backgroundSize: '200% 200%',
        backgroundPosition: 'center center',
        boxShadow: '0 10px 40px rgba(102, 126, 234, 0.3)',
        transition: { 
          type: "spring", 
          stiffness: 100, 
          damping: 20 
        }
      },
      hover: {
        scale: 1.05,
        backgroundSize: '220% 220%',
        boxShadow: '0 15px 50px rgba(102, 126, 234, 0.4)',
        transition: { 
          type: "spring", 
          stiffness: 150, 
          damping: 15 
        }
      }
    },
    neon: {
      hidden: { 
        opacity: 0, 
        scale: 0.8,
        filter: 'brightness(0.8)',
        boxShadow: '0 0 20px rgba(102, 126, 234, 0)'
      },
      visible: { 
        opacity: 1, 
        scale: 1,
        filter: 'brightness(1.2)',
        boxShadow: '0 0 30px rgba(102, 126, 234, 0.8), 0 0 60px rgba(102, 126, 234, 0.4)',
        transition: { 
          type: "spring", 
          stiffness: 100, 
          damping: 20 
        }
      },
      hover: {
        scale: 1.08,
        filter: 'brightness(1.4)',
        boxShadow: '0 0 40px rgba(102, 126, 234, 1), 0 0 80px rgba(102, 126, 234, 0.6)',
        transition: { 
          type: "spring", 
          stiffness: 80, 
          damping: 15 
        }
      }
    }
  };

  const baseClasses = cn(
    'relative rounded-2xl transition-all duration-300',
    variant === 'glass' && 'backdrop-blur-md',
    variant === 'gradient' && 'text-white',
    variant === 'neon' && 'text-white',
    className
  );

  return (
    <motion.div
      ref={cardRef}
      className={baseClasses}
      initial="hidden"
      animate="visible"
      whileHover={hover ? "hover" : undefined}
      variants={variants[variant]}
      transition={{ duration: 0.6, ease: "easeInOut" }}
      style={{
        y: delay ? y : 0,
        scale: scale,
        rotateX: rotateX,
        rotateY: rotateY,
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileTap={{ scale: 0.95 }}
    >
      {glow && (
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background: 'radial-gradient(circle at center, rgba(102, 126, 234, 0.3) 0%, transparent 70%)',
            filter: 'blur(20px)',
            opacity: isHovered ? 1 : 0.7,
          }}
          animate={{
            opacity: isHovered ? [1, 0.7] : [0.7, 1],
            scale: isHovered ? [1.1, 1] : [1, 1.1],
          }}
          transition={{ duration: 0.3 }}
        />
      )}
      
      <div className="relative z-10">
        {children}
      </div>
      
      {/* Floating particles for enhanced effect */}
      {variant === 'neon' && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-blue-400 rounded-full"
              style={{
                left: `${20 + i * 15}%`,
                top: `${20 + (i % 2) * 30}%`,
              }}
              animate={{
                x: [0, 10, 0],
                y: [0, -10, 0],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 2 + i * 0.5,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
};
