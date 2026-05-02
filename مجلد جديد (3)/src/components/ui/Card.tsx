import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: 'red' | 'orange' | 'purple' | 'blue' | 'green' | 'gold' | 'none';
}

const glowMap: Record<string, string> = {
  red:    'shadow-[0_0_24px_rgba(239,68,68,0.35)] border-red-500/40',
  orange: 'shadow-[0_0_24px_rgba(249,115,22,0.35)] border-orange-500/40',
  purple: 'shadow-[0_0_24px_rgba(139,92,246,0.35)] border-purple-500/40',
  blue:   'shadow-[0_0_24px_rgba(59,130,246,0.35)] border-blue-500/40',
  green:  'shadow-[0_0_24px_rgba(34,197,94,0.35)] border-green-500/40',
  gold:   'shadow-[0_0_24px_rgba(234,179,8,0.45)] border-yellow-400/50',
  none:   'border-white/10',
};

const Card: React.FC<CardProps> = ({ children, className = '', glow = 'none' }) => {
  return (
    <div
      className={`bg-gray-900/80 backdrop-blur-sm border rounded-2xl p-5 transition-all ${glowMap[glow]} ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
