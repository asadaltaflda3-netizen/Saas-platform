import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

export interface QuantumButtonProps {
  children: React.ReactNode;
  variant?: 'quantum' | 'neural' | 'plasma';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  onClick?: () => void;
}

export const QuantumButton: React.FC<QuantumButtonProps> = ({ 
  children, 
  variant = 'quantum',
  size = 'md',
  disabled = false,
  loading = false,
  className,
  onClick
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [particles, setParticles] = useState<Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    opacity: number;
    life: number;
    quantum: number;
    phase: number;
  }>>([]);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive) return;
      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMousePosition({ x, y });
    };

    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);
    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => setIsHovered(false);

    button.addEventListener('mousemove', handleMouseMove);
    button.addEventListener('mousedown', handleMouseDown);
    button.addEventListener('mouseup', handleMouseUp);
    button.addEventListener('mouseenter', handleMouseEnter);
    button.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      button.removeEventListener('mousemove', handleMouseMove);
      button.removeEventListener('mousedown', handleMouseDown);
      button.removeEventListener('mouseup', handleMouseUp);
      button.removeEventListener('mouseenter', handleMouseEnter);
      button.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const variants = {
    quantum: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -10, 
        rotateY: 15,
        filter: 'hue-rotate(45deg) brightness(0.8) contrast(1.5) blur(1px)',
        boxShadow: '0 0 30px rgba(138, 43, 226, 0.5)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 25 
        }
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'hue-rotate(45deg) brightness(0.8) contrast(1.5) blur(1px)',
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
        filter: 'hue-rotate(45deg) brightness(0.8) contrast(1.5) blur(2px)',
        boxShadow: '0 0 50px rgba(138, 43, 226, 0.5)',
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
        filter: 'hue-rotate(45deg) brightness(0.8) contrast(1.5) blur(2px)',
        boxShadow: '0 0 50px rgba(138, 43, 226, 0.5)',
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
        rotateY: 15,
        filter: 'hue-rotate(180deg) brightness(0.8) contrast(1.5) blur(1px)',
        boxShadow: '0 0 30px rgba(138, 43, 226, 0.5)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 25 
        }
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'hue-rotate(180deg) brightness(0.8) contrast(1.5) blur(1px)',
        boxShadow: '0 0 30px rgba(138, 43, 226, 0.5)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 25 
        }
      },
      hover: {
        scale: 1.1,
        rotateX: 3,
        rotateY: -3,
        filter: 'hue-rotate(180deg) brightness(0.8) contrast(1.5) blur(2px)',
        boxShadow: '0 0 50px rgba(138, 43, 226, 0.5)',
        transition: { 
          type: "spring", 
          stiffness: 400, 
          damping: 20 
        }
      }
    },
    plasma: {
      hidden: { 
        opacity: 0, 
        scale: 0.8, 
        rotateX: -10, 
        rotateY: 15,
        filter: 'hue-rotate(90deg) brightness(0.9) saturate(1.5) blur(1px)',
        boxShadow: '0 0 30px rgba(255, 0, 255, 0.5)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 25 
        }
      },
      visible: { 
        opacity: 1, 
        scale: 1, 
        rotateX: 0, 
        rotateY: 0,
        filter: 'hue-rotate(90deg) brightness(0.9) saturate(1.5) blur(1px)',
        boxShadow: '0 0 30px rgba(255, 0, 255, 0.5)',
        transition: { 
          type: "spring", 
          stiffness: 300, 
          damping: 25 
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
      {/* Quantum Field Background */}
      <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-blue-500 to-cyan-400 opacity-60 animate-pulse"></div>
        
        {/* Quantum Particles */}
        <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-gradient-to-br from-purple-600 via-blue-500 to-cyan-400 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animation: `quantum-float ${2 + i * 0.1}s infinite`,
              }}
            >
              <div
                className="absolute w-1 h-1 bg-white rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animation: `quantum-glow ${2 + i * 0.2}s infinite alternate`,
                }}
              ></div>
            </div>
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
            variant === 'quantum' && 'text-cyan-400',
            variant === 'neural' && 'text-purple-400',
            variant === 'plasma' && 'text-blue-400'
            variant === 'primary' && 'text-blue-400'
          )}>
            {children}
            
            {/* Text Glow */}
            <span className={cn(
              'absolute inset-0 blur-sm',
              variant === 'quantum' && 'text-cyan-300',
              variant === 'neural' && 'text-purple-300',
              variant === 'plasma' && 'text-blue-300',
              variant === 'primary' && 'text-blue-300'
            )}></span>
          </span>
        </div>
        
        {/* Quantum Effects */}
        <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent opacity-60 animate-pulse"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent opacity-60 animate-pulse" 
               style={{
                 backgroundSize: '200% 200%',
                 animation: 'quantum-glow 2s infinite',
               }}></div>
        </div>
      </div>
      
      {/* Floating Particles */}
      <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
        {[...Array(10)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-gradient-to-br from-cyan-400 via-purple-500 to-blue-400 rounded-full"
              style={{
                left: `${20 + i * 10}%`,
                top: `${20 + (i % 2) * 30}%`,
                animation: `quantum-float ${2 + i * 0.1}s infinite`,
              }}
            >
              <div
                className="absolute w-1 h-1 bg-gradient-to-br from-purple-600 via-blue-500 to-blue-400 rounded-full"
              style={{
                left: `${20 + i * 10}%`,
                top: `${20 + (i % 2) * 30}%`,
                animation: `quantum-glow ${2 + i * 0.1}s infinite`,
              }}
            ></div>
          ))}
        </div>
      </div>
      
      {/* Ripple Effect */}
      <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-60 animate-ping"></div>
        </div>
      
      {/* Button Content */}
      <div className="relative z-10 flex items-center justify-center">
        {children}
      </div>
    </button>
  );
};

// Add custom CSS for quantum animations
const style = document.createElement('style');
style.textContent = `
  @keyframes quantum-float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-20px) rotate(180deg); }
  }
  
  @keyframes quantum-glow {
    0%, 100% { box-shadow: 0 0 40px rgba(138, 43, 226, 0.5); }
    50% { box-shadow: 0 0 50px rgba(138, 43, 226, 0.5); }
  }
  
  @keyframes quantum-pulse {
    0%, 100% { opacity: 0; }
    50% { opacity: 1; }
  }
  
  @keyframes quantum-glow {
    0%, 100% { box-shadow: 0 0 60px rgba(138, 43, 226, 0.5); }
    }
`;
document.head.appendChild(style);
