import React from 'react';
import { Card } from './Card';
import { Badge } from './Badge';
import { cn } from '../../lib/utils';

export interface StatsCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: 'increase' | 'decrease';
  };
  icon: React.ReactNode;
  variant?: 'default' | 'gradient';
  className?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  change, 
  icon, 
  variant = 'default',
  className 
}) => {
  const cardStyles = cn(
    'relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1',
    variant === 'gradient' 
      ? 'bg-gradient-to-br from-primary via-primary/600 to-primary/800 text-white border-0'
      : ''
  );

  const changeColor = change?.type === 'increase' ? 'text-green-600' : 'text-red-600';
  const changeIcon = change?.type === 'increase' ? '↑' : '↓';

  return (
    <Card variant={variant === 'gradient' ? 'default' : 'elevated'} className={cn(cardStyles, className)}>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={cn(
              'p-3 rounded-xl flex items-center justify-center',
              variant === 'gradient' ? 'bg-white/20' : 'bg-primary/10'
            )}>
              {icon}
            </div>
            <div>
              <h3 className={cn(
                'text-sm font-medium',
                variant === 'gradient' ? 'text-white/80' : 'text-gray-600'
              )}>
                {title}
              </h3>
              <div className={cn(
                'text-2xl font-bold',
                variant === 'gradient' ? 'text-white' : 'text-gray-900'
              )}>
                {value}
              </div>
            </div>
          </div>
          
          {change && (
            <div className="text-right">
              <Badge 
                variant={change.type === 'increase' ? 'success' : 'error'}
                size="sm"
                className="flex items-center space-x-1"
              >
                <span>{changeIcon}</span>
                <span>{Math.abs(change.value)}%</span>
              </Badge>
            </div>
          )}
        </div>
        
        {/* Decorative elements */}
        {variant === 'gradient' && (
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -translate-y-16 translate-x-16"></div>
        )}
      </div>
    </Card>
  );
};
