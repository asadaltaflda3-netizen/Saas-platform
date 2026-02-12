import React from 'react';
import { cn } from '../../lib/utils';

export interface LoadingSkeletonProps {
  className?: string;
  lines?: number;
  height?: string;
  width?: string;
  variant?: 'text' | 'rectangular' | 'circular';
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ 
  className, 
  lines = 3, 
  height = 'h-4', 
  width = 'w-full',
  variant = 'rectangular'
}) => {
  if (variant === 'circular') {
    return (
      <div className={cn('animate-pulse', className)}>
        <div className={cn('rounded-full bg-gray-200', height, width)}></div>
      </div>
    );
  }

  if (variant === 'text') {
    return (
      <div className={cn('animate-pulse space-y-2', className)}>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
      </div>
    );
  }

  return (
    <div className={cn('animate-pulse space-y-3', className)}>
      {Array.from({ length: lines }).map((_, index) => (
        <div key={index} className={cn('bg-gray-200 rounded', height, width)}></div>
      ))}
    </div>
  );
};

export const CardSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('bg-white rounded-xl p-6 shadow-sm', className)}>
    <div className="space-y-4">
      <LoadingSkeleton width="w-1/3" height="h-6" />
      <LoadingSkeleton lines={2} height="h-4" />
      <LoadingSkeleton width="w-2/3" height="h-4" />
    </div>
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number; className?: string }> = ({ 
  rows = 5, 
  className 
}) => (
  <div className={cn('space-y-4', className)}>
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="bg-white rounded-xl p-4 shadow-sm">
        <div className="space-y-3">
          <LoadingSkeleton width="w-full" height="h-5" />
          <LoadingSkeleton width="w-full" height="h-4" />
          <LoadingSkeleton width="w-3/4" height="h-4" />
        </div>
      </div>
    ))}
  </div>
);
