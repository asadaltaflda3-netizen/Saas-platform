import React, { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';

export interface NeonTextProps {
  children: React.ReactNode;
  color?: 'blue' | 'pink' | 'green' | 'yellow' | 'purple' | 'cyan';
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl';
  animated?: boolean;
  pulse?: boolean;
  glow?: boolean;
  className?: string;
}

export const NeonText: React.FC<NeonTextProps> = ({ 
  children, 
  color = 'blue',
  size = 'md',
  animated = true,
  pulse = false,
  glow = true,
  className 
}) => {
  const [text, setText] = useState('');
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (typeof children === 'string') {
      setText(children);
    }
  }, [children]);

  const colorClasses = {
    blue: 'text-blue-400',
    pink: 'text-pink-400',
    green: 'text-green-400',
    yellow: 'text-yellow-400',
    purple: 'text-purple-400',
    cyan: 'text-cyan-400'
  };

  const glowColors = {
    blue: 'drop-shadow-[0_0_20px_rgba(59,130,246,0.8),0_0_40px_rgba(59,130,246,0.6),0_0_60px_rgba(59,130,246,0.4)]',
    pink: 'drop-shadow-[0_0_20px_rgba(236,72,153,0.8),0_0_40px_rgba(236,72,153,0.6),0_0_60px_rgba(236,72,153,0.4)]',
    green: 'drop-shadow-[0_0_20px_rgba(34,197,94,0.8),0_0_40px_rgba(34,197,94,0.6),0_0_60px_rgba(34,197,94,0.4)]',
    yellow: 'drop-shadow-[0_0_20px_rgba(250,204,21,0.8),0_0_40px_rgba(250,204,21,0.6),0_0_60px_rgba(250,204,21,0.4)]',
    purple: 'drop-shadow-[0_0_20px_rgba(147,51,234,0.8),0_0_40px_rgba(147,51,234,0.6),0_0_60px_rgba(147,51,234,0.4)]',
    cyan: 'drop-shadow-[0_0_20px_rgba(6,182,212,0.8),0_0_40px_rgba(6,182,212,0.6),0_0_60px_rgba(6,182,212,0.4)]'
  };

  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
    '2xl': 'text-5xl',
    '4xl': 'text-6xl'
  };

  return (
    <div 
      className={cn(
        'relative inline-block font-bold transition-all duration-300',
        colorClasses[color],
        sizeClasses[size],
        animated && 'transform hover:scale-105',
        pulse && 'animate-pulse',
        glow && glowColors[color],
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Text Content */}
      <span className="relative z-10">
        {typeof children === 'string' ? children : text}
      </span>
      
      {/* Animated Glow Effect */}
      {glow && animated && (
        <div className="absolute inset-0 pointer-events-none">
          <div className={cn(
            'absolute inset-0 blur-xl opacity-75 animate-pulse',
            isHovered && 'opacity-100'
          )}>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
          </div>
        </div>
      )}
      
      {/* Scanning Line Effect */}
      {animated && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-current to-transparent opacity-60 animate-pulse"></div>
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-current to-transparent opacity-60 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-current to-transparent opacity-60 animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
      )}
      
      {/* Particle Effects */}
      {animated && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-current rounded-full opacity-60"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animation: `twinkle ${2 + Math.random() * 3}s infinite`,
              }}
            />
          ))}
        </div>
      )}
      
      {/* Flicker Effect */}
      {animated && Math.random() > 0.95 && (
        <div className="absolute inset-0 bg-white opacity-10 animate-pulse pointer-events-none"></div>
      )}
    </div>
  );
};

// Add custom CSS for animations
const style = document.createElement('style');
style.textContent = `
  @keyframes twinkle {
    0%, 100% { opacity: 0; transform: scale(0); }
    50% { opacity: 1; transform: scale(1); }
  }
  
  @keyframes scan {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
  
  .animate-scan {
    animation: scan 2s linear infinite;
  }
`;
document.head.appendChild(style);
