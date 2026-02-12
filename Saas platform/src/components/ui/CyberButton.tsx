import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

export interface CyberButtonProps {
  children: React.ReactNode;
  variant?: 'cyber' | 'neural' | 'matrix' | 'glitch';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  onClick?: () => void;
}

export const CyberButton: React.FC<CyberButtonProps> = ({ 
  children, 
  variant = 'cyber',
  size = 'md',
  disabled = false,
  loading = false,
  className,
  onClick
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);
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

    // Random glitch effect
    const glitchInterval = setInterval(() => {
      if (Math.random() > 0.95) {
        setGlitchActive(true);
        setTimeout(() => setGlitchActive(false), 200);
      }
    }, 3000);

    return () => {
      button.removeEventListener('mouseenter', handleMouseEnter);
      button.removeEventListener('mouseleave', handleMouseLeave);
      button.removeEventListener('mousedown', handleMouseDown);
      button.removeEventListener('mouseup', handleMouseUp);
      clearInterval(glitchInterval);
    };
  }, []);

  const variants = {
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
      },
      pressed: {
        scale: 0.95,
        rotateX: 2,
        rotateY: -1,
        filter: 'hue-rotate(270deg) brightness(0.9) saturate(2) contrast(1.8)',
        boxShadow: '0 0 50px rgba(255, 0, 255, 0.7)',
        transition: { 
          type: "spring", 
          stiffness: 500, 
          damping: 30 
        }
      }
    },
    neural: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -10, 
        rotateY: 10,
        filter: 'hue-rotate(180deg) brightness(0.6) saturate(1.5) contrast(1.2)',
        boxShadow: '0 0 30px rgba(138, 43, 226, 0.3)'
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'hue-rotate(180deg) brightness(0.8) saturate(2) contrast(1.5)',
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
        filter: 'hue-rotate(180deg) brightness(1.0) saturate(2.5) contrast(2)',
        boxShadow: '0 0 50px rgba(138, 43, 226, 0.7)',
        transition: { 
          type: "spring", 
          stiffness: 400, 
          damping: 20 
        }
      }
    },
    matrix: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -10, 
        rotateY: 10,
        filter: 'hue-rotate(90deg) brightness(0.6) saturate(1.5) contrast(1.2)',
        boxShadow: '0 0 30px rgba(0, 255, 0, 0.3)'
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'hue-rotate(90deg) brightness(0.8) saturate(2) contrast(1.5)',
        boxShadow: '0 0 40px rgba(0, 255, 0, 0.5)',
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
        filter: 'hue-rotate(90deg) brightness(1.0) saturate(2.5) contrast(2)',
        boxShadow: '0 0 50px rgba(0, 255, 0, 0.7)',
        transition: { 
          type: "spring", 
          stiffness: 400, 
          damping: 20 
        }
      }
    },
    glitch: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -10, 
        rotateY: 10,
        filter: 'hue-rotate(45deg) brightness(0.6) saturate(1.5) contrast(1.2)',
        boxShadow: '0 0 30px rgba(255, 0, 255, 0.3)'
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'hue-rotate(45deg) brightness(0.8) saturate(2) contrast(1.5)',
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
        filter: 'hue-rotate(45deg) brightness(1.0) saturate(2.5) contrast(2)',
        boxShadow: '0 0 50px rgba(255, 0, 255, 0.7)',
        transition: { 
          type: "spring", 
          stiffness: 400, 
          damping: 20 
        }
      }
    }
  };

  const baseStyles = cn(
    'relative overflow-hidden font-medium transition-all duration-300 transform-gpu',
    'disabled:cursor-not-allowed disabled:opacity-50',
    loading && 'cursor-wait'
  );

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
      {/* Cyberpunk Background */}
      <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent opacity-60 animate-pulse"></div>
        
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
        
        {/* Matrix Rain Effect */}
        {variant === 'matrix' && (
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute text-green-400 text-xs font-mono opacity-60"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animation: `matrix-fall ${2 + Math.random() * 3}s infinite`,
                }}
              >
                {Math.random() > 0.5 ? '1' : '0'}
              </div>
            ))}
          </div>
        )}
        
        {/* Glitch Effect */}
        {glitchActive && (
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-blue-500/20 animate-pulse"></div>
            <div className="absolute inset-0 bg-gradient-to-b from-green-500/20 to-purple-500/20 animate-pulse" style={{ animationDelay: '0.1s' }}></div>
          </div>
        )}
      </div>
      
      {/* Button Content */}
      <div className="relative z-10 flex items-center justify-center">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-cyan-400/30 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        
        <div className={cn('flex items-center', loading && 'opacity-0')}>
          {/* Cyberpunk Text */}
          <span className={cn(
            'font-bold relative',
            variant === 'cyber' && 'text-cyan-400',
            variant === 'neural' && 'text-purple-400',
            variant === 'matrix' && 'text-green-400',
            variant === 'glitch' && 'text-pink-400'
          )}>
            {children}
            
            {/* Text Glow */}
            <span className={cn(
              'absolute inset-0 blur-sm',
              variant === 'cyber' && 'text-cyan-300',
              variant === 'neural' && 'text-purple-300',
              variant === 'matrix' && 'text-green-300',
              variant === 'glitch' && 'text-pink-300'
            )}></span>
          </span>
        </div>
      </div>
      
      {/* Ripple Effect */}
      <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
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
  
  @keyframes matrix-fall {
    0% { transform: translateY(-100vh); opacity: 0; }
    10% { opacity: 1; }
    90% { opacity: 1; }
    100% { transform: translateY(100vh); opacity: 0; }
  }
`;
document.head.appendChild(style);
