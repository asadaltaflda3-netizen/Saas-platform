import React, { useState, useRef, useEffect } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';

export interface LuxuryCardProps {
  children: React.ReactNode;
  variant?: 'gold' | 'platinum' | 'diamond' | 'crystal' | 'obsidian';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  hologram?: boolean;
  animated?: boolean;
  interactive?: boolean;
  className?: string;
}

export const LuxuryCard: React.FC<LuxuryCardProps> = ({ 
  children, 
  variant = 'gold',
  size = 'md',
  hologram = false,
  animated = true,
  interactive = true,
  className 
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);
  
  const scale = useSpring(1);
  const rotateX = useSpring(0);
  const rotateY = useSpring(0);
  const y = useSpring(0);

  useEffect(() => {
    const element = cardRef.current;
    if (!element || !interactive) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMousePosition({ x, y });
    };

    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);
    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => setIsHovered(false);

    element.addEventListener('mousemove', handleMouseMove);
    element.addEventListener('mousedown', handleMouseDown);
    element.addEventListener('mouseup', handleMouseUp);
    element.addEventListener('mouseenter', handleMouseEnter);
    element.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      element.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('mousedown', handleMouseDown);
      element.removeEventListener('mouseup', handleMouseUp);
      element.removeEventListener('mouseenter', handleMouseEnter);
      element.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [interactive]);

  const variants = {
    gold: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -15, 
        rotateY: 15,
        filter: 'brightness(0.7) sepia(0.3)'
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'brightness(1.1) sepia(0.2)',
        transition: { 
          type: "spring", 
          stiffness: 200, 
          damping: 25 
        }
      },
      hover: {
        scale: 1.08,
        rotateX: 2,
        rotateY: -2,
        filter: 'brightness(1.2) sepia(0.1)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 20 
        }
      },
      pressed: {
        scale: 0.95,
        rotateX: 1,
        rotateY: -1,
        filter: 'brightness(0.9) sepia(0.15)',
        transition: { 
          type: "spring", 
          stiffness: 400, 
          damping: 30 
        }
      }
    },
    platinum: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -15, 
        rotateY: 15,
        filter: 'brightness(0.8) grayscale(0.2)'
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'brightness(1.1) grayscale(0.1)',
        transition: { 
          type: "spring", 
          stiffness: 200, 
          damping: 25 
        }
      },
      hover: {
        scale: 1.08,
        rotateX: 2,
        rotateY: -2,
        filter: 'brightness(1.2) grayscale(0)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 20 
        }
      }
    },
    diamond: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -15, 
        rotateY: 15,
        filter: 'hue-rotate(180deg) brightness(0.8) contrast(1.2)'
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'hue-rotate(180deg) brightness(1.1) contrast(1.1)',
        transition: { 
          type: "spring", 
          stiffness: 200, 
          damping: 25 
        }
      },
      hover: {
        scale: 1.08,
        rotateX: 2,
        rotateY: -2,
        filter: 'hue-rotate(180deg) brightness(1.2) contrast(1.2)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 20 
        }
      }
    },
    crystal: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -15, 
        rotateY: 15,
        filter: 'hue-rotate(200deg) brightness(0.9) saturate(1.5)'
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'hue-rotate(200deg) brightness(1.0) saturate(1.8)',
        transition: { 
          type: "spring", 
          stiffness: 200, 
          damping: 25 
        }
      },
      hover: {
        scale: 1.08,
        rotateX: 2,
        rotateY: -2,
        filter: 'hue-rotate(200deg) brightness(1.1) saturate(2)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 20 
        }
      }
    },
    obsidian: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -15, 
        rotateY: 15,
        filter: 'brightness(0.6) contrast(1.3) grayscale(0.8)'
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'brightness(0.8) contrast(1.4) grayscale(0.6)',
        transition: { 
          type: "spring", 
          stiffness: 200, 
          damping: 25 
        }
      },
      hover: {
        scale: 1.08,
        rotateX: 2,
        rotateY: -2,
        filter: 'brightness(0.9) contrast(1.5) grayscale(0.4)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 20 
        }
      }
    }
  };

  const baseStyles = cn(
    'relative overflow-hidden font-medium transition-all duration-500 transform-gpu',
    'cursor-pointer',
    animated && 'transform-gpu'
  );

  const variantStyles = {
    gold: cn(
      'bg-gradient-to-br from-yellow-600 via-yellow-500 to-amber-700',
      'border-2 border-yellow-500/50',
      'shadow-[0_0_40px_rgba(217,119,6,0.3),0_0_80px_rgba(217,119,6,0.2)]'
    ),
    platinum: cn(
      'bg-gradient-to-br from-gray-300 via-gray-200 to-gray-400',
      'border-2 border-gray-400/50',
      'shadow-[0_0_40px_rgba(156,163,175,0.3),0_0_80px_rgba(156,163,175,0.2)]'
    ),
    diamond: cn(
      'bg-gradient-to-br from-blue-400 via-cyan-400 to-teal-500',
      'border-2 border-cyan-400/50',
      'shadow-[0_0_40px_rgba(34,197,94,0.3),0_0_80px_rgba(34,197,94,0.2)]'
    ),
    crystal: cn(
      'bg-gradient-to-br from-pink-300 via-purple-300 to-indigo-400',
      'border-2 border-purple-400/50',
      'shadow-[0_0_40px_rgba(233,213,255,0.3),0_0_80px_rgba(233,213,255,0.2)]'
    ),
    obsidian: cn(
      'bg-gradient-to-br from-gray-800 via-gray-700 to-gray-900',
      'border-2 border-gray-600/50',
      'shadow-[0_0_40px_rgba(31,41,55,0.3),0_0_80px_rgba(31,41,55,0.2)]'
    )
  };

  const sizes = {
    sm: 'px-6 py-3 text-sm',
    md: 'px-8 py-4 text-base',
    lg: 'px-12 py-6 text-lg',
    xl: 'px-16 py-8 text-xl'
  };

  return (
    <motion.div
      ref={cardRef}
      className={cn(baseStyles, variantStyles[variant], sizes[size], className)}
      initial="hidden"
      animate="visible"
      whileHover={interactive ? "hover" : undefined}
      whileTap={interactive ? "pressed" : undefined}
      variants={variants[variant]}
      transition={{ duration: 0.6, ease: "easeInOut" }}
      style={{
        y: y,
        scale: scale,
        rotateX: rotateX,
        rotateY: rotateY,
        '--mouse-x': `${mousePosition.x}px`,
        '--mouse-y': `${mousePosition.y}px`,
      } as React.CSSProperties}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
    >
      {/* Hologram Effect */}
      {hologram && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 via-blue-500/10 to-purple-400/20 animate-pulse"></div>
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent animate-pulse" 
               style={{ animationDelay: '0.5s' }}></div>
          <div className="absolute inset-0 bg-gradient-to-bl from-transparent via-white/5 to-transparent animate-pulse" 
               style={{ animationDelay: '1s' }}></div>
        </div>
      )}
      
      {/* Luxury Border */}
      <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-60 animate-pulse"></div>
      </div>
      
      {/* Content */}
      <div className="relative z-10 p-8">
        {/* Corner Decorations */}
        <div className="absolute top-2 right-2 w-6 h-6">
          <div className="w-full h-full border border-current rounded-full animate-pulse"></div>
        </div>
        <div className="absolute top-2 left-2 w-6 h-6">
          <div className="w-full h-full border-2 border-current rounded-full animate-ping"></div>
        </div>
        <div className="absolute bottom-2 right-2 w-4 h-4">
          <div className="w-full h-full bg-current/80 rounded-full"></div>
        </div>
        <div className="absolute bottom-2 left-2 w-4 h-4">
          <div className="w-full h-full bg-current/80 rounded-full"></div>
        </div>
        
        {/* Premium Content */}
        <div className="text-center">
          {children}
        </div>
      </div>
      
      {/* Shimmer Effect */}
      <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-40"
             style={{
               backgroundSize: '200% 100%',
               animation: 'shimmer 2s infinite',
             }}></div>
      </div>
      
      {/* Floating Particles */}
      {animated && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-current/20 rounded-full"
              style={{
                left: `${20 + i * 15}%`,
                top: `${20 + (i % 2) * 30}%`,
                animation: `float ${2 + i * 0.5}s infinite`,
              }}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
};

// Add custom CSS for animations
const style = document.createElement('style');
style.textContent = `
  @keyframes shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  
  @keyframes float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    33% { transform: translateY(-20px) rotate(120deg); }
    66% { transform: translateY(10px) rotate(240deg); }
  }
`;
document.head.appendChild(style);
