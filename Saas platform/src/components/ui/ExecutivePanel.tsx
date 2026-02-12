import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

export interface ExecutivePanelProps {
  children: React.ReactNode;
  variant?: 'dashboard' | 'analytics' | 'reports' | 'executive';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
}

export const ExecutivePanel: React.FC<ExecutivePanelProps> = ({ 
  children, 
  variant = 'dashboard',
  size = 'md',
  animated = true,
  className 
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => setIsHovered(false);

    panel.addEventListener('mouseenter', handleMouseEnter);
    panel.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      panel.removeEventListener('mouseenter', handleMouseEnter);
      panel.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const variantStyles = {
    dashboard: {
      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)',
      borderColor: '#e2e8f0',
      headerBackground: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%)',
      textColor: '#1e293b',
      accentColor: '#3b82f6'
    },
    analytics: {
      background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #bae6fd 100%)',
      borderColor: '#0ea5e9',
      headerBackground: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 50%, #0369a1 100%)',
      textColor: '#0c4a6e',
      accentColor: '#0ea5e9'
    },
    reports: {
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)',
      borderColor: '#10b981',
      headerBackground: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)',
      textColor: '#064e3b',
      accentColor: '#10b981'
    },
    executive: {
      background: 'linear-gradient(135deg, #fafafa 0%, #f4f4f5 50%, #e4e4e7 100%)',
      borderColor: '#71717a',
      headerBackground: 'linear-gradient(135deg, #52525b 0%, #404040 50%, #262626 100%)',
      textColor: '#18181b',
      accentColor: '#52525b'
    }
  };

  const sizes = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10'
  };

  const currentVariant = variantStyles[variant];
  const baseStyles = cn(
    'relative overflow-hidden rounded-2xl border-2 shadow-xl transition-all duration-500 transform-gpu',
    'backdrop-blur-sm',
    sizes[size],
    animated && 'hover:shadow-2xl',
    className
  );

  return (
    <div
      ref={panelRef}
      className={baseStyles}
      style={{
        background: currentVariant.background,
        borderColor: currentVariant.borderColor,
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
        color: currentVariant.textColor,
      }}
    >
      {/* Professional header */}
      <div 
        className="relative overflow-hidden"
        style={{
          background: currentVariant.headerBackground,
          padding: '1rem 1.5rem',
          margin: '-1.5rem -1.5rem 1.5rem -1.5rem',
        }}
      >
        {/* Header gradient overlay */}
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 50%, rgba(0,0,0,0.1) 100%)',
          }}
        />

        {/* Header content */}
        <div className="relative z-10">
          <h3 className="text-xl font-bold text-white capitalize mb-1">
            {variant} Panel
          </h3>
          <p className="text-sm text-white/80">
            Professional {variant} interface
          </p>
        </div>

        {/* Header accent line */}
        <div 
          className="absolute bottom-0 left-0 right-0 h-1"
          style={{
            background: `linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)`,
          }}
        />
      </div>

      {/* Professional grid pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="w-full h-full" style={{
          backgroundImage: 'linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }} />
      </div>

      {/* Hover effect overlay */}
      {animated && isHovered && (
        <div 
          className="absolute inset-0 pointer-events-none rounded-2xl"
          style={{
            background: `linear-gradient(135deg, ${currentVariant.accentColor}10, transparent)`,
            animation: 'panel-glow 2s ease-in-out infinite',
          }}
        />
      )}

      {/* Content area */}
      <div className="relative z-10">
        {children}
      </div>

      {/* Professional footer */}
      <div 
        className="mt-6 pt-4 border-t"
        style={{ borderColor: currentVariant.borderColor }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div 
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: currentVariant.accentColor }}
            />
            <span className="text-xs font-medium" style={{ color: currentVariant.textColor }}>
              Active
            </span>
          </div>
          <span className="text-xs" style={{ color: currentVariant.textColor }}>
            Last updated: {new Date().toLocaleTimeString()}
          </span>
        </div>
      </div>
    </div>
  );
};

// Add custom CSS for animations
const style = document.createElement('style');
style.textContent = `
  @keyframes panel-glow {
    0%, 100% { opacity: 0.1; }
    50% { opacity: 0.2; }
  }
`;
document.head.appendChild(style);
