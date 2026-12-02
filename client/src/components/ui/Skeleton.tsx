import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'rect' | 'circle' | 'card' | 'table-row';
  count?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  variant = 'rect',
  count = 1
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'circle':
        return 'rounded-full';
      case 'text':
        return 'h-4 rounded';
      case 'card':
        return 'h-36 rounded-xl';
      case 'table-row':
        return 'h-12 rounded-lg';
      case 'rect':
      default:
        return 'rounded-lg';
    }
  };

  const items = Array.from({ length: count }, (_, i) => i);

  return (
    <>
      {items.map((i) => (
        <div
          key={i}
          className={`animate-pulse bg-slate-200/80 ${getVariantClass()} ${className}`}
        />
      ))}
    </>
  );
};
