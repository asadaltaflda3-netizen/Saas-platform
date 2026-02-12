import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

export interface GradientCardProps {
  children: React.ReactNode;
  variant?: 'sunset' | 'hidden' | 'visible' | 'scroll' | 'clip';
  gradient?: 'sunset' | 'horizontal' | 'vertical' | 'radial' | 'conic';
  colors?: string[];
  angle?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  interactive?: boolean;
  className?: string;
}

export const GradientCard: React.FC<GradientCardProps> = ({ 
  children, 
  variant = 'unset',
  gradient = 'horizontal',
  colors = ['#667eea', '#764ba2', '#f093fb'],
  angle = 45,
  size = 'md',
  animated = true,
  interactive = true,
  className 
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = cardRef.current;
    if (!element || !interactive) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMousePosition({ x, y });
    };

    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => setIsHovered(false);

    element.addEventListener('mousemove', handleMouseMove);
    element.addEventListener('mouseenter', handleMouseEnter);
    element.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      element.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('mouseenter', handleMouseEnter);
      element.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [interactive]);

  const gradientStyles = {
    horizontal: `linear-gradient(to right, ${colors.join(', ')})`,
    vertical: `linear-gradient(to bottom, ${colors.join(', ')})`,
    radial: `radial-gradient(circle, ${colors.join(', ')})`,
    conic: `conic-gradient(from ${angle}deg, ${colors.join(', ')})`,
    unset: 'none'
  };

  const variantStyles = {
    unset: {
      overflow: 'visible',
      textOverflow: 'unset',
      whiteSpace: 'unset'
    },
    hidden: {
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    visible: {
      overflow: 'visible',
      textOverflow: 'unset',
      whiteSpace: 'unset'
    },
    scroll: {
      overflow: 'auto',
      textOverflow: 'unset',
      whiteSpace: 'unset'
    },
    clip: {
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      display: '-webkit-box',
      WebkitLineClamp: 3,
      WebkitBoxOrient: 'vertical'
    }
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
    xl: 'px-12 py-6 text-xl'
  };

  const baseStyles = cn(
    'relative overflow-hidden font-medium transition-all duration-300 transform-gpu',
    'rounded-2xl shadow-xl',
    'backdrop-blur-sm',
    'border border-white/20',
    sizes[size],
    className
  );

  const gradientBackground = gradientStyles[gradient];
  const overflowStyle = variantStyles[variant];

  return (
    <div
      ref={cardRef}
      className={baseStyles}
      style={{
        background: gradientBackground,
        overflow: overflowStyle.overflow,
        textOverflow: overflowStyle.textOverflow,
        whiteSpace: overflowStyle.whiteSpace,
        WebkitLineClamp: overflowStyle.WebkitLineClamp,
        WebkitBoxOrient: overflowStyle.WebkitBoxOrient,
        display: overflowStyle.display,
        '--mouse-x': `${mousePosition.x}px`,
        '--mouse-y': `${mousePosition.y}px`,
      } as React.CSSProperties}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Animated gradient overlay */}
      {animated && (
        <div 
          className="absolute inset-0 rounded-2xl opacity-30"
          style={{
            background: `linear-gradient(${angle}deg, ${colors.map((color, i) => 
              `${color} ${i * 100 / colors.length}%`
            ).join(', ')})`,
            animation: 'gradient-shift 8s ease infinite',
            backgroundSize: '200% 200%',
          }}
        />
      )}

      {/* Mouse-following glow effect */}
      {interactive && isHovered && (
        <div 
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background: `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, ${colors[0]}40, transparent 70%)`,
            animation: 'pulse-glow 2s ease-in-out infinite',
          }}
        />
      )}

      {/* Floating particles */}
      {animated && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-white/20 rounded-full"
              style={{
                left: `${20 + i * 15}%`,
                top: `${20 + (i % 2) * 30}%`,
                animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Content with proper overflow handling */}
      <div 
        className="relative z-10 p-6"
        style={{
          overflow: overflowStyle.overflow,
          textOverflow: overflowStyle.textOverflow,
          whiteSpace: overflowStyle.whiteSpace,
          WebkitLineClamp: overflowStyle.WebkitLineClamp,
          WebkitBoxOrient: overflowStyle.WebkitBoxOrient,
          display: overflowStyle.display,
        }}
      >
        {children}
      </div>

      {/* Shimmer effect */}
      <div 
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
          animation: 'shimmer 3s infinite',
        }}
      />
    </div>
  );
};

// Add custom CSS for animations
const style = document.createElement('style');
style.textContent = `
  @keyframes gradient-shift {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }
  
  @keyframes shimmer {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
  
  @keyframes float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    33% { transform: translateY(-20px) rotate(120deg); }
    66% { transform: translateY(10px) rotate(240deg); }
  }
  
  @keyframes pulse-glow {
    0%, 100% { opacity: 0.3; }
    50% { opacity: 0.6; }
  }
`;
document.head.appendChild(style);
