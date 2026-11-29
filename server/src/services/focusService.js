import prisma from '../config/db.js';

export const startFocusSession = async (userId, taskId = null) => {
  await prisma.focusSession.updateMany({
    where: { userId, status: 'Active' },
    data: { status: 'Paused' },
  });

  return prisma.focusSession.create({
    data: {
      userId,
      taskId: taskId || null,
      startTime: new Date(),
      status: 'Active',
      duration: 0,
    },
    include: {
      task: { select: { id: true, title: true } },
    },
  });
};

export const pauseFocusSession = async (userId, sessionId, currentSeconds = 0) => {
  const session = await prisma.focusSession.findFirst({
    where: { id: sessionId, userId },
  });

  if (!session) {
    const error = new Error('Focus session not found.');
    error.statusCode = 404;
    throw error;
  }

  return prisma.focusSession.update({
    where: { id: sessionId },
    data: {
      status: 'Paused',
      duration: Math.max(session.duration, currentSeconds),
    },
  });
};

export const resumeFocusSession = async (userId, sessionId) => {
  const session = await prisma.focusSession.findFirst({
    where: { id: sessionId, userId },
  });

  if (!session) {
    const error = new Error('Focus session not found.');
    error.statusCode = 404;
    throw error;
  }

  return prisma.focusSession.update({
    where: { id: sessionId },
    data: {
      status: 'Active',
    },
  });
};

export const completeFocusSession = async (userId, sessionId, finalSeconds = 0) => {
  const session = await prisma.focusSession.findFirst({
    where: { id: sessionId, userId },
  });

  if (!session) {
    const error = new Error('Focus session not found.');
    error.statusCode = 404;
    throw error;
  }

  const duration = Math.max(session.duration, finalSeconds);
  const endTime = new Date();

  if (session.taskId && duration > 0) {
    const additionalHours = duration / 3600;
    await prisma.academicTask.update({
      where: { id: session.taskId },
      data: {
        actualHours: { increment: Number(additionalHours.toFixed(2)) },
      },
    });
  }

  return prisma.focusSession.update({
    where: { id: sessionId },
    data: {
      status: 'Completed',
      duration,
      endTime,
    },
  });
};

export const getFocusHistory = async (userId) => {
  return prisma.focusSession.findMany({
    where: { userId },
    include: {
      task: {
        select: { id: true, title: true, course: { select: { courseCode: true, color: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
};

export const getFocusWidgetStats = async (userId) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const todaySessions = await prisma.focusSession.findMany({
    where: {
      userId,
      startTime: { gte: startOfToday },
    },
  });

  const totalTodaySeconds = todaySessions.reduce((acc, s) => acc + (s.duration || 0), 0);
  const totalMinutes = Math.floor(totalTodaySeconds / 60);

  const hourlySlots = [
    { hour: '8 AM', h: 8, seconds: 0 },
    { hour: '9 AM', h: 9, seconds: 0 },
    { hour: '10 AM', h: 10, seconds: 0 },
    { hour: '11 AM', h: 11, seconds: 0 },
    { hour: '12 PM', h: 12, seconds: 0 },
    { hour: '1 PM', h: 13, seconds: 0 },
    { hour: '2 PM', h: 14, seconds: 0 },
    { hour: '3 PM', h: 15, seconds: 0 },
    { hour: '4 PM', h: 16, seconds: 0 },
    { hour: '5 PM', h: 17, seconds: 0 },
    { hour: '6 PM', h: 18, seconds: 0 },
    { hour: '7 PM', h: 19, seconds: 0 },
  ];

  todaySessions.forEach((s) => {
    const sessionHour = new Date(s.startTime).getHours();
    const slot = hourlySlots.find((sl) => sl.h === sessionHour);
    if (slot) {
      slot.seconds += s.duration || 0;
    }
  });

  let peakHour = null;
  let maxSecs = 0;
  const chartBars = hourlySlots.map((slot) => {
    const mins = Math.floor(slot.seconds / 60);
    if (slot.seconds > maxSecs) {
      maxSecs = slot.seconds;
      peakHour = slot.hour;
    }
    return {
      hour: slot.hour,
      value: Math.min(100, Math.round((mins / 60) * 100)),
      minutes: mins,
      glowing: mins > 15,
      isPeak: false,
    };
  });

  if (peakHour && maxSecs > 0) {
    const peakSlot = chartBars.find((b) => b.hour === peakHour);
    if (peakSlot) peakSlot.isPeak = true;
  }

  const focusStabilityScore = totalMinutes > 0 ? Math.min(100, Math.round((totalMinutes / 180) * 100)) : 0;

  return {
    todayMinutes: totalMinutes,
    todayHours: Number((totalMinutes / 60).toFixed(1)),
    completedSessionsCount: todaySessions.filter((s) => s.status === 'Completed').length,
    chartBars,
    peakHour: maxSecs > 0 ? peakHour : null,
    focusStabilityScore,
    hasSessions: todaySessions.length > 0,
  };
};
