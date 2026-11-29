import React, { useEffect, useState } from 'react';
import { Pause, Play, CheckCircle2, Timer } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Card } from '../ui/Card';
import { ProgressRing } from '../ui/ProgressRing';
import { useTimerStore } from '../../store/useTimerStore';
import { useAcademicStore } from '../../store/useAcademicStore';
import { playCompletionChime } from '../../utils/sound';

export default function FocusTimeWidget({ initialMinutes = 0, targetHours = 4 }) {
  // Subscribe ONLY to timer store so 1s ticks never re-render parent App or sibling cards
  const status = useTimerStore((s) => s.status);
  const elapsedSec = useTimerStore((s) => s.elapsedSec);
  const startTimer = useTimerStore((s) => s.startTimer);
  const pauseTimer = useTimerStore((s) => s.pauseTimer);
  const tick = useTimerStore((s) => s.tick);
  const completeTimer = useTimerStore((s) => s.completeTimer);

  const logFocusSession = useAcademicStore((s) => s.logFocusSession);
  const [justCompleted, setJustCompleted] = useState(false);

  const isRunning = status === 'running';

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => tick(), 1000);
    return () => clearInterval(id);
  }, [isRunning, tick]);

  const handleToggle = () => {
    if (isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  };

  const handleComplete = async () => {
    if (elapsedSec <= 0 && status === 'idle') return;
    const record = completeTimer();
    playCompletionChime();
    setJustCompleted(true);
    setTimeout(() => setJustCompleted(false), 1200);

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (!reducedMotion) {
      confetti({
        particleCount: 45,
        spread: 55,
        origin: { y: 0.6 },
        colors: ['#F5C044', '#4ADE80'],
      });
    }

    await logFocusSession(record);
  };

  const totalSecondsToday = initialMinutes * 60 + elapsedSec;
  const hours = Math.floor(totalSecondsToday / 3600);
  const minutes = Math.floor((totalSecondsToday % 3600) / 60);
  const liveSecs = elapsedSec % 60;
  const targetSecs = Math.max(1, targetHours * 3600);
  const ringProgress = Math.min(100, (totalSecondsToday / targetSecs) * 100);

  return (
    <Card
      hover
      className={`relative h-[200px] p-5 flex flex-col justify-between overflow-hidden group ${
        justCompleted ? 'ring-2 ring-[#4ADE80]/60' : ''
      }`}
    >
      {/* Subtle Gold Gradient Corner Glow */}
      <div
        className="absolute -top-14 -right-14 w-48 h-48 rounded-full pointer-events-none opacity-45 group-hover:opacity-65 transition-opacity"
        style={{
          background:
            'radial-gradient(circle, rgba(245, 192, 68, 0.45) 0%, rgba(232, 169, 76, 0.12) 45%, transparent 72%)',
          filter: 'blur(18px)',
        }}
      />

      {/* Top Row */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-[8px] bg-[#F5C044]/15 border border-[#F5C044]/25 flex items-center justify-center text-[#F5C044]">
            <Timer className="w-3.5 h-3.5" strokeWidth={1.5} />
          </div>
          <span className="text-xs font-medium text-[#92949C]">Deep Work Time</span>
        </div>

        <div className="flex items-center gap-2">
          {(elapsedSec > 0 || status === 'paused') && (
            <button
              type="button"
              onClick={handleComplete}
              aria-label="Complete and save focus session"
              className="px-2.5 py-1 rounded-[8px] bg-[#4ADE80]/15 hover:bg-[#4ADE80]/25 text-[11px] font-semibold text-[#4ADE80] border border-[#4ADE80]/30 transition-all active:scale-[0.98] flex items-center gap-1"
            >
              <CheckCircle2 className="w-3 h-3" strokeWidth={1.5} />
              Stop & Save
            </button>
          )}
          <button
            type="button"
            onClick={handleToggle}
            aria-label={isRunning ? 'Pause Focus Timer' : 'Start Focus Timer'}
            className="w-8 h-8 rounded-[8px] bg-gradient-to-r from-[#F5C044] to-[#E8A94C] text-[#0A0A0C] flex items-center justify-center shadow-[0_0_16px_-4px_rgba(245,192,68,0.5)] hover:brightness-105 active:scale-[0.98] transition-all"
          >
            {isRunning ? (
              <Pause className="w-3.5 h-3.5 fill-current" strokeWidth={1.5} />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Bottom: Animated Time Display + Progress Ring */}
      <div className="relative z-10 flex items-end justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-3xl lg:text-[38px] font-display font-bold tracking-tight text-[#F5F5F5] leading-none">
              {hours > 0 ? `${hours}h ` : ''}
              {minutes}m
            </span>
            {(isRunning || status === 'paused') && (
              <span className="text-sm font-mono text-[#F5C044] tabular-nums">
                +{Math.floor(elapsedSec / 60)}:{liveSecs < 10 ? `0${liveSecs}` : liveSecs}
              </span>
            )}
          </div>
          <p className="text-xs text-[#92949C] mt-2 flex items-center gap-1.5">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isRunning ? 'bg-[#4ADE80] motion-safe:animate-ping' : status === 'paused' ? 'bg-[#E8A94C]' : 'bg-[#F5C044]'
              }`}
            />
            {isRunning
              ? 'Timer running — logging deep work'
              : status === 'paused'
              ? 'Session paused — click play or save'
              : 'Click play to log productive deep work'}
          </p>
        </div>

        <ProgressRing
          progress={ringProgress}
          size={46}
          strokeWidth={3.5}
          color="#F5C044"
          labelClassName="text-[10px] font-semibold text-[#F5F5F5]"
        />
      </div>
    </Card>
  );
}
