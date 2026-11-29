import React from 'react';
import { cn } from '../../lib/utils';

export const Card = React.forwardRef(function Card(
  { className, hover = false, raised = false, children, ...props },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        'rounded-[12px] border border-white/[0.06] transition-all duration-200',
        raised ? 'bg-[#131318]' : 'bg-[#17171D]',
        hover && 'hover:-translate-y-[1px] hover:border-white/[0.14] hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.8)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

