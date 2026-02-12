import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

export interface OverflowMenuProps {
  children: React.ReactNode;
  trigger?: React.ReactNode;
  position?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
  variant?: 'default' | 'glass' | 'neon' | 'cyberpunk';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export interface MenuItemProps {
  children: React.ReactNode;
  icon?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
  onClick?: () => void;
  variant?: 'default' | 'danger' | 'success';
}

const MenuItem: React.FC<MenuItemProps> = ({ 
  children, 
  icon, 
  badge, 
  disabled = false, 
  onClick,
  variant = 'default'
}) => {
  const variantStyles = {
    default: 'hover:bg-gray-100 text-gray-900',
    danger: 'hover:bg-red-100 text-red-900',
    success: 'hover:bg-green-100 text-green-900'
  };

  return (
    <button
      className={cn(
        'w-full text-left px-4 py-2 text-sm font-medium transition-colors duration-200',
        'flex items-center justify-between',
        disabled && 'opacity-50 cursor-not-allowed',
        !disabled && variantStyles[variant]
      )}
      onClick={onClick}
      disabled={disabled}
    >
      <div className="flex items-center">
        {icon && <span className="mr-3">{icon}</span>}
        <span>{children}</span>
      </div>
      {badge && (
        <span className={cn(
          'ml-2 px-2 py-0.5 text-xs font-bold rounded-full',
          variant === 'danger' ? 'bg-red-500 text-white' : 'bg-gray-500 text-white'
        )}>
          {badge}
        </span>
      )}
    </button>
  );
};

export const OverflowMenu: React.FC<OverflowMenuProps> = ({ 
  children, 
  trigger,
  position = 'bottom-left',
  variant = 'default',
  size = 'md',
  className 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node) && 
          triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const positionStyles = {
    'bottom-left': 'top-full left-0 mt-1',
    'bottom-right': 'top-full right-0 mt-1',
    'top-left': 'bottom-full left-0 mb-1',
    'top-right': 'bottom-full right-0 mb-1'
  };

  const sizes = {
    sm: 'w-48',
    md: 'w-64',
    lg: 'w-80'
  };

  const variantStyles = {
    default: 'bg-white border border-gray-200 shadow-lg',
    glass: 'bg-white/10 backdrop-blur-md border border-white/20 shadow-xl',
    neon: 'bg-black border-cyan-500 shadow-lg shadow-cyan-500/50',
    cyberpunk: 'bg-gray-900 border-gray-700 shadow-lg shadow-gray-700/50'
  };

  const baseStyles = cn(
    'relative inline-block',
    className
  );

  const menuStyles = cn(
    'absolute z-50 rounded-lg overflow-hidden',
    sizes[size],
    variantStyles[variant],
    'transform transition-all duration-200',
    isOpen ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible',
    positionStyles[position]
  );

  const triggerStyles = cn(
    'inline-flex items-center justify-center cursor-pointer transition-colors duration-200',
    variant === 'default' && 'hover:text-gray-900',
    variant === 'glass' && 'hover:text-gray-900',
    variant === 'neon' && 'hover:text-cyan-400',
    variant === 'cyberpunk' && 'hover:text-cyan-400'
  );

  return (
    <div className={baseStyles}>
      {/* Trigger */}
      <div
        ref={triggerRef}
        className={triggerStyles}
        onClick={() => setIsOpen(!isOpen)}
      >
        {trigger || (
          <button className="p-2 rounded-lg hover:bg-gray-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}
      </div>

      {/* Menu */}
      <div
        ref={menuRef}
        className={menuStyles}
      >
        {/* Backdrop */}
        {isOpen && (
          <div 
            className="fixed inset-0 bg-black/20 z-40"
            onClick={() => setIsOpen(false)}
          />
        )}

        {/* Menu Content */}
        <div className="py-1">
          {React.Children.map(children, (child, index) => (
            <div key={index} className="border-b border-gray-100 last:border-b-0">
              {child}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
