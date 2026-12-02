import React from 'react';

interface DifficultyBadgeProps {
  difficulty: 'Easy' | 'Medium' | 'Hard' | string;
  size?: 'sm' | 'md';
}

export const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({ difficulty, size = 'md' }) => {
  const diff = difficulty?.toLowerCase() || 'medium';

  let badgeClasses = 'text-[#B45309] bg-[#FEF3C7] border-[#FDE68A]';
  let dotColor = 'bg-[#D97706]';

  if (diff === 'easy') {
    badgeClasses = 'text-[#15803D] bg-[#DCFCE7] border-[#BBF7D0]';
    dotColor = 'bg-[#16A34A]';
  } else if (diff === 'hard') {
    badgeClasses = 'text-[#B91C1C] bg-[#FEE2E2] border-[#FECACA]';
    dotColor = 'bg-[#DC2626]';
  }

  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-0.5 text-xs';

  return (
    <span className={`inline-flex items-center font-medium rounded-full border ${padding} ${badgeClasses}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${dotColor}`} />
      {difficulty}
    </span>
  );
};
