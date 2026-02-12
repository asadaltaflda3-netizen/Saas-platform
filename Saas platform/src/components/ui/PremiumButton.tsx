import React, { useState } from 'react';
import { cn } from '../../lib/utils';

export interface PremiumButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'luxury' | 'neon' | 'glass';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  ripple?: boolean;
  glow?: boolean;
  className?: string;
  onClick?: () => void;
}

export const PremiumButton: React.FC<PremiumButtonProps> = ({ 
  children, 
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  ripple = true,
  glow = false,
  className,
  onClick
}) => {
  const [ripples, setRipples] = useState<Array<{id: number, x: number, y: number}>>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) return;
    
    // Create ripple effect
    if (ripple) {
      const button = e.currentTarget;
      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const newRipple = {
        id: Date.now(),
        x,
        y
      };
      
      setRipples(prev => [...prev, newRipple]);
      
      // Remove ripple after animation
      setTimeout(() => {
        setRipples(prev => prev.filter(r => r.id !== newRipple.id));
      }, 600);
    }
    
    onClick?.();
  };

  const baseStyles = cn(
    'relative overflow-hidden font-medium rounded-2xl transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-offset-2 transform-gpu',
    'disabled:cursor-not-allowed disabled:opacity-50',
    loading && 'cursor-wait'
  );

  const variants = {
    primary: cn(
      'bg-gradient-to-r from-blue-600 via-blue-500 to-blue-700 text-white border-0',
      'hover:from-blue-700 hover:via-blue-600 hover:to-blue-800 hover:shadow-2xl hover:-translate-y-1',
      'focus:ring-blue-500/50'
    ),
    secondary: cn(
      'bg-gradient-to-r from-gray-600 via-gray-500 to-gray-700 text-white border-0',
      'hover:from-gray-700 hover:via-gray-600 hover:to-gray-800 hover:shadow-2xl hover:-translate-y-1',
      'focus:ring-gray-500/50'
    ),
    luxury: cn(
      'bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-700 text-white border-0',
      'hover:from-amber-700 hover:via-yellow-600 hover:to-amber-800 hover:shadow-2xl hover:-translate-y-1',
      'focus:ring-amber-500/50',
      'before:absolute before:inset-0 before:bg-gradient-to-r before:from-amber-400 before:to-transparent before:opacity-20 before:blur-sm before:content-[""] before:rounded-2xl'
    ),
    neon: cn(
      'bg-gradient-to-r from-purple-600 via-pink-500 to-red-600 text-white border-0',
      'hover:from-purple-700 hover:via-pink-600 hover:to-red-700 hover:shadow-2xl hover:-translate-y-1',
      'focus:ring-purple-500/50',
      'shadow-[0_0_30px_rgba(147,51,234,0.5),0_0_60px_rgba(147,51,234,0.3)]'
    ),
    glass: cn(
      'bg-white/10 backdrop-blur-md border border-white/20 text-gray-800',
      'hover:bg-white/20 hover:border-white/30 hover:shadow-2xl hover:-translate-y-1',
      'focus:ring-white/50'
    )
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
    xl: 'px-12 py-6 text-xl'
  };

  const glowEffect = glow ? 'shadow-[0_0_40px_rgba(59,130,246,0.5),0_0_80px_rgba(59,130,246,0.3)]' : '';

  return (
    <button
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        glowEffect,
        className
      )}
      disabled={disabled || loading}
      onClick={handleClick}
    >
      {/* Ripple Effects */}
      {ripples.map(ripple => (
        <span
          key={ripple.id}
          className="absolute bg-white/30 rounded-full animate-ping pointer-events-none"
          style={{
            left: ripple.x,
            top: ripple.y,
            width: '20px',
            height: '20px',
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
      
      {/* Button Content */}
      <span className="relative z-10 flex items-center justify-center">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-white/30 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        
        <div className={cn('flex items-center', loading && 'opacity-0')}>
          {icon && iconPosition === 'left' && (
            <span className="mr-3">{icon}</span>
          )}
          
          <span className="font-semibold">{children}</span>
          
          {icon && iconPosition === 'right' && (
            <span className="ml-3">{icon}</span>
          )}
        </div>
      </span>
      
      {/* Shine Effect */}
      <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
      </div>
    </button>
  );
};
