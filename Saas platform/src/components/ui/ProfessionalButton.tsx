import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

export interface ProfessionalButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  onClick?: () => void;
  className?: string;
}

export const ProfessionalButton: React.FC<ProfessionalButtonProps> = ({ 
  children, 
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  onClick,
  className 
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

  const variantStyles = {
    primary: {
      background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%)',
      borderColor: '#2563eb',
      textColor: '#ffffff',
      hoverBackground: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 50%, #1e40af 100%)',
      shadowColor: 'rgba(37, 99, 235, 0.3)'
    },
    secondary: {
      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)',
      borderColor: '#e2e8f0',
      textColor: '#1e293b',
      hoverBackground: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%)',
      shadowColor: 'rgba(0, 0, 0, 0.1)'
    },
    success: {
      background: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)',
      borderColor: '#059669',
      textColor: '#ffffff',
      hoverBackground: 'linear-gradient(135deg, #059669 0%, #047857 50%, #065f46 100%)',
      shadowColor: 'rgba(5, 150, 105, 0.3)'
    },
    warning: {
      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%)',
      borderColor: '#d97706',
      textColor: '#ffffff',
      hoverBackground: 'linear-gradient(135deg, #d97706 0%, #b45309 50%, #92400e 100%)',
      shadowColor: 'rgba(217, 119, 6, 0.3)'
    },
    danger: {
      background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 50%, #b91c1c 100%)',
      borderColor: '#dc2626',
      textColor: '#ffffff',
      hoverBackground: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 50%, #991b1b 100%)',
      shadowColor: 'rgba(220, 38, 38, 0.3)'
    },
    ghost: {
      background: 'transparent',
      borderColor: 'transparent',
      textColor: '#64748b',
      hoverBackground: 'rgba(100, 116, 139, 0.1)',
      shadowColor: 'transparent'
    }
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm font-medium',
    md: 'px-6 py-3 text-base font-medium',
    lg: 'px-8 py-4 text-lg font-medium',
    xl: 'px-12 py-6 text-xl font-medium'
  };

  const currentVariant = variantStyles[variant];
  const baseStyles = cn(
    'relative overflow-hidden rounded-xl border-2 transition-all duration-300 transform-gpu',
    'focus:outline-none focus:ring-4 focus:ring-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'backdrop-blur-sm',
    sizes[size],
    fullWidth && 'w-full',
    className
  );

  const focusRingColor = {
    primary: 'focus:ring-blue-500',
    secondary: 'focus:ring-gray-500',
    success: 'focus:ring-green-500',
    warning: 'focus:ring-yellow-500',
    danger: 'focus:ring-red-500',
    ghost: 'focus:ring-gray-500'
  };

  return (
    <button
      ref={buttonRef}
      className={cn(baseStyles, focusRingColor[variant])}
      style={{
        background: isHovered ? currentVariant.hoverBackground : currentVariant.background,
        borderColor: currentVariant.borderColor,
        color: currentVariant.textColor,
        boxShadow: isHovered ? `0 10px 25px ${currentVariant.shadowColor}` : '0 4px 12px rgba(0, 0, 0, 0.1)',
        transform: isPressed ? 'scale(0.98)' : isHovered ? 'scale(1.02)' : 'scale(1)',
      }}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {/* Subtle gradient overlay */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 50%, rgba(0,0,0,0.1) 100%)',
        }}
      />

      {/* Loading spinner */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div 
            className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"
            style={{ opacity: 0.7 }}
          />
        </div>
      )}

      {/* Button content */}
      <div className={cn('relative z-10 flex items-center justify-center', loading && 'opacity-0')}>
        {icon && iconPosition === 'left' && (
          <span className="mr-2 flex-shrink-0">{icon}</span>
        )}
        
        <span className="truncate">{children}</span>
        
        {icon && iconPosition === 'right' && (
          <span className="ml-2 flex-shrink-0">{icon}</span>
        )}
      </div>

      {/* Ripple effect on click */}
      <div 
        className="absolute inset-0 pointer-events-none rounded-xl"
        style={{
          background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)',
          opacity: isPressed ? 0.5 : 0,
          transform: isPressed ? 'scale(1)' : 'scale(0)',
          transition: 'all 0.3s ease',
        }}
      />

      {/* Professional accent line */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-0.5"
        style={{
          background: `linear-gradient(90deg, transparent, ${currentVariant.textColor}40, transparent)`,
          opacity: isHovered ? 0.6 : 0.3,
        }}
      />
    </button>
  );
};
