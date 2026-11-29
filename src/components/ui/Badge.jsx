import React from 'react';
import { cn } from '../../lib/utils';
import { getSemanticType } from '../../design-system/tokens';

export function Badge({ className, color, variant = 'neutral', taskType, children, ...props }) {
  if (taskType) {
    const sem = getSemanticType(taskType);
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] text-[11px] font-medium border',
          className
        )}
        style={{
          color: sem.color,
          backgroundColor: sem.bg,
          borderColor: sem.border,
        }}
        {...props}
      >
        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: sem.color }} />
        {children || sem.label}
      </span>
    );
  }

  const variants = {
    neutral: 'bg-white/[0.05] text-[#92949C] border-white/[0.08]',
    gold: 'bg-[#F5C044]/15 text-[#F5C044] border-[#F5C044]/30',
    success: 'bg-[#4ADE80]/15 text-[#4ADE80] border-[#4ADE80]/30',
    danger: 'bg-[#F0616D]/15 text-[#F0616D] border-[#F0616D]/30',
    info: 'bg-[#5B8DEF]/15 text-[#5B8DEF] border-[#5B8DEF]/30',
    purple: 'bg-[#C084FC]/15 text-[#C084FC] border-[#C084FC]/30',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[11px] font-medium border',
        !color && variants[variant],
        className
      )}
      style={
        color
          ? {
              color,
              backgroundColor: `${color}1F`,
              borderColor: `${color}45`,
            }
          : undefined
      }
      {...props}
    >
      {children}
    </span>
  );
}

