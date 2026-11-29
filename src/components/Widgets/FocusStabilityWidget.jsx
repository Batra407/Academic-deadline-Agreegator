import React from 'react';
import { Activity } from 'lucide-react';
import { Card } from '../ui/Card';
import { AnimatedNumber } from '../ui/AnimatedNumber';

export default function FocusStabilityWidget({
  score = 0,
  peakHour = null,
  hasData = false,
}) {
  const totalDots = 12;
  const clampedScore = Math.max(0, Math.min(100, Number(score) || 0));
  const filledDots = hasData ? Math.round((clampedScore / 100) * totalDots) : 0;

  return (
    <Card hover className="relative h-[200px] p-5 flex flex-col justify-between overflow-hidden">
      {/* Subtle Top Glow */}
      <div
        className="absolute -top-12 right-4 w-36 h-36 rounded-full pointer-events-none opacity-30"
        style={{
          background: 'radial-gradient(circle, rgba(91, 141, 239, 0.35) 0%, transparent 70%)',
          filter: 'blur(24px)',
        }}
      />

      {/* Top Row */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-[8px] bg-[#5B8DEF]/15 border border-[#5B8DEF]/25 flex items-center justify-center text-[#5B8DEF]">
            <Activity className="w-3.5 h-3.5" strokeWidth={1.5} />
          </div>
          <span className="text-xs font-medium text-[#92949C]">Focus Stability</span>
        </div>

        <span className="px-2 py-0.5 rounded-[6px] bg-white/[0.04] border border-white/[0.06] text-[11px] font-medium text-[#92949C] tabular-nums">
          {peakHour ? `Peak: ${peakHour}` : '12-step index'}
        </span>
      </div>

      {/* Center: 12-Dot Stability Visualization */}
      <div className="relative z-10 py-2">
        <div className="grid grid-cols-12 gap-1.5 items-center">
          {Array.from({ length: totalDots }, (_, idx) => {
            const isFilled = idx < filledDots;
            const isTopTier = idx >= 9 && isFilled;
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <div
                  className={`w-full h-3 rounded-[4px] transition-all duration-300 ${
                    isFilled
                      ? isTopTier
                        ? 'bg-gradient-to-t from-[#F5C044] to-[#E8A94C] shadow-[0_0_10px_rgba(245,192,68,0.45)]'
                        : 'bg-[#F5C044]/80'
                      : 'bg-white/[0.06]'
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Score */}
      <div className="relative z-10 flex items-end justify-between">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl lg:text-[38px] font-display font-bold tracking-tight text-[#F5F5F5] leading-none">
              <AnimatedNumber value={clampedScore} />
            </span>
            <span className="text-xs text-[#92949C] tabular-nums">/ 100</span>
          </div>
          <p className="text-xs text-[#92949C] mt-1.5">
            {hasData ? 'Consistent deep-work cadence' : 'Start a session to measure stability'}
          </p>
        </div>
      </div>
    </Card>
  );
}
