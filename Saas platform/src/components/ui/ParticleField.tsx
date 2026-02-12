import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

export interface ParticleFieldProps {
  children?: React.ReactNode;
  particleCount?: number;
  particleColor?: 'blue' | 'gold' | 'purple' | 'rainbow' | 'white';
  particleSize?: 'sm' | 'md' | 'lg';
  speed?: 'slow' | 'medium' | 'fast';
  interactive?: boolean;
  className?: string;
}

export const ParticleField: React.FC<ParticleFieldProps> = ({ 
  children, 
  particleCount = 50,
  particleColor = 'blue',
  particleSize = 'md',
  speed = 'medium',
  interactive = true,
  className 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [particles, setParticles] = useState<Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    opacity: number;
    life: number;
  }>>([]);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const animationRef = useRef<number>();

  const particleColors = {
    blue: ['#3B82F6', '#06B6D4', '#4FC3F7', '#29B6F6', '#1E88E5', '#00BCD4'],
    gold: ['#FFD700', '#FFA500', '#FF8C00', '#FFD700', '#FFED4E', '#FFF8DC'],
    purple: ['#6A0DAD', '#8B008B', '#4B0082', '#9400D3', '#6A0DAD', '#8B008B'],
    rainbow: ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#9400D3', '#FF1493'],
    white: ['#FFFFFF', '#F0F0F0', '#E0E0E0', '#D0D0D0', '#C0C0C0', '#B0B0B0']
  };

  const particleSizes = {
    sm: { min: 1, max: 3 },
    md: { min: 2, max: 6 },
    lg: { min: 3, max: 10 }
  };

  const speedMultipliers = {
    slow: 0.5,
    medium: 1,
    fast: 2
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize particles
    const initParticles = () => {
      const newParticles = [];
      for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount;
        const velocity = 1 + Math.random() * 2;
        newParticles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity,
          size: particleSizes[particleSize].min + Math.random() * (particleSizes[particleSize].max - particleSizes[particleSize].min),
          color: particleColors[particleColor][Math.floor(Math.random() * particleColors[particleColor].length)],
          opacity: 1,
          life: 100
        });
      }
      setParticles(newParticles);
    };

    initParticles();

    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive) return;
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    if (interactive) {
      canvas.addEventListener('mousemove', handleMouseMove);
    }

    const animate = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update and draw particles
      const updatedParticles = particles.map(particle => {
        let { x, y, vx, vy, size, color, opacity, life } = particle;

        // Mouse interaction
        if (interactive) {
          const dx = mousePosition.x - x;
          const dy = mousePosition.y - y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 100) {
            // Repel from mouse
            const force = (100 - distance) / 100;
            vx += (dx / distance) * force * 0.5;
            vy += (dy / distance) * force * 0.5;
          }
        }

        // Update position
        x += vx * speedMultipliers[speed];
        y += vy * speedMultipliers[speed];

        // Bounce off walls
        if (x <= size || x >= canvas.width - size) {
          vx = -vx * 0.8;
          x = x <= size ? size : canvas.width - size;
        }
        if (y <= size || y >= canvas.height - size) {
          vy = -vy * 0.8;
          y = y <= size ? size : canvas.height - size;
        }

        // Update life and opacity
        life -= 0.5;
        opacity = Math.max(0, life / 100);

        return { x, y, vx, vy, size, color, opacity, life };
      }).filter(particle => particle.life > 0);

      // Draw particles
      updatedParticles.forEach(particle => {
        ctx.save();
        ctx.globalAlpha = particle.opacity;
        ctx.fillStyle = particle.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = particle.color;
        
        // Draw particle
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw connections between nearby particles
        updatedParticles.forEach(otherParticle => {
          const dx = particle.x - otherParticle.x;
          const dy = particle.y - otherParticle.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 100 && distance > 0 && particle !== otherParticle) {
            ctx.strokeStyle = particle.color;
            ctx.globalAlpha = Math.min(particle.opacity, otherParticle.opacity) * 0.2;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(otherParticle.x, otherParticle.y);
            ctx.stroke();
          }
        });
        
        ctx.restore();
      });

      setParticles(updatedParticles);
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
      if (interactive) {
        canvas.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [particleCount, particleColor, particleSize, speed, interactive]);

  const baseClasses = cn(
    'fixed inset-0 pointer-events-none',
    className
  );

  return (
    <div className={baseClasses}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ mixBlendMode: 'screen' }}
      />
      <div className="relative z-10 pointer-events-auto">
        {children}
      </div>
    </div>
  );
};
