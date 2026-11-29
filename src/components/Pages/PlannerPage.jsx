import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  DndContext,
  useDraggable,
  useDroppable,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  GripVertical,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { getSemanticType } from '../../design-system/tokens';
import { getOverloadedDateKeys } from '../../utils/conflictDetection';

function DraggableEventBlock({ task, onSelectTask }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });
  const sem = getSemanticType(task.taskType);
  const isDone = task.status === 'Completed';

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: 50,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        borderLeft: `3px solid ${sem.color}`,
        backgroundColor: isDragging ? '#22222C' : '#17171D',
      }}
      onClick={() => onSelectTask(task)}
      className={`group p-2.5 rounded-[8px] border border-white/[0.06] hover:border-white/[0.16] cursor-pointer transition-shadow ${
        isDragging ? 'shadow-[0_20px_40px_rgba(0,0,0,0.85)] scale-[1.02] ring-1 ring-[#F5C044]/60' : ''
      } ${isDone ? 'opacity-55' : ''}`}
    >
      <div className="flex items-start justify-between gap-1.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] font-medium tabular-nums" style={{ color: sem.color }}>
            <Clock className="w-2.5 h-2.5 flex-shrink-0" strokeWidth={1.5} />
            <span>{task.startTime || 'All day'}</span>
            {task.course && (
              <span className="text-[#92949C] truncate">· {task.course.courseCode}</span>
            )}
          </div>
          <p
            className={`text-xs font-medium mt-1 leading-snug line-clamp-2 ${
              isDone ? 'line-through text-[#92949C]' : 'text-[#F5F5F5]'
            }`}
          >
            {task.title}
          </p>
        </div>

        <button
          type="button"
          {...listeners}
          {...attributes}
          aria-label={`Drag ${task.title} to reschedule`}
          onClick={(e) => e.stopPropagation()}
          className="p-0.5 text-[#62646D] hover:text-[#F5F5F5] cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <GripVertical className="w-3.5 h-3.5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

function DroppableDayColumn({ dayKey, dayDate, isToday, isOverloaded, dayTasks, onSelectTask, onAddTask }) {
  const { isOver, setNodeRef } = useDroppable({ id: dayKey });

  return (
    <div
      ref={setNodeRef}
      className={`rounded-[12px] p-3 border transition-all min-h-[340px] flex flex-col justify-between relative overflow-hidden ${
        isOver
          ? 'bg-[#1C1C26] border-[#F5C044]/75 shadow-[0_0_24px_-6px_rgba(245,192,68,0.35)]'
          : isToday
          ? 'bg-[#17171D] border-[#F5C044]/45 shadow-[0_0_24px_-10px_rgba(245,192,68,0.25)]'
          : 'bg-[#131318] border-white/[0.06] hover:border-white/[0.12]'
      }`}
    >
      <div className="absolute inset-x-3 top-14 bottom-10 flex flex-col justify-between pointer-events-none opacity-40">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="w-full h-px bg-white/[0.04]" />
        ))}
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-white/[0.06]">
          <div>
            <span className={`text-xs font-display font-semibold block ${isToday ? 'text-[#F5C044]' : 'text-[#F5F5F5]'}`}>
              {dayDate.toLocaleDateString('en-US', { weekday: 'short' })}
            </span>
            <span className="text-[11px] text-[#92949C] tabular-nums">
              {dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {isOverloaded && (
              <span
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[4px] bg-[#F0616D]/15 border border-[#F0616D]/35 text-[9px] font-semibold text-[#F0616D]"
                title="Overloaded 48h window (>3 deadlines)"
              >
                <AlertTriangle className="w-2.5 h-2.5" strokeWidth={1.5} />
                Busy
              </span>
            )}
            {isToday && (
              <span className="px-1.5 py-0.5 rounded-[4px] bg-[#F5C044]/15 border border-[#F5C044]/35 text-[9px] font-bold tracking-wider text-[#F5C044]">
                TODAY
              </span>
            )}
          </div>
        </div>

        <div className="space-y-2">
          {dayTasks.length === 0 ? (
            <p className="text-[11px] text-[#62646D] py-8 text-center">No events</p>
          ) : (
            dayTasks.map((task) => (
              <DraggableEventBlock key={task.id} task={task} onSelectTask={onSelectTask} />
            ))
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onAddTask(dayKey)}
        className="relative z-10 mt-3 w-full py-1.5 rounded-[8px] border border-dashed border-white/[0.08] hover:border-[#F5C044]/40 text-[11px] font-medium text-[#92949C] hover:text-[#F5C044] flex items-center justify-center gap-1 transition-colors active:scale-[0.98]"
      >
        <Plus className="w-3 h-3" strokeWidth={1.5} />
        <span>Add</span>
      </button>
    </div>
  );
}

export default function PlannerPage({ tasks = [], onSelectTask, onAddTask, onRescheduleTask }) {
  const [viewMode, setViewMode] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'daily' : 'weekly'
  );
  const [currentDate, setCurrentDate] = useState(new Date());
  const [dragHourStart, setDragHourStart] = useState(null);
  const [dragHourEnd, setDragHourEnd] = useState(null);

  // Switch to single-day view automatically on narrow mobile screens
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 768 && viewMode === 'weekly') {
        setViewMode('daily');
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [viewMode]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  );

  const overloadedDates = useMemo(() => getOverloadedDateKeys(tasks), [tasks]);

  const handleGoToday = () => setCurrentDate(new Date());

  const handlePrev = () => {
    const next = new Date(currentDate);
    if (viewMode === 'daily') next.setDate(next.getDate() - 1);
    else if (viewMode === 'weekly') next.setDate(next.getDate() - 7);
    else next.setMonth(next.getMonth() - 1);
    setCurrentDate(next);
  };

  const handleNext = () => {
    const next = new Date(currentDate);
    if (viewMode === 'daily') next.setDate(next.getDate() + 1);
    else if (viewMode === 'weekly') next.setDate(next.getDate() + 7);
    else next.setMonth(next.getMonth() + 1);
    setCurrentDate(next);
  };

  const toDateKey = (d) => {
    const dateObj = new Date(d);
    if (Number.isNaN(dateObj.getTime())) return '';
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const getStartOfWeek = (d) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    date.setDate(date.getDate() + diff);
    date.setHours(0, 0, 0, 0);
    return date;
  };

  const startOfWeek = getStartOfWeek(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d;
  });

  const realTodayKey = toDateKey(new Date());

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || !active) return;
    const task = active.data?.current?.task;
    const targetDateKey = over.id;
    if (task && targetDateKey && toDateKey(task.deadline) !== targetDateKey) {
      onRescheduleTask?.(task, targetDateKey);
    }
  };

  const getMonthGrid = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    const cells = [];

    for (let i = startOffset; i > 0; i--) {
      cells.push({ date: new Date(year, month, 1 - i), outside: true });
    }
    for (let dNum = 1; dNum <= lastDay.getDate(); dNum++) {
      cells.push({ date: new Date(year, month, dNum), outside: false });
    }
    while (cells.length % 7 !== 0) {
      const nextIdx = cells.length - (startOffset + lastDay.getDate()) + 1;
      cells.push({ date: new Date(year, month + 1, nextIdx), outside: true });
    }
    return cells;
  };

  const dailyHours = Array.from({ length: 14 }, (_, i) => i + 7);
  const now = new Date();
  const nowHourFloat = now.getHours() + now.getMinutes() / 60;
  const currentDayKey = toDateKey(currentDate);
  const dailyTasks = tasks.filter((t) => toDateKey(t.deadline) === currentDayKey);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#F5F5F5] tracking-tight">
            Academic Planner
          </h1>
          <p className="text-xs text-[#92949C] mt-1">
            Synchronized directly with your database tasks, exams, labs, and study sessions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex p-1 rounded-[10px] bg-[#131318] border border-white/[0.06]">
            {['daily', 'weekly', 'monthly'].map((mode) => {
              const active = viewMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`relative px-3 py-1.5 text-xs font-medium rounded-[8px] capitalize transition-colors ${
                    active ? 'text-[#0A0A0C] font-semibold' : 'text-[#92949C] hover:text-[#F5F5F5]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="planner-view-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-[8px] bg-gradient-to-r from-[#F5C044] to-[#E8A94C]"
                    />
                  )}
                  <span className="relative z-10">{mode}</span>
                </button>
              );
            })}
          </div>

          <Button variant="primary" onClick={() => onAddTask()}>
            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Add Event</span>
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-display font-semibold text-[#F5F5F5] tabular-nums">
            {viewMode === 'weekly' &&
              `${weekDays[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`}
            {viewMode === 'daily' &&
              currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            {viewMode === 'monthly' &&
              currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <button
            type="button"
            onClick={handleGoToday}
            className="px-2.5 py-0.5 rounded-[6px] bg-[#F5C044]/15 hover:bg-[#F5C044]/25 text-[11px] font-semibold text-[#F5C044] border border-[#F5C044]/30 transition-colors"
          >
            Today
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="icon" aria-label="Previous period" onClick={handlePrev} className="h-8 w-8 bg-[#131318]">
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Next period" onClick={handleNext} className="h-8 w-8 bg-[#131318]">
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </Button>
        </div>
      </div>

      {viewMode === 'weekly' && (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {weekDays.map((dayDate) => {
              const dayKey = toDateKey(dayDate);
              const dayTasks = tasks.filter((t) => toDateKey(t.deadline) === dayKey);
              return (
                <DroppableDayColumn
                  key={dayKey}
                  dayKey={dayKey}
                  dayDate={dayDate}
                  isToday={dayKey === realTodayKey}
                  isOverloaded={overloadedDates.has(dayKey)}
                  dayTasks={dayTasks}
                  onSelectTask={onSelectTask}
                  onAddTask={onAddTask}
                />
              );
            })}
          </div>
        </DndContext>
      )}

      {viewMode === 'daily' && (
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-[#92949C]">
              Drag across hours or tap a slot to schedule an event
            </span>
            <span className="text-xs text-[#92949C] tabular-nums">
              {dailyTasks.length} scheduled
            </span>
          </div>

          <div
            className="relative border border-white/[0.06] rounded-[12px] bg-[#131318] overflow-hidden select-none"
            onMouseLeave={() => {
              setDragHourStart(null);
              setDragHourEnd(null);
            }}
          >
            {currentDayKey === realTodayKey && nowHourFloat >= 7 && nowHourFloat <= 21 && (
              <div
                className="absolute left-14 right-0 h-[2px] bg-[#F0616D] z-30 pointer-events-none flex items-center"
                style={{ top: `${((nowHourFloat - 7) / 14) * 100}%` }}
              >
                <span className="w-2 h-2 rounded-full bg-[#F0616D] -ml-1" />
                <span className="ml-2 px-1.5 rounded bg-[#F0616D] text-[9px] font-bold text-white uppercase">
                  Now
                </span>
              </div>
            )}

            {dailyHours.map((hour) => {
              const hourTasks = dailyTasks.filter((t) => {
                const startH = parseInt((t.startTime || '09:00').split(':')[0], 10);
                return startH === hour;
              });
              const isSelectedRange =
                dragHourStart !== null &&
                dragHourEnd !== null &&
                hour >= Math.min(dragHourStart, dragHourEnd) &&
                hour <= Math.max(dragHourStart, dragHourEnd);

              return (
                <div
                  key={hour}
                  onMouseDown={() => {
                    setDragHourStart(hour);
                    setDragHourEnd(hour);
                  }}
                  onMouseEnter={() => {
                    if (dragHourStart !== null) setDragHourEnd(hour);
                  }}
                  onMouseUp={() => {
                    if (dragHourStart !== null) {
                      const startH = Math.min(dragHourStart, dragHourEnd ?? dragHourStart);
                      const endH = Math.max(dragHourStart, dragHourEnd ?? dragHourStart) + 1;
                      setDragHourStart(null);
                      setDragHourEnd(null);
                      onAddTask(currentDayKey, null, {
                        startTime: `${String(startH).padStart(2, '0')}:00`,
                        endTime: `${String(Math.min(23, endH)).padStart(2, '0')}:00`,
                      });
                    }
                  }}
                  className={`flex min-h-[52px] border-b border-white/[0.04] last:border-b-0 transition-colors cursor-crosshair ${
                    isSelectedRange ? 'bg-[#F5C044]/15' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  <div className="w-16 flex-shrink-0 px-3 py-2 text-[11px] font-medium text-[#62646D] border-r border-white/[0.04] tabular-nums">
                    {hour === 12 ? '12 PM' : hour > 12 ? `${hour - 12} PM` : `${hour} AM`}
                  </div>
                  <div className="flex-1 p-1.5 flex flex-wrap gap-2 items-center">
                    {hourTasks.map((t) => {
                      const sem = getSemanticType(t.taskType);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectTask(t);
                          }}
                          style={{ borderLeft: `3px solid ${sem.color}`, backgroundColor: sem.bg }}
                          className="px-3 py-1.5 rounded-[8px] border border-white/[0.08] text-left hover:brightness-110 transition-all"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[#F5F5F5]">{t.title}</span>
                            <span className="text-[10px] tabular-nums text-[#92949C]">
                              {t.startTime}–{t.endTime}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {viewMode === 'monthly' && (
        <Card className="p-3 sm:p-4">
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2 text-center text-[11px] font-semibold text-[#92949C] uppercase tracking-wider">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {getMonthGrid().map(({ date, outside }, idx) => {
              const key = toDateKey(date);
              const isToday = key === realTodayKey;
              const isBusy = overloadedDates.has(key);
              const dayTasks = tasks.filter((t) => toDateKey(t.deadline) === key);

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setCurrentDate(date);
                    setViewMode('daily');
                  }}
                  className={`min-h-[76px] sm:min-h-[92px] p-1.5 sm:p-2 rounded-[10px] border text-left flex flex-col justify-between transition-all hover:border-white/[0.16] ${
                    isToday
                      ? 'bg-[#17171D] border-[#F5C044]/50'
                      : outside
                      ? 'bg-[#0E0E12] border-white/[0.03] opacity-45'
                      : 'bg-[#131318] border-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isToday ? 'text-[#F5C044]' : 'text-[#F5F5F5]'
                      }`}
                    >
                      {date.getDate()}
                    </span>
                    {isBusy && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#F0616D]" title="Overloaded day" />
                    )}
                  </div>

                  <div className="space-y-1 w-full mt-1">
                    {dayTasks.slice(0, 2).map((t) => {
                      const sem = getSemanticType(t.taskType);
                      return (
                        <div
                          key={t.id}
                          className="flex items-center gap-1 px-1 py-0.5 rounded-[4px] text-[10px] truncate"
                          style={{ backgroundColor: sem.bg, color: sem.color }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: sem.color }} />
                          <span className="truncate text-[#F5F5F5] hidden sm:inline">{t.title}</span>
                        </div>
                      );
                    })}
                    {dayTasks.length > 2 && (
                      <span className="text-[10px] text-[#92949C] pl-1">
                        +{dayTasks.length - 2}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {tasks.length === 0 && (
        <EmptyState
          icon={CalendarIcon}
          title="No academic events on your planner yet"
          description="Add exams, labs, assignments, and study blocks to visualize your week and drag-to-reschedule deadlines."
          ctaLabel="Schedule your first event"
          onAction={() => onAddTask()}
        />
      )}
    </div>
  );
}
