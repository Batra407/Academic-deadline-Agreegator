import React from 'react';
import { motion } from 'framer-motion';

export function ProgressRing({
  progress = 0,
  size = 44,
  strokeWidth = 3.5,
  color = '#F5C044',
  trackColor = 'rgba(255,255,255,0.08)',
  showLabel = true,
  labelClassName = 'text-[10px] font-semibold text-white',
}) {
  const clamped = Math.max(0, Math.min(100, Number(progress) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      {showLabel && (
        <span className={`absolute tabular-nums ${labelClassName}`}>
          {Math.round(clamped)}%
        </span>
      )}
    </div>
  );
}

