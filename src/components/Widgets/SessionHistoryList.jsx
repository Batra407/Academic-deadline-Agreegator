import React, { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Clock, CheckCircle2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';

export default function SessionHistoryList({ sessions = [], onStartFocus }) {
  const parentRef = useRef(null);

  const rowVirtualizer = useVirtualizer({
    count: sessions.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 54,
    overscan: 4,
  });

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#F5C044]" strokeWidth={1.5} />
          <h3 className="text-sm font-display font-semibold text-[#F5F5F5]">
            Focus Session History
          </h3>
        </div>
        <span className="text-xs text-[#92949C] tabular-nums">
          {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}
        </span>
      </div>

      {sessions.length === 0 ? (
        <EmptyState
          compact
          icon={Clock}
          title="No focus sessions logged yet"
          description="Hit play on Deep Work Time to start recording focused study intervals."
          ctaLabel="Start focus timer"
          onAction={onStartFocus}
        />
      ) : (
        <div ref={parentRef} className="max-h-[220px] overflow-y-auto pr-1">
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const s = sessions[virtualRow.index];
              const startStr = s.startedAt
                ? new Date(s.startedAt).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                  })
                : '';
              const dateStr = s.startedAt
                ? new Date(s.startedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })
                : '';

              return (
                <div
                  key={s.id}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualRow.size - 6}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                  className="px-3.5 py-2 rounded-[10px] bg-[#131318] border border-white/[0.06] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80] flex-shrink-0" strokeWidth={1.5} />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#F5F5F5] truncate">
                        {s.linkedTaskTitle || 'Deep Work Session'}
                      </p>
                      <p className="text-[10px] text-[#92949C] tabular-nums">
                        {dateStr} · {startStr}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-[6px] bg-[#F5C044]/15 border border-[#F5C044]/25 text-[11px] font-semibold text-[#F5C044] tabular-nums flex-shrink-0">
                    {s.durationMin}m
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}

