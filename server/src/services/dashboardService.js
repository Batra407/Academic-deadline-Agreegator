import prisma from '../config/db.js';
import { getFocusWidgetStats } from './focusService.js';
import { calculateWeeklyWorkload } from './workloadService.js';

export const getDashboardOverview = async (userId) => {
  // Fetch actual user tasks
  const allTasks = await prisma.academicTask.findMany({
    where: { userId },
    include: {
      course: {
        select: {
          id: true,
          courseCode: true,
          courseName: true,
          color: true,
        },
      },
    },
    orderBy: { deadline: 'asc' },
  });

  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((t) => t.status === 'Completed');
  const pendingTasks = allTasks.filter((t) => t.status !== 'Completed');

  const now = new Date();
  const overdueTasks = allTasks.filter((t) => {
    return t.status !== 'Completed' && new Date(t.deadline).getTime() < now.getTime();
  });

  const next7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const upcomingDeadlines = pendingTasks.filter((t) => {
    const d = new Date(t.deadline);
    return d >= now && d <= next7Days;
  });

  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  // Real focus stats
  const focusStats = await getFocusWidgetStats(userId);

  // Real goals
  const goals = await prisma.goal.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
  const completedGoals = goals.filter((g) => g.status === 'Completed' || g.progress === 100);

  // Real projects
  const projects = await prisma.project.findMany({
    where: { userId },
    include: {
      course: { select: { courseCode: true, color: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  const activeProjectsCount = projects.filter((p) => p.status !== 'Completed').length;

  // Real workload
  const workload = await calculateWeeklyWorkload(userId);

  // Today's tasks for daily timeline (using real today's date)
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);

  const todayTasks = allTasks.filter((t) => {
    const d = new Date(t.deadline);
    return d >= startOfToday && d <= endOfToday;
  });

  const hasData = totalTasks > 0 || goals.length > 0 || projects.length > 0 || focusStats.hasSessions;

  return {
    hasData,
    stats: {
      totalTasks,
      pendingTasks: pendingTasks.length,
      completedTasks: completedTasks.length,
      overdueTasks: overdueTasks.length,
      upcomingDeadlinesCount: upcomingDeadlines.length,
      activeProjectsCount,
      completionPercentage,
      totalFocusHours: focusStats.todayHours,
    },
    deepWork: {
      minutes: focusStats.todayMinutes,
      completedSessions: focusStats.completedSessionsCount,
      hasSessions: focusStats.hasSessions,
    },
    attentionQuality: {
      score: completionPercentage > 0 ? Math.min(98, 65 + Math.round(completionPercentage * 0.33)) : 0,
      hasData: totalTasks > 0,
    },
    focusStability: {
      score: focusStats.focusStabilityScore,
      chartBars: focusStats.chartBars,
      peakHour: focusStats.peakHour,
      hasData: focusStats.hasSessions,
    },
    goals: {
      total: goals.length,
      completed: completedGoals.length,
      list: goals.slice(0, 5),
    },
    timeline: {
      todayCount: todayTasks.length,
      tasks: todayTasks,
    },
    workload: {
      totalWeeklyHours: workload.totalWeeklyHours,
      pressureLevel: workload.pressureLevel,
      busiestDay: workload.busiestDay,
      alerts: workload.alerts,
    },
    upcomingDeadlinesList: upcomingDeadlines.slice(0, 5),
  };
};

export const getTimelineEvents = async (userId, targetDateStr = null) => {
  const targetDate = targetDateStr ? new Date(targetDateStr) : new Date();
  const startOfDay = new Date(targetDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);

  return prisma.academicTask.findMany({
    where: {
      userId,
      deadline: {
        gte: startOfDay,
        lte: endOfDay,
      },
    },
    include: {
      course: {
        select: {
          id: true,
          courseCode: true,
          courseName: true,
          color: true,
        },
      },
    },
    orderBy: {
      deadline: 'asc',
    },
  });
};
