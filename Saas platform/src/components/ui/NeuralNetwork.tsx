import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

export interface NeuralNetworkProps {
  children?: React.ReactNode;
  nodeCount?: number;
  connectionDensity?: 'low' | 'medium' | 'high';
  color?: 'blue' | 'purple' | 'green' | 'red';
  animated?: boolean;
  interactive?: boolean;
  className?: string;
}

export const NeuralNetwork: React.FC<NeuralNetworkProps> = ({ 
  children, 
  nodeCount = 20,
  connectionDensity = 'medium',
  color = 'blue',
  animated = true,
  interactive = true,
  className 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [nodes, setNodes] = useState<Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    opacity: number;
    connections: number[];
    pulsePhase: number;
  }>>([]);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const animationRef = useRef<number>();

  const colorSchemes = {
    blue: ['#3B82F6', '#06B6D4', '#4FC3F7', '#29B6F6', '#1E88E5', '#00BCD4'],
    purple: ['#6A0DAD', '#8B008B', '#4B0082', '#9400D3', '#6A0DAD', '#8B008B'],
    green: ['#10B981', '#059669', '#047857', '#065F46', '#10B981', '#059669'],
    red: ['#EF4444', '#DC2626', '#B91C1C', '#991B1B', '#EF4444', '#DC2626']
  };

  const densityMultipliers = {
    low: 0.3,
    medium: 0.5,
    high: 0.8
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

    // Initialize neural network
    const initNetwork = () => {
      const newNodes = [];
      for (let i = 0; i < nodeCount; i++) {
        const angle = (Math.PI * 2 * i) / nodeCount;
        const radius = 100 + Math.random() * 200;
        const x = canvas.width / 2 + Math.cos(angle) * radius;
        const y = canvas.height / 2 + Math.sin(angle) * radius;
        
        const connections = [];
        const connectionCount = Math.floor(Math.random() * 4) + 1;
        for (let j = 0; j < connectionCount; j++) {
          connections.push(Math.floor(Math.random() * nodeCount));
        }
        
        newNodes.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: 3 + Math.random() * 7,
          color: colorSchemes[color][Math.floor(Math.random() * colorSchemes[color].length)],
          opacity: 0.6 + Math.random() * 0.4,
          connections,
          pulsePhase: Math.random() * Math.PI * 2
        });
      }
      setNodes(newNodes);
    };

    initNetwork();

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

      // Update and draw nodes
      const updatedNodes = nodes.map((node, index) => {
        let { x, y, vx, vy, size, color, opacity, connections, pulsePhase } = node;

        // Mouse interaction
        if (interactive) {
          const dx = mousePosition.x - x;
          const dy = mousePosition.y - y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 150) {
            // Attract to mouse
            const force = (150 - distance) / 150;
            vx += (dx / distance) * force * 0.1;
            vy += (dy / distance) * force * 0.1;
          }
        }

        // Update position
        x += vx;
        y += vy;

        // Soft boundaries
        if (x <= size || x >= canvas.width - size) {
          vx = -vx * 0.8;
          x = x <= size ? size : canvas.width - size;
        }
        if (y <= size || y >= canvas.height - size) {
          vy = -vy * 0.8;
          y = y <= size ? size : canvas.height - size;
        }

        // Update pulse phase
        pulsePhase += 0.05;

        return { x, y, vx, vy, size, color, opacity, connections, pulsePhase };
      });

      // Draw connections
      updatedNodes.forEach((node, index) => {
        node.connections.forEach(targetIndex => {
          if (targetIndex < updatedNodes.length) {
            const targetNode = updatedNodes[targetIndex];
            const dx = targetNode.x - node.x;
            const dy = targetNode.y - node.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 300) {
              const opacity = Math.max(0, 1 - distance / 300) * 0.3;
              
              // Draw connection
              ctx.save();
              ctx.strokeStyle = node.color;
              ctx.globalAlpha = opacity;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(node.x, node.y);
              
              // Add curve to connection
              const midX = (node.x + targetNode.x) / 2;
              const midY = (node.y + targetNode.y) / 2;
              const curveX = midX + Math.sin(Date.now() * 0.001 + index) * 20;
              const curveY = midY + Math.cos(Date.now() * 0.001 + index) * 20;
              
              ctx.quadraticCurveTo(curveX, curveY, targetNode.x, targetNode.y);
              ctx.stroke();
              
              // Draw data packet
              if (animated && Math.random() > 0.98) {
                const packetX = node.x + (targetNode.x - node.x) * Math.random();
                const packetY = node.y + (targetNode.y - node.y) * Math.random();
                
                ctx.fillStyle = '#FFFFFF';
                ctx.globalAlpha = 0.8;
                ctx.beginPath();
                ctx.arc(packetX, packetY, 2, 0, Math.PI * 2);
                ctx.fill();
              }
              
              ctx.restore();
            }
          }
        });
      });

      // Draw nodes
      updatedNodes.forEach((node, index) => {
        const { x, y, size, color, opacity, pulsePhase } = node;
        
        // Draw node glow
        ctx.save();
        ctx.globalAlpha = opacity * 0.3;
        ctx.fillStyle = color;
        ctx.shadowBlur = 20;
        ctx.shadowColor = color;
        
        const glowSize = size + Math.sin(pulsePhase) * 3;
        ctx.beginPath();
        ctx.arc(x, y, glowSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw node core
        ctx.globalAlpha = opacity;
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(x, y, size / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw node ring
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = opacity * 0.6;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.restore();
      });

      setNodes(updatedNodes);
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
  }, [nodeCount, connectionDensity, color, animated, interactive]);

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
