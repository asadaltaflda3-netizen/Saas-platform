import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

export interface HolographicButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'cyber' | 'quantum';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  onClick?: () => void;
}

export const HolographicButton: React.FC<HolographicButtonProps> = ({ 
  children, 
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  className,
  onClick
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;

    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => setIsHovered(false);
    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);

    button.addEventListener('mouseenter', handleMouseEnter);
    button.addEventListener('mouseleave', handleMouseLeave);
    button.addEventListener('mousedown', handleMouseDown);
    button.addEventListener('mouseup', handleMouseUp);

    return () => {
      button.removeEventListener('mouseenter', handleMouseEnter);
      button.removeEventListener('mouseleave', handleMouseLeave);
      button.removeEventListener('mousedown', handleMouseDown);
      button.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const baseStyles = cn(
    'relative overflow-hidden font-medium transition-all duration-300 transform-gpu',
    'disabled:cursor-not-allowed disabled:opacity-50',
    loading && 'cursor-wait'
  );

  const variants = {
    primary: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -10, 
        rotateY: 10,
        filter: 'hue-rotate(180deg) brightness(0.8) saturate(1.5)',
        boxShadow: '0 0 30px rgba(0, 255, 255, 0.3)'
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'hue-rotate(180deg) brightness(1.2) saturate(2)',
        boxShadow: '0 0 40px rgba(0, 255, 255, 0.5)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 25 
        }
      },
      hover: {
        scale: 1.1,
        rotateX: 5,
        rotateY: -3,
        filter: 'hue-rotate(180deg) brightness(1.4) saturate(2.5)',
        boxShadow: '0 0 50px rgba(0, 255, 255, 0.7)',
        transition: { 
          type: "spring", 
          stiffness: 400, 
          damping: 20 
        }
      },
      pressed: {
        scale: 0.95,
        rotateX: 2,
        rotateY: -1,
        filter: 'hue-rotate(180deg) brightness(1.0) saturate(1.8)',
        boxShadow: '0 0 30px rgba(0, 255, 255, 0.4)',
        transition: { 
          type: "spring", 
          stiffness: 500, 
          damping: 30 
        }
      }
    },
    secondary: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -10, 
        rotateY: 10,
        filter: 'hue-rotate(90deg) brightness(0.8) saturate(1.2)'
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'hue-rotate(90deg) brightness(1.1) saturate(1.5)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 25 
        }
      },
      hover: {
        scale: 1.1,
        rotateX: 3,
        rotateY: -2,
        filter: 'hue-rotate(90deg) brightness(1.3) saturate(2)',
        transition: { 
          type: "spring", 
          stiffness: 400, 
          damping: 20 
        }
      }
    },
    cyber: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -10, 
        rotateY: 10,
        filter: 'hue-rotate(270deg) brightness(0.6) saturate(1.5) contrast(1.2)',
        boxShadow: '0 0 30px rgba(255, 0, 255, 0.3)'
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'hue-rotate(270deg) brightness(0.8) saturate(2) contrast(1.5)',
        boxShadow: '0 0 40px rgba(255, 0, 255, 0.5)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 25 
        }
      },
      hover: {
        scale: 1.1,
        rotateX: 5,
        rotateY: -3,
        filter: 'hue-rotate(270deg) brightness(1.0) saturate(2.5) contrast(2)',
        boxShadow: '0 0 50px rgba(255, 0, 255, 0.7)',
        transition: { 
          type: "spring", 
          stiffness: 400, 
          damping: 20 
        }
      }
    },
    quantum: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -10, 
        rotateY: 10,
        filter: 'hue-rotate(45deg) brightness(0.7) contrast(1.5) blur(1px)',
        boxShadow: '0 0 30px rgba(138, 43, 226, 0.3)'
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'hue-rotate(45deg) brightness(0.9) contrast(2) blur(0px)',
        boxShadow: '0 0 40px rgba(138, 43, 226, 0.5)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 25 
        }
      },
      hover: {
        scale: 1.1,
        rotateX: 5,
        rotateY: -3,
        filter: 'hue-rotate(45deg) brightness(1.1) contrast(2.5) blur(2px)',
        boxShadow: '0 0 50px rgba(138, 43, 226, 0.7)',
        transition: { 
          type: "spring", 
          stiffness: 400, 
          damping: 20 
        }
      }
    }
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
    xl: 'px-12 py-6 text-xl'
  };

  return (
    <button
      ref={buttonRef}
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || loading}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
    >
      {/* Holographic Layers */}
      <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
        {/* Glow Layer */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-400/20 to-transparent opacity-60 animate-pulse"></div>
        
        {/* Scan Lines */}
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80 animate-scan"></div>
          <div className="absolute top-1 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80 animate-scan" style={{ animationDelay: '0.3s' }}></div>
          <div className="absolute top-2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80 animate-scan" style={{ animationDelay: '0.6s' }}></div>
        </div>
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="w-full h-full bg-gradient-to-br from-transparent via-cyan-400/10 to-transparent"
               style={{
                 backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 5px, transparent 5px, transparent)',
                 backgroundSize: '10px 10px'
               }}></div>
        </div>
        
        {/* Particle Effects */}
        <div className="absolute inset-0">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-cyan-400 rounded-full opacity-60"
              style={{
                left: `${20 + i * 10}%`,
                top: `${20 + (i % 2) * 30}%`,
                animation: `pulse ${1 + i * 0.3}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
      
      {/* Button Content */}
      <div className="relative z-10 flex items-center justify-center">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-cyan-400/30 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        
        <div className={cn('flex items-center', loading && 'opacity-0')}>
          {/* Holographic Text */}
          <span className={cn(
            'font-bold relative',
            variant === 'cyber' && 'text-cyan-400',
            variant === 'quantum' && 'text-purple-400',
            variant === 'primary' && 'text-blue-400'
          )}>
            {children}
            
            {/* Text Glow */}
            <span className={cn(
              'absolute inset-0 blur-sm',
              variant === 'cyber' && 'text-cyan-300',
              variant === 'quantum' && 'text-purple-300',
              variant === 'primary' && 'text-blue-300'
            )}></span>
          </span>
        </div>
      </div>
      
      {/* Ripple Effect */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-60 animate-ping"></div>
      </div>
    </button>
  );
};

// Add custom CSS for animations
const style = document.createElement('style');
style.textContent = `
  @keyframes scan {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
`;
document.head.appendChild(style);
