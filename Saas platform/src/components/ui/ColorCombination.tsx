import React, { useState } from 'react';
import { cn } from '../../lib/utils';

export interface ColorCombinationProps {
  variant?: 'professional' | 'modern' | 'vibrant' | 'elegant' | 'tech';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ColorCombination: React.FC<ColorCombinationProps> = ({ 
  variant = 'professional',
  size = 'md',
  className 
}) => {
  const [selectedCombination, setSelectedCombination] = useState<number | null>(null);

  const colorCombinations = {
    professional: [
      {
        name: 'Ocean Blue',
        colors: ['#0EA5E9', '#0284C7', '#0369A1', '#075985', '#0C4A6E'],
        description: 'Professional blue gradient perfect for corporate applications'
      },
      {
        name: 'Forest Green',
        colors: ['#10B981', '#059669', '#047857', '#065F46', '#064E3B'],
        description: 'Natural green tones for environmental and health apps'
      },
      {
        name: 'Royal Purple',
        colors: ['#8B5CF6', '#7C3AED', '#6D28D9', '#5B21B6', '#4C1D95'],
        description: 'Sophisticated purple for premium and luxury brands'
      },
      {
        name: 'Charcoal Gray',
        colors: ['#6B7280', '#4B5563', '#374151', '#1F2937', '#111827'],
        description: 'Professional gray palette for modern interfaces'
      }
    ],
    modern: [
      {
        name: 'Sunset Orange',
        colors: ['#FB923C', '#F97316', '#EA580C', '#DC2626', '#B91C1C'],
        description: 'Warm orange to red gradient for energetic designs'
      },
      {
        name: 'Aurora',
        colors: ['#34D399', '#10B981', '#06B6D4', '#3B82F6', '#8B5CF6'],
        description: 'Multi-color gradient inspired by northern lights'
      },
      {
        name: 'Coral Reef',
        colors: ['#FB7185', '#F43F5E', '#E11D48', '#BE123C', '#9F1239'],
        description: 'Vibrant coral tones for creative applications'
      },
      {
        name: 'Mint Fresh',
        colors: ['#A7F3D0', '#6EE7B7', '#34D399', '#10B981', '#059669'],
        description: 'Fresh mint green for modern, clean interfaces'
      }
    ],
    vibrant: [
      {
        name: 'Neon Dreams',
        colors: ['#FF00FF', '#00FFFF', '#FFFF00', '#FF00AA', '#AA00FF'],
        description: 'High-energy neon colors for bold statements'
      },
      {
        name: 'Rainbow Burst',
        colors: ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#9400D3'],
        description: 'Full spectrum rainbow for playful designs'
      },
      {
        name: 'Electric Purple',
        colors: ['#E879F9', '#D946EF', '#C026D3', '#A21CAF', '#86198F'],
        description: 'Vibrant purple with pink undertones'
      },
      {
        name: 'Lime Explosion',
        colors: ['#BEF264', '#A3E635', '#84CC16', '#65A30D', '#4D7C0F'],
        description: 'Bright lime green for attention-grabbing designs'
      }
    ],
    elegant: [
      {
        name: 'Rose Gold',
        colors: ['#F9A8D4', '#F472B6', '#EC4899', '#DB2777', '#BE185D'],
        description: 'Sophisticated rose gold for luxury brands'
      },
      {
        name: 'Sapphire Blue',
        colors: ['#93C5FD', '#60A5FA', '#3B82F6', '#2563EB', '#1D4ED8'],
        description: 'Deep blue tones for professional elegance'
      },
      {
        name: 'Emerald Green',
        colors: ['#6EE7B7', '#34D399', '#10B981', '#059669', '#047857'],
        description: 'Rich emerald green for premium applications'
      },
      {
        name: 'Platinum Silver',
        colors: ['#F3F4F6', '#E5E7EB', '#D1D5DB', '#9CA3AF', '#6B7280'],
        description: 'Metallic silver tones for sophisticated designs'
      }
    ],
    tech: [
      {
        name: 'Cyber Blue',
        colors: ['#00FFFF', '#00CED1', '#00BFFF', '#1E90FF', '#4169E1'],
        description: 'Tech-inspired cyan to blue gradient'
      },
      {
        name: 'Matrix Green',
        colors: ['#00FF00', '#32CD32', '#228B22', '#006400', '#008000'],
        description: 'Classic matrix green for tech applications'
      },
      {
        name: 'Digital Purple',
        colors: ['#9333EA', '#7C3AED', '#6D28D9', '#5B21B6', '#4C1D95'],
        description: 'Modern purple for digital interfaces'
      },
      {
        name: 'Circuit Board',
        colors: ['#10B981', '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6'],
        description: 'Multi-color tech palette for modern applications'
      }
    ]
  };

  const currentCombinations = colorCombinations[variant];

  const sizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10'
  };

  const baseStyles = cn(
    'p-6 rounded-xl shadow-sm',
    variant === 'professional' && 'bg-white border border-gray-200',
    variant === 'modern' && 'bg-gradient-to-br from-white to-gray-50 border border-gray-100',
    variant === 'vibrant' && 'bg-black border border-gray-800',
    variant === 'elegant' && 'bg-gradient-to-br from-gray-50 to-white border border-gray-200',
    variant === 'tech' && 'bg-gray-900 border border-gray-700',
    className
  );

  return (
    <div className={baseStyles}>
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2 capitalize">
          {variant} Color Combinations
        </h3>
        <p className="text-sm text-gray-600">
          Professional color palettes for modern applications
        </p>
      </div>

      <div className="space-y-6">
        {currentCombinations.map((combination, index) => (
          <div
            key={index}
            className={cn(
              'p-4 rounded-lg border transition-all duration-300 cursor-pointer',
              'hover:shadow-md hover:scale-105',
              selectedCombination === index && 'ring-2 ring-blue-500 ring-offset-2',
              variant === 'professional' && 'border-gray-200 hover:border-gray-300',
              variant === 'modern' && 'border-gray-100 hover:border-gray-200',
              variant === 'vibrant' && 'border-gray-700 hover:border-gray-600',
              variant === 'elegant' && 'border-gray-200 hover:border-gray-300',
              variant === 'tech' && 'border-gray-700 hover:border-gray-600'
            )}
            onClick={() => setSelectedCombination(index)}
          >
            {/* Color gradient preview */}
            <div className="h-16 rounded-lg mb-4 overflow-hidden">
              <div 
                className="h-full w-full"
                style={{
                  background: `linear-gradient(to right, ${combination.colors.join(', ')})`
                }}
              />
            </div>

            {/* Color name and description */}
            <div className="mb-3">
              <h4 className="font-semibold text-gray-900 mb-1">
                {combination.name}
              </h4>
              <p className="text-sm text-gray-600">
                {combination.description}
              </p>
            </div>

            {/* Individual color swatches */}
            <div className="flex flex-wrap gap-2 mb-3">
              {combination.colors.map((color, colorIndex) => (
                <div
                  key={colorIndex}
                  className="group relative"
                  title={color}
                >
                  <div
                    className={cn(
                      sizes[size],
                      'rounded-lg border-2 border-gray-300 cursor-pointer transition-all duration-200',
                      'hover:scale-110 hover:shadow-lg'
                    )}
                    style={{ backgroundColor: color }}
                  />
                  
                  {/* Color value tooltip */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                    {color}
                  </div>
                </div>
              ))}
            </div>

            {/* CSS gradient code */}
            <div className="mt-3 p-2 bg-gray-100 dark:bg-gray-800 rounded text-xs font-mono text-gray-700 dark:text-gray-300">
              background: linear-gradient(to right, {combination.colors.join(', ')});
            </div>
          </div>
        ))}
      </div>

      {/* Selected combination details */}
      {selectedCombination !== null && (
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
            Selected: {currentCombinations[selectedCombination].name}
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {currentCombinations[selectedCombination].colors.map((color, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div 
                  className="w-4 h-4 rounded border border-gray-300"
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs font-mono text-gray-700 dark:text-gray-300">
                  {color}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
