import React from 'react';
import { cn } from '../../lib/utils';

export interface AvatarProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  name?: string;
  className?: string;
  fallback?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ 
  src, 
  alt, 
  size = 'md', 
  name, 
  className,
  fallback = 'U'
}) => {
  const sizes = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl',
    '2xl': 'w-20 h-20 text-2xl',
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  };

  const avatarContent = src ? (
    <img 
      src={src} 
      alt={alt || name || 'Avatar'} 
      className="w-full h-full object-cover rounded-full"
    />
  ) : (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary to-primary/600 text-white font-semibold rounded-full">
      {name ? getInitials(name) : fallback}
    </div>
  );

  return (
    <div className={cn('relative inline-flex items-center justify-center', sizes[size], className)}>
      {avatarContent}
      {/* Online indicator */}
      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
    </div>
  );
};
