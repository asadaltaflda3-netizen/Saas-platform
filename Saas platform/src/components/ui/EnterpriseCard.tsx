import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

export interface EnterpriseCardProps {
  children: React.ReactNode;
  variant?: 'executive' | 'corporate' | 'premium' | 'enterprise';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  elevated?: boolean;
  bordered?: boolean;
  animated?: boolean;
  className?: string;
}

export const EnterpriseCard: React.FC<EnterpriseCardProps> = ({ 
  children, 
  variant = 'corporate',
  size = 'md',
  elevated = true,
  bordered = true,
  animated = true,
  className 
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = cardRef.current;
    if (!element) return;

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
  }, []);

  const variantStyles = {
    executive: {
      background: 'linear-gradient(135deg, #1e293b 0%, #334155 50%, #475569 100%)',
      borderColor: '#64748b',
      shadowColor: 'rgba(100, 116, 139, 0.3)',
      textColor: '#f8fafc',
      accentColor: '#3b82f6'
    },
    corporate: {
      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)',
      borderColor: '#e2e8f0',
      shadowColor: 'rgba(0, 0, 0, 0.1)',
      textColor: '#1e293b',
      accentColor: '#0ea5e9'
    },
    premium: {
      background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #fcd34d 100%)',
      borderColor: '#f59e0b',
      shadowColor: 'rgba(245, 158, 11, 0.3)',
      textColor: '#78350f',
      accentColor: '#d97706'
    },
    enterprise: {
      background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)',
      borderColor: '#7c3aed',
      shadowColor: 'rgba(124, 58, 237, 0.3)',
      textColor: '#f3f4f6',
      accentColor: '#8b5cf6'
    }
  };

  const sizes = {
    sm: 'p-4 text-sm',
    md: 'p-6 text-base',
    lg: 'p-8 text-lg',
    xl: 'p-10 text-xl'
  };

  const currentVariant = variantStyles[variant];
  const baseStyles = cn(
    'relative overflow-hidden rounded-2xl transition-all duration-500 transform-gpu',
    'backdrop-blur-sm',
    sizes[size],
    elevated && 'shadow-xl',
    bordered && 'border-2',
    animated && 'hover:scale-105',
    className
  );

  return (
    <div
      ref={cardRef}
      className={baseStyles}
      style={{
        background: currentVariant.background,
        borderColor: currentVariant.borderColor,
        boxShadow: elevated ? `0 20px 40px ${currentVariant.shadowColor}` : 'none',
        color: currentVariant.textColor,
        '--mouse-x': `${mousePosition.x}px`,
        '--mouse-y': `${mousePosition.y}px`,
      } as React.CSSProperties}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Subtle gradient overlay */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          background: `radial-gradient(circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${currentVariant.accentColor}40, transparent 60%)`,
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* Corner accent */}
      <div className="absolute top-0 right-0 w-16 h-16 overflow-hidden pointer-events-none">
        <div 
          className="absolute top-0 right-0 w-8 h-8 transform rotate-45"
          style={{
            background: currentVariant.accentColor,
            opacity: 0.3,
          }}
        />
      </div>

      {/* Bottom accent line */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-1"
        style={{
          background: `linear-gradient(90deg, transparent, ${currentVariant.accentColor}, transparent)`,
          opacity: animated ? 0.6 : 0.3,
        }}
      />

      {/* Professional pattern overlay */}
      {variant === 'executive' && (
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="w-full h-full" style={{
            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 20px)',
          }} />
        </div>
      )}

      {/* Premium metallic effect */}
      {variant === 'premium' && (
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="w-full h-full" style={{
            backgroundImage: 'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.3) 50%, transparent 70%)',
            backgroundSize: '200% 200%',
            animation: animated ? 'metallic-shine 3s ease-in-out infinite' : 'none',
          }} />
        </div>
      )}

      {/* Enterprise grid pattern */}
      {variant === 'enterprise' && (
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="w-full h-full" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }} />
        </div>
      )}

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>

      {/* Hover glow effect */}
      {animated && isHovered && (
        <div 
          className="absolute inset-0 pointer-events-none rounded-2xl"
          style={{
            background: `radial-gradient(circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${currentVariant.accentColor}20, transparent 70%)`,
            animation: 'pulse-glow 2s ease-in-out infinite',
          }}
        />
      )}
    </div>
  );
};

// Add custom CSS for animations
const style = document.createElement('style');
style.textContent = `
  @keyframes metallic-shine {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }
  
  @keyframes pulse-glow {
    0%, 100% { opacity: 0.2; }
    50% { opacity: 0.4; }
  }
`;
document.head.appendChild(style);
