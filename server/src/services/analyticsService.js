import prisma from '../config/db.js';

export const getAnalyticsOverview = async (userId) => {
  const allTasks = await prisma.academicTask.findMany({
    where: { userId },
    include: {
      course: {
        select: { id: true, courseName: true, courseCode: true, color: true },
      },
    },
  });

  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((t) => t.status === 'Completed');
  const pendingTasks = allTasks.filter((t) => t.status !== 'Completed');

  const now = new Date();
  const overdueTasks = allTasks.filter((t) => {
    return t.status !== 'Completed' && new Date(t.deadline).getTime() < now.getTime();
  });

  const completionRate = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  const onTimeCompleted = completedTasks.filter((t) => {
    return new Date(t.updatedAt).getTime() <= new Date(t.deadline).getTime();
  });
  const onTimeSubmissionRate = completedTasks.length > 0 
    ? Math.round((onTimeCompleted.length / completedTasks.length) * 100) 
    : 0;

  const focusSessions = await prisma.focusSession.findMany({
    where: { userId, status: 'Completed' },
  });

  const totalFocusSeconds = focusSessions.reduce((sum, s) => sum + (s.duration || 0), 0);
  const totalFocusHours = Number((totalFocusSeconds / 3600).toFixed(1));

  let focusStabilityScore = 0;
  if (focusSessions.length > 0) {
    const consistencyFactor = Math.min(40, focusSessions.length * 8);
    const volumeFactor = Math.min(60, totalFocusHours * 10);
    focusStabilityScore = Math.min(100, Math.round(consistencyFactor + volumeFactor));
  }

  const courses = await prisma.course.findMany({
    where: { userId },
    include: {
      tasks: true,
      projects: true,
    },
  });

  const courseProgress = courses.map((c) => {
    const cTotal = c.tasks.length;
    const cDone = c.tasks.filter((t) => t.status === 'Completed').length;
    return {
      id: c.id,
      code: c.courseCode,
      name: c.courseName,
      color: c.color,
      totalTasks: cTotal,
      completedTasks: cDone,
      progress: cTotal > 0 ? Math.round((cDone / cTotal) * 100) : 0,
      activeProjectsCount: c.projects.filter((p) => p.status !== 'Completed').length,
    };
  });

  const projects = await prisma.project.findMany({
    where: { userId },
  });
  const activeProjectsCount = projects.filter((p) => p.status !== 'Completed').length;

  // Real activity heatmap date map { 'YYYY-MM-DD': count }
  const activityMap = {};
  allTasks.forEach((t) => {
    if (t.status === 'Completed') {
      const dStr = new Date(t.updatedAt).toISOString().split('T')[0];
      activityMap[dStr] = (activityMap[dStr] || 0) + 1;
    }
  });
  focusSessions.forEach((s) => {
    const dStr = new Date(s.startTime).toISOString().split('T')[0];
    activityMap[dStr] = (activityMap[dStr] || 0) + Math.ceil(s.duration / 1800);
  });

  return {
    hasData: totalTasks > 0 || courses.length > 0 || projects.length > 0 || focusSessions.length > 0,
    totalCourses: courses.length,
    totalTasks,
    completedTasksCount: completedTasks.length,
    pendingTasksCount: pendingTasks.length,
    overdueTasksCount: overdueTasks.length,
    activeProjectsCount,
    completionRate,
    onTimeSubmissionRate,
    totalFocusHours,
    focusStabilityScore,
    courseProgress,
    activityMap,
  };
};
