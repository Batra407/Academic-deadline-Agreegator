import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({
  icon: Icon,
  title,
  description,
  ctaLabel,
  onAction,
  accentColor = '#F5C044',
  compact = false,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`w-full rounded-[12px] border border-dashed border-white/[0.08] bg-[#131318]/60 flex flex-col items-center justify-center text-center ${
        compact ? 'py-7 px-4' : 'py-12 px-6'
      }`}
    >
      <div className="relative mb-3">
        <div
          className="absolute inset-0 rounded-full blur-xl opacity-25 pointer-events-none"
          style={{ backgroundColor: accentColor }}
        />
        <div className="relative w-11 h-11 rounded-[12px] bg-[#17171D] border border-white/[0.08] flex items-center justify-center">
          {Icon && <Icon className="w-5 h-5" strokeWidth={1.5} style={{ color: accentColor }} />}
        </div>
      </div>

      <h3 className="text-sm font-display font-semibold text-[#F5F5F5]">{title}</h3>
      <p className="text-xs text-[#92949C] max-w-sm mt-1 leading-relaxed">{description}</p>

      {ctaLabel && onAction && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onAction}
          className="mt-4 group border-[#F5C044]/25 hover:border-[#F5C044]/50 text-[#F5F5F5]"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#F5C044] transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} />
        </Button>
      )}
    </motion.div>
  );
}

