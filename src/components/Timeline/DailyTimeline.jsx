import React, { useMemo, useState } from 'react';
import { Plus, Calendar, Clock, CheckCircle2, Sparkles, X } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { getSemanticType } from '../../design-system/tokens';
import { generateSuggestedBlocks } from '../../utils/suggestions';

export default function DailyTimeline({
  tasks = [],
  allTasks = [],
  selectedDateStr,
  onSelectTask,
  onToggleComplete,
  onAddEvent,
  onAcceptSuggestion,
}) {
  const [dismissedIds, setDismissedIds] = useState([]);

  const hours = [
    { label: '8 AM', val: 8 },
    { label: '9 AM', val: 9 },
    { label: '10 AM', val: 10 },
    { label: '11 AM', val: 11 },
    { label: '12 PM', val: 12 },
    { label: '1 PM', val: 13 },
    { label: '2 PM', val: 14 },
    { label: '3 PM', val: 15 },
    { label: '4 PM', val: 16 },
    { label: '5 PM', val: 17 },
    { label: '6 PM', val: 18 },
    { label: '7 PM', val: 19 },
    { label: '8 PM+', val: 20 },
  ];

  const minHour = 8;
  const maxHour = 20;
  const totalHours = maxHour - minHour;

  const parseHour = (timeStr, fallbackHour) => {
    if (!timeStr) return fallbackHour;
    const parts = timeStr.split(':');
    if (parts.length >= 2) {
      return parseInt(parts[0], 10) + parseInt(parts[1], 10) / 60;
    }
    return fallbackHour;
  };

  const getPositionStyles = (task, index) => {
    const start = parseHour(task.startTime, 8 + ((index * 2.5) % 10));
    const end = parseHour(task.endTime, start + (task.estimatedHours || 1.5));

    const clampedStart = Math.max(minHour, Math.min(maxHour, start));
    const clampedEnd = Math.max(clampedStart + 0.5, Math.min(maxHour, end));
    const leftPercent = ((clampedStart - minHour) / totalHours) * 100;
    const widthPercent = Math.max(14, ((clampedEnd - clampedStart) / totalHours) * 100);

    return {
      left: `${leftPercent}%`,
      width: `${Math.min(96 - leftPercent, widthPercent)}%`,
    };
  };

  const suggestedBlocks = useMemo(() => {
    if (tasks.length > 0) return [];
    return generateSuggestedBlocks(selectedDateStr, allTasks).filter(
      (b) => !dismissedIds.includes(b.id)
    );
  }, [tasks.length, selectedDateStr, allTasks, dismissedIds]);

  return (
    <Card className="p-5 sm:p-6 overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-display font-semibold text-[#F5F5F5]">
            Daily Timeline
          </h2>
          <span className="px-2 py-0.5 rounded-[6px] bg-white/[0.04] border border-white/[0.06] text-[11px] text-[#92949C] tabular-nums">
            {tasks.length} {tasks.length === 1 ? 'event' : 'events'}
          </span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={onAddEvent}
          className="text-[#F5C044] border-[#F5C044]/20 hover:border-[#F5C044]/40"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Add an Event</span>
        </Button>
      </div>

      {/* Horizontal Time Scale */}
      <div className="pt-5 overflow-x-auto select-none">
        <div className="min-w-[760px]">
          <div className="flex justify-between items-center text-[11px] font-medium text-[#62646D] mb-3 px-2 tabular-nums">
            {hours.map((h) => (
              <span key={h.val} className="text-center w-10">
                {h.label}
              </span>
            ))}
          </div>

          <div className="relative min-h-[155px] w-full rounded-[12px] bg-[#131318] border border-white/[0.06] p-3 flex flex-col justify-center gap-2.5">
            {/* Vertical Hour Lines */}
            <div className="absolute inset-0 flex justify-between px-4 pointer-events-none">
              {hours.map((h) => (
                <div key={h.val} className="w-px h-full bg-white/[0.04]" />
              ))}
            </div>

            {tasks.length === 0 ? (
              suggestedBlocks.length > 0 ? (
                <div className="relative z-10 space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-medium text-[#92949C] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#F5C044]" strokeWidth={1.5} />
                      Suggested study blocks from your upcoming deadlines — click to schedule
                    </span>
                  </div>
                  {suggestedBlocks.map((block, index) => {
                    const pos = getPositionStyles(block, index);
                    return (
                      <div key={block.id} className="relative h-11 w-full">
                        <div
                          onClick={() => onAcceptSuggestion?.(block)}
                          style={{
                            left: pos.left,
                            width: pos.width,
                            minWidth: '230px',
                          }}
                          className="absolute top-0 h-10 px-3 rounded-[10px] border border-dashed border-[#F5C044]/40 bg-[#F5C044]/[0.05] hover:bg-[#F5C044]/[0.12] transition-all cursor-pointer flex items-center justify-between group"
                        >
                          <div className="flex items-center gap-2 truncate mr-2">
                            <span className="text-[10px] font-semibold text-[#F5C044] tabular-nums flex-shrink-0">
                              {block.startTime}
                            </span>
                            <span className="text-xs font-medium text-[#F5F5F5] truncate">
                              {block.title}
                            </span>
                            <span className="text-[10px] text-[#92949C] flex-shrink-0">
                              ({block.durationLabel})
                            </span>
                          </div>
                          <button
                            type="button"
                            aria-label={`Dismiss suggestion ${block.title}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDismissedIds((prev) => [...prev, block.id]);
                            }}
                            className="p-1 rounded-[6px] text-[#92949C] hover:text-[#F5F5F5] hover:bg-white/[0.08]"
                          >
                            <X className="w-3 h-3" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="relative z-10">
                  <EmptyState
                    compact
                    icon={Calendar}
                    title="Your day is wide open"
                    description="Schedule a study block, lab, or deadline to see it mapped across your daily hours."
                    ctaLabel="Plan your first deep work session"
                    onAction={onAddEvent}
                  />
                </div>
              )
            ) : (
              tasks.map((task, index) => {
                const pos = getPositionStyles(task, index);
                const sem = getSemanticType(task.taskType);
                const isDone = task.status === 'Completed';

                return (
                  <div key={task.id} className="relative h-11 w-full">
                    <div
                      onClick={() => onSelectTask(task)}
                      style={{
                        left: pos.left,
                        width: pos.width,
                        minWidth: '210px',
                        borderColor: isDone ? 'rgba(255,255,255,0.06)' : sem.border,
                      }}
                      className={`absolute top-0 h-10 px-3 rounded-[10px] bg-[#17171D] hover:bg-[#1E1E26] border transition-all cursor-pointer flex items-center justify-between shadow-md z-20 ${
                        isDone ? 'opacity-65' : 'hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate mr-2">
                        <button
                          type="button"
                          aria-label={`Mark ${task.title} as ${isDone ? 'incomplete' : 'complete'}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleComplete?.(task.id, isDone ? 'Not Started' : 'Completed');
                          }}
                          className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 border transition-colors"
                          style={{
                            borderColor: isDone ? '#4ADE80' : sem.color,
                            backgroundColor: isDone ? '#4ADE80' : 'transparent',
                          }}
                        >
                          {isDone && <CheckCircle2 className="w-3 h-3 text-[#0A0A0C]" strokeWidth={2} />}
                        </button>
                        <span
                          className={`text-xs font-medium truncate ${
                            isDone ? 'line-through text-[#92949C]' : 'text-[#F5F5F5]'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span
                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded-[4px]"
                          style={{ color: sem.color, backgroundColor: sem.bg }}
                        >
                          {task.course ? task.course.courseCode : sem.label}
                        </span>
                        {task.startTime && (
                          <span className="text-[10px] text-[#92949C] tabular-nums flex items-center gap-0.5">
                            <Clock className="w-3 h-3" strokeWidth={1.5} />
                            {task.startTime}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
