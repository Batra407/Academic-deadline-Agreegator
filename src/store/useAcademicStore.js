import { create } from 'zustand';
import { academicRepository } from '../repositories/academicRepository';

export const useAcademicStore = create((set, get) => ({
  courses: [],
  events: [],
  projects: [],
  goals: [],
  focusSessions: [],
  notifications: [],
  loading: true,
  dataMode: 'local',
  toasts: [],
  recentItems: [],

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts, { id, type: 'info', ...toast }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, toast.duration || 4000);
  },

  dismissToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },

  recordRecentItem: (item) => {
    set((s) => {
      const filtered = s.recentItems.filter((r) => r.id !== item.id);
      return { recentItems: [item, ...filtered].slice(0, 5) };
    });
  },

  loadWorkspace: async () => {
    set({ loading: true });
    try {
      const data = await academicRepository.loadWorkspace();
      set({
        courses: data.courses || [],
        events: data.events || [],
        projects: data.projects || [],
        goals: data.goals || [],
        focusSessions: data.focusSessions || [],
        notifications: data.notifications || [],
        dataMode: data.mode || 'local',
      });
    } catch (err) {
      get().pushToast({ type: 'error', title: 'Failed to load workspace', description: err.message });
    } finally {
      set({ loading: false });
    }
  },

  // --- EVENTS ---
  createEvent: async (payload) => {
    const created = await academicRepository.createEvent(payload);
    await get().loadWorkspace();
    get().pushToast({ type: 'success', title: 'Event scheduled', description: created?.title || payload.title });
    return created;
  },

  updateEvent: async (id, updates) => {
    const updated = await academicRepository.updateEvent(id, updates);
    await get().loadWorkspace();
    get().pushToast({ type: 'success', title: 'Event updated' });
    return updated;
  },

  updateEventStatus: async (id, status) => {
    // Optimistic status toggle
    const prevEvents = get().events;
    set({
      events: prevEvents.map((e) => (e.id === id ? { ...e, status } : e)),
    });
    try {
      await academicRepository.updateEventStatus(id, status);
    } catch (err) {
      set({ events: prevEvents });
      get().pushToast({ type: 'error', title: 'Status update failed', description: err.message });
    }
  },

  rescheduleEventOptimistic: async (event, targetDateKey, newStartTime, newEndTime) => {
    const prevEvents = get().events;
    const endT = newEndTime || event.endTime || '23:59';
    const startT = newStartTime || event.startTime || '09:00';
    const updatedDeadline = new Date(`${targetDateKey}T${endT}:00`).toISOString();

    // Instant optimistic update
    set({
      events: prevEvents.map((e) =>
        e.id === event.id
          ? { ...e, deadline: updatedDeadline, startTime: startT, endTime: endT }
          : e
      ),
    });

    try {
      await academicRepository.updateEvent(event.id, {
        ...event,
        deadline: updatedDeadline,
        startTime: startT,
        endTime: endT,
      });
      get().pushToast({
        type: 'success',
        title: 'Event rescheduled',
        description: `${event.title} moved to ${targetDateKey}`,
      });
    } catch (err) {
      // Rollback on failure
      set({ events: prevEvents });
      get().pushToast({
        type: 'error',
        title: 'Reschedule rolled back',
        description: err.message || 'Could not persist change.',
      });
    }
  },

  deleteEvent: async (id) => {
    await academicRepository.deleteEvent(id);
    await get().loadWorkspace();
    get().pushToast({ type: 'info', title: 'Event deleted' });
  },

  // --- COURSES ---
  createCourse: async (payload) => {
    await academicRepository.createCourse(payload);
    await get().loadWorkspace();
    get().pushToast({ type: 'success', title: 'Course created', description: payload.courseCode });
  },

  updateCourse: async (id, updates) => {
    await academicRepository.updateCourse(id, updates);
    await get().loadWorkspace();
  },

  deleteCourse: async (id) => {
    await academicRepository.deleteCourse(id);
    await get().loadWorkspace();
  },

  // --- PROJECTS ---
  createProject: async (payload) => {
    await academicRepository.createProject(payload);
    await get().loadWorkspace();
    get().pushToast({ type: 'success', title: 'Project created', description: payload.projectName });
  },

  updateProject: async (id, updates) => {
    await academicRepository.updateProject(id, updates);
    await get().loadWorkspace();
  },

  updateProjectStatus: async (id, status) => {
    const prev = get().projects;
    set({
      projects: prev.map((p) => (p.id === id ? { ...p, status } : p)),
    });
    try {
      await academicRepository.updateProject(id, { status });
    } catch (err) {
      set({ projects: prev });
      get().pushToast({ type: 'error', title: 'Could not move project', description: err.message });
    }
  },

  deleteProject: async (id) => {
    await academicRepository.deleteProject(id);
    await get().loadWorkspace();
  },

  // --- GOALS ---
  createGoal: async (payload) => {
    await academicRepository.createGoal(payload);
    await get().loadWorkspace();
    get().pushToast({ type: 'success', title: 'Goal created', description: payload.title });
  },

  updateGoal: async (id, updates) => {
    await academicRepository.updateGoal(id, updates);
    await get().loadWorkspace();
  },

  deleteGoal: async (id) => {
    await academicRepository.deleteGoal(id);
    await get().loadWorkspace();
  },

  // --- FOCUS SESSIONS ---
  logFocusSession: async (session) => {
    const saved = await academicRepository.saveFocusSession(session);
    await get().loadWorkspace();
    get().pushToast({
      type: 'success',
      title: 'Focus session logged',
      description: `Saved ${saved.durationMin}m of deep work.`,
    });
    return saved;
  },

  // --- NOTIFICATIONS ---
  markNotificationRead: async (id) => {
    await academicRepository.markNotificationRead(id);
    await get().loadWorkspace();
  },

  markAllNotificationsRead: async () => {
    await academicRepository.markAllNotificationsRead();
    await get().loadWorkspace();
  },
}));

