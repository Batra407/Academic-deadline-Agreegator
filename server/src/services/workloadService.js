import prisma from '../config/db.js';

export const calculateWeeklyWorkload = async (userId) => {
  const now = new Date();
  
  // Calculate start of current week (Monday)
  const dayOfWeek = now.getDay();
  const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + distanceToMonday);
  monday.setHours(0, 0, 0, 0);

  // End of current week (Sunday 23:59:59)
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  // Fetch actual tasks for user due this week
  const weekTasks = await prisma.academicTask.findMany({
    where: {
      userId,
      deadline: {
        gte: monday,
        lte: sunday,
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

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dailyWorkload = days.map((dayName, index) => {
    const targetDate = new Date(monday);
    targetDate.setDate(monday.getDate() + index);

    const tasksOnDay = weekTasks.filter((t) => {
      const d = new Date(t.deadline);
      return (
        d.getFullYear() === targetDate.getFullYear() &&
        d.getMonth() === targetDate.getMonth() &&
        d.getDate() === targetDate.getDate()
      );
    });

    const hours = tasksOnDay.reduce((sum, t) => sum + (Number(t.estimatedHours) || 1), 0);

    return {
      day: dayName,
      date: targetDate.toISOString().split('T')[0],
      hours: Number(hours.toFixed(1)),
      tasksCount: tasksOnDay.length,
      tasks: tasksOnDay.map((t) => ({
        id: t.id,
        title: t.title,
        courseCode: t.course ? t.course.courseCode : 'Personal',
        color: t.course ? t.course.color : '#D6A744',
        priority: t.priority,
        status: t.status,
      })),
      isPeak: false,
    };
  });

  let maxHours = 0;
  let peakIndex = -1;
  dailyWorkload.forEach((d, idx) => {
    if (d.hours > maxHours) {
      maxHours = d.hours;
      peakIndex = idx;
    }
  });

  if (peakIndex >= 0 && maxHours > 0) {
    dailyWorkload[peakIndex].isPeak = true;
  }

  const totalWeeklyHours = Number(dailyWorkload.reduce((sum, d) => sum + d.hours, 0).toFixed(1));
  const upcomingDeadlinesCount = weekTasks.filter((t) => t.status !== 'Completed').length;

  const overlappingDays = dailyWorkload.filter((d) => d.tasksCount > 1);
  const hasOverlappingDeadlines = overlappingDays.length > 0;
  const isHeavyWeek = totalWeeklyHours >= 20 || upcomingDeadlinesCount >= 6;

  let pressureLevel = 'balanced';
  if (totalWeeklyHours >= 25 || upcomingDeadlinesCount >= 8) {
    pressureLevel = 'critical';
  } else if (totalWeeklyHours >= 15 || upcomingDeadlinesCount >= 5) {
    pressureLevel = 'elevated';
  } else if (totalWeeklyHours === 0) {
    pressureLevel = 'light';
  }

  const alerts = [];
  if (isHeavyWeek) {
    alerts.push({
      type: 'warning',
      message: `High workload week detected (${totalWeeklyHours} estimated study hours across ${upcomingDeadlinesCount} deadlines).`,
    });
  }
  if (hasOverlappingDeadlines) {
    overlappingDays.forEach((od) => {
      alerts.push({
        type: 'danger',
        message: `${od.tasksCount} deadlines clash on ${od.day} (${od.date}). Consider completing some deliverables in advance.`,
      });
    });
  }

  return {
    weekRange: {
      start: monday.toISOString(),
      end: sunday.toISOString(),
    },
    dailyWorkload,
    totalWeeklyHours,
    upcomingDeadlinesCount,
    isHeavyWeek,
    hasOverlappingDeadlines,
    pressureLevel,
    alerts,
    busiestDay: peakIndex >= 0 ? dailyWorkload[peakIndex].day : 'None',
  };
};
