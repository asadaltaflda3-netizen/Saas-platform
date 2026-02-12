import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

export interface AnimatedBackgroundProps {
  children: React.ReactNode;
  variant?: 'gradient' | 'particles' | 'waves' | 'matrix' | 'aurora';
  className?: string;
}

export const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({ 
  children, 
  variant = 'gradient',
  className 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let time = 0;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animations = {
      gradient: () => {
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        const hue = (time * 0.01) % 360;
        gradient.addColorStop(0, `hsla(${hue}, 70%, 50%, 0.8)`);
        gradient.addColorStop(0.5, `hsla(${hue + 60}, 70%, 50%, 0.6)`);
        gradient.addColorStop(1, `hsla(${hue + 120}, 70%, 50%, 0.8)`);
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      },
      particles: () => {
        ctx.fillStyle = 'rgba(10, 10, 30, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        const particles = 50;
        for (let i = 0; i < particles; i++) {
          const x = (Math.sin(time * 0.001 + i * 0.5) + 1) * canvas.width / 2 + canvas.width / 2;
          const y = (Math.cos(time * 0.001 + i * 0.5) + 1) * canvas.height / 2 + canvas.height / 2;
          const size = Math.sin(time * 0.001 + i) * 2 + 1;
          const opacity = Math.sin(time * 0.001 + i * 0.5) * 0.5 + 0.5;
          
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(100, 200, 255, ${opacity})`;
          ctx.fill();
        }
      },
      waves: () => {
        ctx.fillStyle = 'rgba(20, 30, 60, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(100, 200, 255, ${0.1 - i * 0.02})`;
          ctx.lineWidth = 2;
          
          for (let x = 0; x < canvas.width; x += 10) {
            const y = canvas.height / 2 + 
                     Math.sin((x + time) * 0.01 + i * 0.5) * 30 * 
                     Math.sin((x + time) * 0.01) * 0.2) * 50;
            ctx.moveTo(x, y);
          }
          ctx.stroke();
        }
      },
      matrix: () => {
        ctx.fillStyle = 'rgba(0, 255, 0, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        const fontSize = 14;
        const columns = Math.floor(canvas.width / fontSize);
        const rows = Math.floor(canvas.height / fontSize);
        
        ctx.font = `${fontSize}px monospace`;
        ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
        
        for (let i = 0; i < rows; i++) {
          for (let j = 0; j < columns; j++) {
            if (Math.random() > 0.98) {
              ctx.fillStyle = 'rgba(0, 255, 0, 0.8)';
              ctx.fillText('1', j * fontSize, i * fontSize);
            }
          }
        }
      },
      aurora: () => {
        const gradient = ctx.createRadialGradient(
          canvas.width / 2, 
          canvas.height / 2, 
          0, 
          canvas.width
        );
        
        const hue = (time * 0.02) % 360;
        gradient.addColorStop(0, `hsla(${hue}, 100%, 50%, 0)`);
        gradient.addColorStop(0.3, `hsla(${hue}, 80%, 50%, 0.3)`);
        gradient.addColorStop(0.6, `hsla(${hue}, 60%, 50%, 0.1)`);
        gradient.addColorStop(1, `hsla(${hue}, 40%, 50%, 0)`);
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Add aurora waves
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.strokeStyle = `hsla(${hue + i * 120}, 70%, 50%, ${0.2 - i * 0.05})`;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.3 - i * 0.1;
          
          for (let x = 0; x < canvas.width; x += 5) {
            const y = canvas.height / 2 + 
                     Math.sin((x + time * 2 + i * 1000) * 0.003) * 100 * 
                     Math.cos((x + time * 2 + i * 1000) * 0.001) * 50;
            ctx.moveTo(x, y);
          }
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    };

    const animate = () => {
      time += 1;
      animations[variant]();
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [variant]);

  const backgroundClasses = cn(
    'fixed inset-0 overflow-hidden pointer-events-none',
    variant === 'gradient' && 'bg-gradient-to-br from-blue-900 via-purple-900 to-pink-900',
    variant === 'particles' && 'bg-slate-900',
    variant === 'waves' && 'bg-indigo-900',
    variant === 'matrix' && 'bg-black',
    variant === 'aurora' && 'bg-gradient-to-b from-green-900 via-blue-900 to-purple-900',
    className
  );

  return (
    <div className={backgroundClasses}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ mixBlendMode: variant === 'particles' ? 'screen' : 'normal' }}
      />
      <div className="relative z-10 pointer-events-auto">
        {children}
      </div>
    </div>
  );
};
