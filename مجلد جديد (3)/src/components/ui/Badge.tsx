import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  color?: 'red' | 'orange' | 'green' | 'blue' | 'purple' | 'yellow' | 'gray';
  size?: 'sm' | 'md';
}

const colorMap: Record<string, string> = {
  red:    'bg-red-500/20 text-red-400 border-red-500/30',
  orange: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  green:  'bg-green-500/20 text-green-400 border-green-500/30',
  blue:   'bg-blue-500/20 text-blue-400 border-blue-500/30',
  purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  yellow: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  gray:   'bg-gray-700/50 text-gray-400 border-gray-600/30',
};

const sizeMap = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-3 py-1',
};

const Badge: React.FC<BadgeProps> = ({ children, color = 'gray', size = 'sm' }) => (
  <span className={`inline-flex items-center gap-1 rounded-full border font-semibold ${colorMap[color]} ${sizeMap[size]}`}>
    {children}
  </span>
);

export default Badge;
