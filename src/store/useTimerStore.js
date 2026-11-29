import { create } from 'zustand';

/**
 * Isolated Focus Timer Store.
 * 1-second ticks mutate only `elapsedSec` here so sibling components
 * and the main App tree never re-render every second.
 */
export const useTimerStore = create((set, get) => ({
  status: 'idle', // 'idle' | 'running' | 'paused' | 'completed'
  elapsedSec: 0,
  startedAt: null,
  linkedTaskId: null,
  linkedTaskTitle: null,

  startTimer: (linkedTask = null) => {
    const state = get();
    if (state.status === 'running') return;
    set({
      status: 'running',
      startedAt: state.startedAt || new Date().toISOString(),
      linkedTaskId: linkedTask?.id ?? state.linkedTaskId,
      linkedTaskTitle: linkedTask?.title ?? state.linkedTaskTitle,
    });
  },

  pauseTimer: () => {
    if (get().status !== 'running') return;
    set({ status: 'paused' });
  },

  tick: () => {
    if (get().status === 'running') {
      set((s) => ({ elapsedSec: s.elapsedSec + 1 }));
    }
  },

  completeTimer: () => {
    const s = get();
    const endedAt = new Date().toISOString();
    const record = {
      startedAt: s.startedAt || endedAt,
      endedAt,
      durationSec: Math.max(60, s.elapsedSec),
      linkedTaskId: s.linkedTaskId,
      linkedTaskTitle: s.linkedTaskTitle,
    };
    set({
      status: 'completed',
      elapsedSec: 0,
      startedAt: null,
    });
    return record;
  },

  resetTimer: () => {
    set({
      status: 'idle',
      elapsedSec: 0,
      startedAt: null,
      linkedTaskId: null,
      linkedTaskTitle: null,
    });
  },
}));

