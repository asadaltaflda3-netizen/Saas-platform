import React, { useState } from 'react';
import { cn } from '../../lib/utils';

export interface ColorPaletteProps {
  variant?: 'default' | 'glass' | 'neon' | 'cyberpunk' | 'luxury';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ColorPalette: React.FC<ColorPaletteProps> = ({ 
  variant = 'default',
  size = 'md',
  className 
}) => {
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const colorPalettes = {
    default: [
      { name: 'Primary Blue', value: '#3B82F6', rgb: 'rgb(59, 130, 246)' },
      { name: 'Primary Purple', value: '#8B5CF6', rgb: 'rgb(139, 92, 246)' },
      { name: 'Accent Pink', value: '#EC4899', rgb: 'rgb(236, 72, 153)' },
      { name: 'Success Green', value: '#10B981', rgb: 'rgb(16, 185, 129)' },
      { name: 'Warning Yellow', value: '#F59E0B', rgb: 'rgb(245, 158, 11)' },
      { name: 'Error Red', value: '#EF4444', rgb: 'rgb(239, 68, 68)' },
      { name: 'Gray 500', value: '#6B7280', rgb: 'rgb(107, 114, 128)' },
      { name: 'Gray 300', value: '#D1D5DB', rgb: 'rgb(209, 213, 219)' },
    ],
    glass: [
      { name: 'Glass Blue', value: 'rgba(59, 130, 246, 0.8)', rgb: 'rgba(59, 130, 246, 0.8)' },
      { name: 'Glass Purple', value: 'rgba(139, 92, 246, 0.8)', rgb: 'rgba(139, 92, 246, 0.8)' },
      { name: 'Glass Pink', value: 'rgba(236, 72, 153, 0.8)', rgb: 'rgba(236, 72, 153, 0.8)' },
      { name: 'Glass Green', value: 'rgba(16, 185, 129, 0.8)', rgb: 'rgba(16, 185, 129, 0.8)' },
      { name: 'Glass Yellow', value: 'rgba(245, 158, 11, 0.8)', rgb: 'rgba(245, 158, 11, 0.8)' },
      { name: 'Glass Red', value: 'rgba(239, 68, 68, 0.8)', rgb: 'rgba(239, 68, 68, 0.8)' },
    ],
    neon: [
      { name: 'Neon Cyan', value: '#00FFFF', rgb: 'rgb(0, 255, 255)' },
      { name: 'Neon Pink', value: '#FF1493', rgb: 'rgb(255, 20, 147)' },
      { name: 'Neon Purple', value: '#9400D3', rgb: 'rgb(148, 0, 211)' },
      { name: 'Neon Green', value: '#00FF00', rgb: 'rgb(0, 255, 0)' },
      { name: 'Neon Yellow', value: '#FFFF00', rgb: 'rgb(255, 255, 0)' },
      { name: 'Neon Orange', value: '#FF6B35', rgb: 'rgb(255, 107, 53)' },
    ],
    cyberpunk: [
      { name: 'Cyber Cyan', value: '#00FFFF', rgb: 'rgb(0, 255, 255)' },
      { name: 'Matrix Green', value: '#00FF00', rgb: 'rgb(0, 255, 0)' },
      { name: 'Terminal Green', value: '#00FF41', rgb: 'rgb(0, 255, 65)' },
      { name: 'Neural Purple', value: '#FF00FF', rgb: 'rgb(255, 0, 255)' },
      { name: 'Data Blue', value: '#00BFFF', rgb: 'rgb(0, 191, 255)' },
      { name: 'Alert Red', value: '#FF0000', rgb: 'rgb(255, 0, 0)' },
    ],
    luxury: [
      { name: 'Luxury Gold', value: '#FFD700', rgb: 'rgb(255, 215, 0)' },
      { name: 'Platinum Silver', value: '#E5E4E2', rgb: 'rgb(229, 228, 226)' },
      { name: 'Diamond Blue', value: '#00BCD4', rgb: 'rgb(0, 188, 212)' },
      { name: 'Crystal Purple', value: '#9333EA', rgb: 'rgb(147, 51, 234)' },
      { name: 'Obsidian Black', value: '#1F2937', rgb: 'rgb(31, 41, 55)' },
    ]
  };

  const currentPalette = colorPalettes[variant];

  const sizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10'
  };

  const baseStyles = cn(
    'p-4 rounded-xl border border-gray-200 shadow-sm',
    variant === 'glass' && 'bg-white/10 backdrop-blur-md border-white/20',
    variant === 'neon' && 'bg-black border-gray-800',
    variant === 'cyberpunk' && 'bg-gray-900 border-gray-700',
    variant === 'luxury' && 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-300',
    className
  );

  return (
    <div className={baseStyles}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-3 capitalize">
          {variant} Color Palette
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
          {currentPalette.map((color, index) => (
            <div
              key={index}
              className={cn(
                'relative group cursor-pointer transition-all duration-200 hover:scale-110',
                variant === 'glass' && 'hover:bg-white/20',
                variant === 'neon' && 'hover:bg-gray-800',
                variant === 'cyberpunk' && 'hover:bg-gray-800',
                variant === 'luxury' && 'hover:shadow-lg'
              )}
              onClick={() => setSelectedColor(color.value)}
              title={color.name}
            >
              {/* Color preview */}
              <div
                className={cn(
                  'w-full h-12 rounded-lg border-2 border-gray-300 mb-2 transition-all duration-200',
                  variant === 'glass' && 'border-white/30 bg-white/5',
                  variant === 'neon' && 'border-gray-700 bg-gray-900',
                  variant === 'cyberpunk' && 'border-gray-700 bg-gray-900',
                  variant === 'luxury' && 'border-gray-400 bg-white'
                )}
                style={{
                  backgroundColor: color.value,
                  boxShadow: variant === 'neon' ? `0 0 20px ${color.value}` : 
                           variant === 'cyberpunk' ? `0 0 15px ${color.value}` : 
                           variant === 'luxury' ? `0 4px 12px rgba(0,0,0,0.1)` : 'none'
                }}
              >
                {/* Glow effect for neon colors */}
                {(variant === 'neon' || variant === 'cyberpunk') && (
                  <div 
                    className="absolute inset-0 rounded-lg opacity-60"
                    style={{
                      backgroundColor: color.value,
                      filter: 'blur(4px)',
                      animation: 'neon-glow 2s ease-in-out infinite'
                    }}
                  />
                )}
              </div>

              {/* Color name */}
              <div className="text-xs text-center font-medium text-gray-700 dark:text-gray-300">
                {color.name}
              </div>

              {/* Color value */}
              <div className="text-xs text-center font-mono text-gray-500 dark:text-gray-400">
                {color.value}
              </div>

              {/* RGB values */}
              <div className="text-xs text-center font-mono text-gray-400 dark:text-gray-500">
                {color.rgb}
              </div>

              {/* Selection indicator */}
              {selectedColor === color.value && (
                <div className="absolute top-0 right-0 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 9" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Selected color display */}
        {selectedColor && (
          <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Selected Color</p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{selectedColor}</p>
              </div>
              <div
                className="w-16 h-16 rounded-lg border-2 border-gray-300"
                style={{ backgroundColor: selectedColor }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Color combinations */}
      <div className="mt-6">
        <h4 className="text-md font-semibold text-gray-900 mb-3">Popular Combinations</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {variant === 'default' && (
            <>
              <div className="p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg text-white">
                <p className="font-semibold">Blue to Purple</p>
                <p className="text-sm opacity-80">#3B82F6 → #8B5CF6</p>
              </div>
              <div className="p-4 bg-gradient-to-r from-green-500 to-teal-600 rounded-lg text-white">
                <p className="font-semibold">Green to Teal</p>
                <p className="text-sm opacity-80">#10B981 → #14B8A6</p>
              </div>
            </>
          )}
          {variant === 'glass' && (
            <>
              <div className="p-4 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg">
                <p className="font-semibold text-gray-900">Glass Blue</p>
                <p className="text-sm text-gray-600">rgba(59, 130, 246, 0.8)</p>
              </div>
              <div className="p-4 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg">
                <p className="font-semibold text-gray-900">Glass Purple</p>
                <p className="text-sm text-gray-600">rgba(139, 92, 246, 0.8)</p>
              </div>
            </>
          )}
          {variant === 'neon' && (
            <>
              <div className="p-4 bg-black border border-cyan-500 rounded-lg text-cyan-400">
                <p className="font-semibold">Neon Cyan</p>
                <p className="text-sm">#00FFFF</p>
              </div>
              <div className="p-4 bg-black border border-pink-500 rounded-lg text-pink-400">
                <p className="font-semibold">Neon Pink</p>
                <p className="text-sm">#FF1493</p>
              </div>
            </>
          )}
          {variant === 'cyberpunk' && (
            <>
              <div className="p-4 bg-gray-900 border border-green-500 rounded-lg text-green-400">
                <p className="font-semibold">Matrix Green</p>
                <p className="text-sm">#00FF00</p>
              </div>
              <div className="p-4 bg-gray-900 border border-cyan-500 rounded-lg text-cyan-400">
                <p className="font-semibold">Terminal Cyan</p>
                <p className="text-sm">#00FFFF</p>
              </div>
            </>
          )}
          {variant === 'luxury' && (
            <>
              <div className="p-4 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg text-white">
                <p className="font-semibold">Luxury Gold</p>
                <p className="text-sm opacity-80">#FFD700</p>
              </div>
              <div className="p-4 bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg text-gray-900">
                <p className="font-semibold">Platinum Silver</p>
                <p className="text-sm">#E5E4E2</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Add custom CSS for animations
const style = document.createElement('style');
style.textContent = `
  @keyframes neon-glow {
    0%, 100% { opacity: 0.6; }
    50% { opacity: 1; }
  }
`;
document.head.appendChild(style);
