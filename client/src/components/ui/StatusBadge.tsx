import React from 'react';
import { CheckCircle2, Clock, Circle } from 'lucide-react';

interface StatusBadgeProps {
  status: 'SOLVED' | 'ATTEMPTED' | 'UNSOLVED' | string;
  onClick?: () => void;
  clickable?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, onClick, clickable = false }) => {
  let label = 'To Do';
  let badgeClasses = 'text-[#64748B] bg-slate-100 border-[#E2E8F0] hover:bg-slate-200';
  let Icon = Circle;

  if (status === 'SOLVED') {
    label = 'Solved';
    badgeClasses = 'text-[#15803D] bg-[#DCFCE7] border-[#BBF7D0] hover:bg-emerald-100';
    Icon = CheckCircle2;
  } else if (status === 'ATTEMPTED') {
    label = 'Attempted';
    badgeClasses = 'text-[#2563EB] bg-[#EFF6FF] border-[#BFDBFE] hover:bg-blue-100';
    Icon = Clock;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!clickable}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors ${badgeClasses} ${
        clickable ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </button>
  );
};
