/**
 * Repository Interface for Academic Deadline Aggregator
 *
 * Architecture Note:
 * All UI and Zustand stores read/write exclusively through this repository interface.
 * To swap between the local persistent repository and the Express/Prisma backend API,
 * toggle `USE_REMOTE_API` (or automatic token detection when user signs in).
 */
import { api } from '../services/api';
import { createSeedState } from '../data/seedData';

const STORAGE_KEY = 'ada_local_repo_v1';

function loadLocalDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.events) && Array.isArray(parsed.courses)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupt storage
  }
  const seeded = createSeedState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}

function saveLocalDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function uid(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// Plug in real API when user has an active auth session
function isRemoteAuthenticated() {
  return Boolean(localStorage.getItem('ada_token'));
}

export const academicRepository = {
  async loadWorkspace() {
    if (isRemoteAuthenticated()) {
      try {
        const [courses, events, projects, goals, notifications, focusHistory] = await Promise.all([
          api.courses.getAll(),
          api.tasks.getAll(),
          api.projects.getAll(),
          api.goals.getAll(),
          api.notifications.getAll(),
          api.focus.getHistory().catch(() => []),
        ]);
        const normalizedSessions = (focusHistory || []).map((s) => ({
          id: s.id,
          startedAt: s.startTime || s.startedAt || s.createdAt,
          endedAt: s.endTime || s.endedAt || s.updatedAt || s.createdAt,
          durationMin: Math.max(1, Math.round((s.duration || s.actualDuration || 60) / 60)),
          durationSec: s.duration || s.actualDuration || 60,
          linkedTaskId: s.taskId || null,
          linkedTaskTitle: s.task?.title || null,
        }));
        return {
          mode: 'remote',
          courses: courses || [],
          events: events || [],
          projects: projects || [],
          goals: goals || [],
          notifications: notifications || [],
          focusSessions: normalizedSessions,
        };
      } catch {
        // Fallback cleanly to local repository if remote API is unreachable
      }
    }

    const db = loadLocalDB();
    return { mode: 'local', ...db };
  },

  // --- EVENTS / TASKS ---
  async createEvent(payload) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.tasks.create(payload);
      } catch {
        // fall through to local
      }
    }
    const db = loadLocalDB();
    const course = payload.courseId ? db.courses.find((c) => c.id === payload.courseId) || null : null;
    const created = {
      ...payload,
      id: uid('evt'),
      course,
      status: payload.status || 'Not Started',
    };
    db.events = [created, ...db.events];
    saveLocalDB(db);
    return created;
  },

  async updateEvent(id, updates) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.tasks.update(id, updates);
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    const course = updates.courseId !== undefined
      ? db.courses.find((c) => c.id === updates.courseId) || null
      : undefined;
    db.events = db.events.map((e) =>
      e.id === id ? { ...e, ...updates, ...(course !== undefined && { course }) } : e
    );
    saveLocalDB(db);
    return db.events.find((e) => e.id === id);
  },

  async updateEventStatus(id, status) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.tasks.updateStatus(id, status);
      } catch {
        // fall through
      }
    }
    return this.updateEvent(id, { status });
  },

  async deleteEvent(id) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.tasks.delete(id);
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    db.events = db.events.filter((e) => e.id !== id);
    saveLocalDB(db);
    return true;
  },

  // --- COURSES ---
  async createCourse(payload) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.courses.create(payload);
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    const created = { ...payload, id: uid('c') };
    db.courses = [...db.courses, created];
    saveLocalDB(db);
    return created;
  },

  async updateCourse(id, updates) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.courses.update(id, updates);
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    db.courses = db.courses.map((c) => (c.id === id ? { ...c, ...updates } : c));
    saveLocalDB(db);
    return db.courses.find((c) => c.id === id);
  },

  async deleteCourse(id) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.courses.delete(id);
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    db.courses = db.courses.filter((c) => c.id !== id);
    saveLocalDB(db);
    return true;
  },

  // --- PROJECTS ---
  async createProject(payload) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.projects.create(payload);
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    const course = payload.courseId ? db.courses.find((c) => c.id === payload.courseId) || null : null;
    const created = { ...payload, id: uid('p'), course };
    db.projects = [created, ...db.projects];
    saveLocalDB(db);
    return created;
  },

  async updateProject(id, updates) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.projects.update(id, updates);
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    db.projects = db.projects.map((p) => (p.id === id ? { ...p, ...updates } : p));
    saveLocalDB(db);
    return db.projects.find((p) => p.id === id);
  },

  async deleteProject(id) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.projects.delete(id);
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    db.projects = db.projects.filter((p) => p.id !== id);
    saveLocalDB(db);
    return true;
  },

  // --- GOALS ---
  async createGoal(payload) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.goals.create(payload);
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    const created = { ...payload, id: uid('g') };
    db.goals = [created, ...db.goals];
    saveLocalDB(db);
    return created;
  },

  async updateGoal(id, updates) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.goals.update(id, updates);
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    db.goals = db.goals.map((g) => (g.id === id ? { ...g, ...updates } : g));
    saveLocalDB(db);
    return db.goals.find((g) => g.id === id);
  },

  async deleteGoal(id) {
    if (isRemoteAuthenticated()) {
      try {
        return await api.goals.delete(id);
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    db.goals = db.goals.filter((g) => g.id !== id);
    saveLocalDB(db);
    return true;
  },

  // --- FOCUS SESSIONS ---
  async saveFocusSession(session) {
    if (isRemoteAuthenticated()) {
      try {
        const started = await api.focus.start(session.linkedTaskId || null);
        if (started?.id) {
          await api.focus.complete(started.id, session.durationSec);
        }
      } catch {
        // fall through to local record
      }
    }
    const db = loadLocalDB();
    const record = {
      id: session.id || uid('fs'),
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      durationMin: Math.max(1, Math.round(session.durationSec / 60)),
      durationSec: session.durationSec,
      linkedTaskId: session.linkedTaskId || null,
      linkedTaskTitle: session.linkedTaskTitle || null,
    };
    db.focusSessions = [record, ...(db.focusSessions || [])];
    db.notifications = [
      {
        id: uid('n'),
        title: 'Deep Work Session Completed',
        message: `Logged ${record.durationMin}m of focused study${record.linkedTaskTitle ? ` on ${record.linkedTaskTitle}` : ''}.`,
        isRead: false,
        createdAt: record.endedAt,
      },
      ...(db.notifications || []),
    ];
    saveLocalDB(db);
    return record;
  },

  // --- NOTIFICATIONS ---
  async markNotificationRead(id) {
    if (isRemoteAuthenticated()) {
      try {
        await api.notifications.markRead(id);
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    db.notifications = db.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    saveLocalDB(db);
  },

  async markAllNotificationsRead() {
    if (isRemoteAuthenticated()) {
      try {
        await api.notifications.markAllRead();
      } catch {
        // fall through
      }
    }
    const db = loadLocalDB();
    db.notifications = db.notifications.map((n) => ({ ...n, isRead: true }));
    saveLocalDB(db);
  },

  resetSeed() {
    const seeded = createSeedState();
    saveLocalDB(seeded);
    return seeded;
  },
};

