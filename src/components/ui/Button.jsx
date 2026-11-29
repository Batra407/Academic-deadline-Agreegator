import React from 'react';
import { cn } from '../../lib/utils';

const variants = {
  primary:
    'bg-gradient-to-r from-[#F5C044] to-[#E8A94C] text-[#0A0A0C] font-semibold shadow-[0_0_20px_-6px_rgba(245,192,68,0.45)] hover:brightness-105 hover:shadow-[0_0_24px_-4px_rgba(245,192,68,0.6)]',
  secondary:
    'bg-[#1D1D25] hover:bg-[#252530] text-[#F5F5F5] border border-white/[0.08] hover:border-white/[0.15]',
  ghost:
    'bg-transparent hover:bg-white/[0.06] text-[#92949C] hover:text-[#F5F5F5] border border-white/[0.06] hover:border-white/[0.12]',
  danger:
    'bg-[#F0616D]/15 hover:bg-[#F0616D]/25 text-[#F0616D] border border-[#F0616D]/30',
};

const sizes = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-4 text-xs gap-2',
  lg: 'h-10 px-5 text-sm gap-2',
  icon: 'h-9 w-9 p-0 justify-center',
};

export const Button = React.forwardRef(function Button(
  { className, variant = 'primary', size = 'md', children, ...props },
  ref
) {
  return (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center rounded-[8px] font-medium transition-all duration-150 select-none cursor-pointer',
        'active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C044]/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0C]',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
});

