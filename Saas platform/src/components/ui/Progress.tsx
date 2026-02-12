import React from 'react';
import { cn } from '../../lib/utils';

export interface ProgressProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'error';
  showValue?: boolean;
  label?: string;
  className?: string;
}

export const Progress: React.FC<ProgressProps> = ({ 
  value, 
  max = 100, 
  size = 'md', 
  variant = 'default',
  showValue = false,
  label,
  className 
}) => {
  const percentage = Math.min((value / max) * 100, 100);
  
  const sizes = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  const variants = {
    default: 'bg-gray-200',
    success: 'bg-green-200',
    warning: 'bg-yellow-200',
    error: 'bg-red-200',
  };

  const progressVariants = {
    default: 'bg-primary',
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    error: 'bg-red-500',
  };

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">{label}</span>
          {showValue && (
            <span className="text-sm text-gray-500">{Math.round(percentage)}%</span>
          )}
        </div>
      )}
      <div className="relative">
        <div className={cn('w-full rounded-full overflow-hidden', sizes[size], variants[variant])}>
          <div 
            className={cn(
              'h-full rounded-full transition-all duration-500 ease-out',
              sizes[size],
              progressVariants[variant]
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
        {/* Animated shine effect */}
        <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full animate-pulse"></div>
        </div>
      </div>
    </div>
  );
};
