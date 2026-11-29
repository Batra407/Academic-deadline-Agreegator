// Clean initial state constants — zero fake data

export const EMPTY_USER = null;

export const EMPTY_COURSES = [];

export const EMPTY_TASKS = [];

export const EMPTY_GOALS = [];

export const EMPTY_PROJECTS = [];

export const EMPTY_NOTIFICATIONS = [];

// Helper to format activity matrix strictly from real data
export function generateActivityDataFromMap(activityMap = {}) {
  const months = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'];
  const weeks = 52;
  const daysPerWeek = 7;
  const matrix = [];

  // Generate 52 weeks relative to current date
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(now.getDate() - (52 * 7));

  for (let w = 0; w < weeks; w++) {
    const week = [];
    for (let d = 0; d < daysPerWeek; d++) {
      const cellDate = new Date(startDate);
      cellDate.setDate(startDate.getDate() + (w * 7 + d));
      const dateKey = cellDate.toISOString().split('T')[0];
      const count = activityMap[dateKey] || 0;

      let level = 0;
      if (count > 0) {
        if (count >= 4) level = 4;
        else if (count === 3) level = 3;
        else if (count === 2) level = 2;
        else level = 1;
      }

      week.push({
        week: w,
        day: d,
        date: dateKey,
        level,
        count,
        hours: (count * 0.75).toFixed(1),
        tasksCompleted: count,
      });
    }
    matrix.push(week);
  }

  return { months, matrix };
}
