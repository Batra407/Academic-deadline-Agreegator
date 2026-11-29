import React from 'react';
import { TrendingUp, Sparkles } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Card } from '../ui/Card';
import { AnimatedNumber } from '../ui/AnimatedNumber';

export default function AttentionQualityWidget({ score = 0, hasData = false, chartBars = [] }) {
  // Build sparkline series from real chartBars if available, else flat baseline
  const sparkData =
    chartBars && chartBars.length > 0
      ? chartBars.slice(-8).map((b, i) => ({ idx: i, val: b.value || 0 }))
      : [
          { idx: 0, val: hasData ? Math.max(10, score - 12) : 0 },
          { idx: 1, val: hasData ? Math.max(15, score - 6) : 0 },
          { idx: 2, val: hasData ? Math.max(12, score - 9) : 0 },
          { idx: 3, val: hasData ? Math.max(20, score - 2) : 0 },
          { idx: 4, val: hasData ? score : 0 },
        ];

  return (
    <Card hover className="relative h-[200px] p-5 flex flex-col justify-between overflow-hidden group">
      {/* Subtle Ambient Glow (Zero Stock Photos) */}
      <div
        className="absolute -bottom-10 -left-10 w-44 h-44 rounded-full pointer-events-none opacity-35"
        style={{
          background: 'radial-gradient(circle, rgba(74, 222, 128, 0.28) 0%, transparent 70%)',
          filter: 'blur(24px)',
        }}
      />

      {/* Top Row */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-[8px] bg-[#4ADE80]/15 border border-[#4ADE80]/25 flex items-center justify-center text-[#4ADE80]">
            <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
          </div>
          <span className="text-xs font-medium text-[#92949C]">Attention Quality</span>
        </div>

        <div className="flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-white/[0.04] border border-white/[0.06] text-[11px] font-medium text-[#4ADE80]">
          <TrendingUp className="w-3 h-3" strokeWidth={1.5} />
          <span>Last 60 min</span>
        </div>
      </div>

      {/* Middle Sparkline */}
      <div className="relative z-10 h-12 w-full my-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sparkData} margin={{ top: 4, right: 2, left: 2, bottom: 0 }}>
            <defs>
              <linearGradient id="attentionSparkGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F5C044" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#F5C044" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="val"
              stroke="#F5C044"
              strokeWidth={2}
              fill="url(#attentionSparkGrad)"
              isAnimationActive={true}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom Score */}
      <div className="relative z-10 flex items-end justify-between">
        <div>
          <div className="text-3xl lg:text-[38px] font-display font-bold tracking-tight text-[#F5F5F5] leading-none">
            <AnimatedNumber value={hasData ? score : 0} suffix="%" />
          </div>
          <p className="text-xs text-[#92949C] mt-1.5">
            {hasData ? 'Cognitive task retention' : 'Complete tasks to track retention'}
          </p>
        </div>
      </div>
    </Card>
  );
}
