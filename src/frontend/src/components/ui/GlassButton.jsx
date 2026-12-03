import React from 'react';
import { Loader2 } from 'lucide-react';

export default function GlassButton({
  children,
  onClick,
  type = 'button',
  variant = 'default', // 'default' | 'primary' | 'ghost'
  loading = false,
  disabled = false,
  className = '',
  icon: Icon,
}) {
  let variantStyles = 'glass-button';
  if (variant === 'primary') {
    variantStyles = 'glass-button-primary font-semibold';
  } else if (variant === 'ghost') {
    variantStyles = 'bg-transparent hover:bg-white/10 text-slate-300 border border-transparent rounded-full';
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`relative inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantStyles} ${className}`}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-white" />
          <span>Processing...</span>
        </>
      ) : (
        <>
          {Icon && <Icon className="w-4 h-4" />}
          <span>{children}</span>
        </>
      )}
    </button>
  );
}
