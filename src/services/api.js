/**
 * Reusable Frontend API Client
 * Interfaces directly with the Node.js / Express backend
 */

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api' : '');

async function request(endpoint, options = {}) {
  if (!API_BASE_URL) {
    throw new Error('Cloud backend is not configured for this deployment. Changes are saved locally.');
  }
  const token = localStorage.getItem('ada_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
    credentials: 'include',
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      const error = new Error(data.message || 'API request failed');
      error.status = response.status;
      error.errors = data.errors;
      throw error;
    }

    return data.data;
  } catch (error) {
    console.error(`API Error on [${options.method || 'GET'} ${endpoint}]:`, error);
    throw error;
  }
}

export const api = {
  // Authentication
  auth: {
    register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    getMe: () => request('/auth/me'),
  },

  // Courses
  courses: {
    getAll: () => request('/courses'),
    getById: (id) => request(`/courses/${id}`),
    create: (courseData) => request('/courses', { method: 'POST', body: JSON.stringify(courseData) }),
    update: (id, courseData) => request(`/courses/${id}`, { method: 'PATCH', body: JSON.stringify(courseData) }),
    delete: (id) => request(`/courses/${id}`, { method: 'DELETE' }),
  },

  // Academic Tasks
  tasks: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/tasks${query ? `?${query}` : ''}`);
    },
    getById: (id) => request(`/tasks/${id}`),
    create: (taskData) => request('/tasks', { method: 'POST', body: JSON.stringify(taskData) }),
    update: (id, taskData) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(taskData) }),
    updateStatus: (id, status) => request(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    delete: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  },

  // Projects
  projects: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/projects${query ? `?${query}` : ''}`);
    },
    getById: (id) => request(`/projects/${id}`),
    create: (projectData) => request('/projects', { method: 'POST', body: JSON.stringify(projectData) }),
    update: (id, projectData) => request(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(projectData) }),
    delete: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
  },

  // Dashboard
  dashboard: {
    getOverview: () => request('/dashboard/overview'),
    getTimeline: (date) => request(`/dashboard/timeline${date ? `?date=${date}` : ''}`),
  },

  // Planner
  planner: {
    getEvents: (start, end) => {
      const query = new URLSearchParams({ ...(start && { start }), ...(end && { end }) }).toString();
      return request(`/planner/events${query ? `?${query}` : ''}`);
    },
  },

  // Goals
  goals: {
    getAll: () => request('/goals'),
    create: (goalData) => request('/goals', { method: 'POST', body: JSON.stringify(goalData) }),
    update: (id, goalData) => request(`/goals/${id}`, { method: 'PUT', body: JSON.stringify(goalData) }),
    delete: (id) => request(`/goals/${id}`, { method: 'DELETE' }),
  },

  // Analytics
  analytics: {
    getOverview: () => request('/analytics/overview'),
    getCourses: () => request('/analytics/courses'),
    getProductivity: () => request('/analytics/productivity'),
  },

  // Workload
  workload: {
    getWeekly: () => request('/workload/weekly'),
  },

  // Notifications
  notifications: {
    getAll: () => request('/notifications'),
    markRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
    markAllRead: () => request('/notifications/read-all', { method: 'PATCH' }),
  },

  // Focus Sessions
  focus: {
    start: (taskId = null) => request('/focus/start', { method: 'POST', body: JSON.stringify({ taskId }) }),
    pause: (id, seconds = 0) => request(`/focus/${id}/pause`, { method: 'POST', body: JSON.stringify({ seconds }) }),
    resume: (id) => request(`/focus/${id}/resume`, { method: 'POST' }),
    complete: (id, seconds = 0) => request(`/focus/${id}/complete`, { method: 'POST', body: JSON.stringify({ seconds }) }),
    getHistory: () => request('/focus/history'),
  },
};
