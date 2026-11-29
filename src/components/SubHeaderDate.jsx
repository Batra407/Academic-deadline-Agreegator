import React from 'react';
import { ChevronLeft, ChevronRight, Target } from 'lucide-react';
import { Button } from './ui/Button';

export default function SubHeaderDate({
  currentDate,
  onPrevDay,
  onNextDay,
  goalsCompleted = 0,
  totalGoals = 0,
  onOpenGoals,
}) {
  const dayNum = currentDate.getDate();
  const monthName = currentDate.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const weekday = currentDate.toLocaleString('en-US', { weekday: 'long' });

  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <div className="flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-[12px] bg-[#17171D] border border-white/[0.06] flex flex-col items-center justify-center tabular-nums">
          <span className="text-base font-display font-bold text-[#F5F5F5] leading-none">
            {dayNum}
          </span>
          <span className="text-[10px] font-semibold text-[#F5C044] tracking-wider mt-1">
            {monthName}
          </span>
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-display font-semibold text-[#F5F5F5]">
              Your Daily Goals
            </span>
            <span className="text-xs text-[#92949C]">· {weekday}</span>
          </div>
          {totalGoals > 0 ? (
            <p className="text-xs text-[#92949C] tabular-nums mt-0.5">
              <span className="text-[#4ADE80] font-semibold">{goalsCompleted}</span> of{' '}
              <span className="text-[#F5F5F5] font-medium">{totalGoals}</span> goals completed
            </p>
          ) : (
            <button
              type="button"
              onClick={onOpenGoals}
              className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-[#F5C044] hover:underline"
            >
              <Target className="w-3 h-3" strokeWidth={1.5} />
              <span>Set your first study goal →</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={onPrevDay}
          className="h-8 w-8 bg-[#131318]"
          title="Previous Day"
          aria-label="Previous Day"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onNextDay}
          className="h-8 w-8 bg-[#131318]"
          title="Next Day"
          aria-label="Next Day"
        >
          <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
        </Button>
      </div>
    </div>
  );
}
