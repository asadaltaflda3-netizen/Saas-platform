import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

export interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
  blur?: 'sm' | 'md' | 'lg' | 'xl';
  opacity?: number;
  border?: boolean;
  glow?: boolean;
  animated?: boolean;
}

export const GlassPanel: React.FC<GlassPanelProps> = ({ 
  children, 
  className,
  blur = 'md',
  opacity = 0.1,
  border = true,
  glow = false,
  animated = true
}) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!panelRef.current) return;
      const rect = panelRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMousePosition({ x, y });
    };

    const element = panelRef.current;
    if (element && animated) {
      element.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      if (element) {
        element.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [animated]);

  const blurClasses = {
    sm: 'backdrop-blur-sm',
    md: 'backdrop-blur-md',
    lg: 'backdrop-blur-lg',
    xl: 'backdrop-blur-xl'
  };

  const glowStyles = glow ? {
    background: 'radial-gradient(circle at var(--mouse-x, 50%) var(--mouse-y, 50%) at 50% 50%, rgba(147, 51, 234, 0.15) 0%, transparent 70%)',
    boxShadow: '0 0 40px rgba(147, 51, 234, 0.3), inset 0 0 20px rgba(147, 51, 234, 0.2)'
  } : {};

  return (
    <div
      ref={panelRef}
      className={cn(
        'relative rounded-3xl transition-all duration-500',
        blurClasses[blur],
        border && 'border border-white/20',
        glow && 'overflow-hidden',
        className
      )}
      style={{
        backgroundColor: `rgba(255, 255, 255, ${opacity})`,
        '--mouse-x': `${mousePosition.x}px`,
        '--mouse-y': `${mousePosition.y}px`,
        ...glowStyles
      } as React.CSSProperties}
    >
      {/* Animated Border */}
      {animated && (
        <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-60 animate-pulse"></div>
        </div>
      )}
      
      {/* Content */}
      <div className="relative z-10 p-8">
        {children}
      </div>
      
      {/* Corner Decorations */}
      <div className="absolute top-2 right-2 w-4 h-4">
        <div className="w-full h-full border-2 border-white/30 rounded-full animate-pulse"></div>
      </div>
      
      <div className="absolute top-2 left-2 w-4 h-4">
        <div className="w-full h-full border-2 border-white/30 rounded-full animate-ping"></div>
      </div>
      
      <div className="absolute bottom-2 right-2 w-3 h-3">
        <div className="w-full h-full bg-white/40 rounded-full"></div>
      </div>
      
      <div className="absolute bottom-2 left-2 w-3 h-3">
        <div className="w-full h-full bg-white/40 rounded-full"></div>
      </div>
    </div>
  );
};
