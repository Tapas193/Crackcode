import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'navy' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium transition-colors rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-5 py-2.5 text-base gap-2.5'
  }[size];

  const variantClasses = {
    primary: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white focus:ring-blue-500 shadow-sm',
    navy: 'bg-[#142B52] hover:bg-[#1E3A66] text-white focus:ring-slate-700 shadow-sm',
    secondary: 'bg-slate-100 hover:bg-slate-200 text-[#172033] focus:ring-slate-400',
    outline: 'border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#172033] focus:ring-blue-500 shadow-sm',
    ghost: 'hover:bg-slate-100 text-[#64748B] hover:text-[#172033] focus:ring-slate-400',
    danger: 'bg-[#DC2626] hover:bg-[#B91C1C] text-white focus:ring-red-500 shadow-sm'
  }[variant];

  return (
    <button
      className={`${baseClasses} ${sizeClasses} ${variantClasses} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : (
        leftIcon
      )}
      {children}
      {!isLoading && rightIcon}
    </button>
  );
};
