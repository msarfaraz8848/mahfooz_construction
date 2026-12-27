import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

export const BackButton: React.FC<BackButtonProps> = ({
  onClick,
  label = 'Back',
  className = ''
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Go back to previous page"
      title="Go back"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-dark-950/90 hover:bg-dark-800 border border-dark-700 hover:border-gold-500/50 text-slate-200 hover:text-gold-400 text-xs font-semibold uppercase tracking-wider transition-all active:scale-95 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${className}`}
    >
      <ArrowLeft className="w-3.5 h-3.5 text-gold-400 shrink-0" />
      <span>{label}</span>
    </button>
  );
};
