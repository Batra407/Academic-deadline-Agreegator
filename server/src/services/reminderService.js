import prisma from '../config/db.js';
import { logger } from '../utils/logger.js';

/**
 * Calculate scheduled reminder Date based on option and deadline/event time
 */
export const calculateReminderTime = (deadlineDate, option) => {
  const target = new Date(deadlineDate).getTime();
  let offsetMs = 0;

  switch (option) {
    case 'at_time':
      offsetMs = 0;
      break;
    case '5_minutes_before':
      offsetMs = 5 * 60 * 1000;
      break;
    case '10_minutes_before':
      offsetMs = 10 * 60 * 1000;
      break;
    case '15_minutes_before':
      offsetMs = 15 * 60 * 1000;
      break;
    case '30_minutes_before':
      offsetMs = 30 * 60 * 1000;
      break;
    case '1_hour_before':
      offsetMs = 60 * 60 * 1000;
      break;
    case '1_day_before':
      offsetMs = 24 * 60 * 60 * 1000;
      break;
    default:
      offsetMs = 10 * 60 * 1000;
  }

  return new Date(target - offsetMs);
};

/**
 * Schedule or update reminder when a task/event is created or updated
 */
export const scheduleTaskReminder = async (task) => {
  if (!task.reminderOption || task.reminderOption === 'none') {
    // If reminder set to none, cancel any existing pending reminder
    await prisma.reminder.updateMany({
      where: { taskId: task.id, status: 'pending' },
      data: { status: 'cancelled' },
    });
    return;
  }

  const scheduledAt = calculateReminderTime(task.deadline, task.reminderOption);

  // Check if a pending reminder already exists for this task
  const existing = await prisma.reminder.findFirst({
    where: { taskId: task.id, status: 'pending' },
  });

  if (existing) {
    await prisma.reminder.update({
      where: { id: existing.id },
      data: {
        scheduledAt,
        reminderType: task.reminderOption,
      },
    });
  } else {
    await prisma.reminder.create({
      data: {
        userId: task.userId,
        taskId: task.id,
        scheduledAt,
        reminderType: task.reminderOption,
        status: 'pending',
      },
    });
  }
};

/**
 * Cancel pending reminders for a task (e.g. task deleted or completed)
 */
export const cancelTaskReminders = async (taskId) => {
  await prisma.reminder.updateMany({
    where: { taskId, status: 'pending' },
    data: { status: 'cancelled' },
  });
};

/**
 * Main background processor: checks due reminders and overdue tasks
 */
export const processRemindersAndDeadlines = async () => {
  const now = new Date();

  try {
    // 1. Process Due Reminders
    const dueReminders = await prisma.reminder.findMany({
      where: {
        status: 'pending',
        scheduledAt: { lte: now },
      },
      include: {
        task: {
          include: {
            course: { select: { courseCode: true } },
          },
        },
        user: {
          include: {
            notificationPreference: true,
          },
        },
      },
    });

    for (const rem of dueReminders) {
      if (!rem.task || rem.task.status === 'Completed') {
        // Mark cancelled if task deleted or already completed
        await prisma.reminder.update({
          where: { id: rem.id },
          data: { status: 'cancelled' },
        });
        continue;
      }

      const prefs = rem.user?.notificationPreference || {
        eventRemindersEnabled: true,
        deadlineRemindersEnabled: true,
      };

      const isEvent = rem.task.taskType === 'Lecture' || rem.task.taskType === 'Study Session' || rem.task.taskType === 'Meeting';
      const isEnabled = isEvent ? prefs.eventRemindersEnabled : prefs.deadlineRemindersEnabled;

      if (isEnabled) {
        const courseTag = rem.task.course ? `[${rem.task.course.courseCode}] ` : '';
        const title = isEvent
          ? `Upcoming Event: ${courseTag}${rem.task.title}`
          : `Deadline Reminder: ${courseTag}${rem.task.title}`;

        const diffMinutes = Math.max(0, Math.round((new Date(rem.task.deadline).getTime() - now.getTime()) / (60 * 1000)));
        let timeDesc = diffMinutes <= 1 ? 'is happening now' : `starts in ~${diffMinutes} minutes`;
        if (!isEvent) {
          timeDesc = diffMinutes <= 1 ? 'is due now' : `is due in ~${diffMinutes} minutes`;
          if (diffMinutes >= 1440) {
            timeDesc = `is due in ${Math.round(diffMinutes / 1440)} day(s)`;
          } else if (diffMinutes >= 60) {
            timeDesc = `is due in ${Math.round(diffMinutes / 60)} hour(s)`;
          }
        }

        const message = `${courseTag}"${rem.task.title}" ${timeDesc}.`;

        // Check duplicate notification
        const existingNotif = await prisma.notification.findFirst({
          where: {
            userId: rem.userId,
            relatedTaskId: rem.taskId,
            type: isEvent ? 'event_reminder' : 'deadline_reminder',
            createdAt: { gte: new Date(now.getTime() - 2 * 60 * 60 * 1000) },
          },
        });

        if (!existingNotif) {
          await prisma.notification.create({
            data: {
              userId: rem.userId,
              taskId: rem.taskId,
              relatedTaskId: rem.taskId,
              title,
              message,
              type: isEvent ? 'event_reminder' : 'deadline_reminder',
              scheduledAt: rem.scheduledAt,
              isRead: false,
            },
          });
          logger.info(`Dispatched reminder notification for task: ${rem.task.title}`);
        }
      }

      // Mark reminder sent
      await prisma.reminder.update({
        where: { id: rem.id },
        data: {
          status: 'sent',
          sentAt: now,
        },
      });
    }

    // 2. Check Overdue Tasks
    const overdueTasks = await prisma.academicTask.findMany({
      where: {
        status: { in: ['Not Started', 'In Progress'] },
        deadline: { lt: now },
      },
      include: {
        course: { select: { courseCode: true } },
        user: { include: { notificationPreference: true } },
      },
    });

    for (const task of overdueTasks) {
      const prefs = task.user?.notificationPreference || { deadlineRemindersEnabled: true };
      if (!prefs.deadlineRemindersEnabled) continue;

      const courseTag = task.course ? `[${task.course.courseCode}] ` : '';
      const existingOverdue = await prisma.notification.findFirst({
        where: {
          userId: task.userId,
          relatedTaskId: task.id,
          type: 'overdue_task',
        },
      });

      if (!existingOverdue) {
        await prisma.notification.create({
          data: {
            userId: task.userId,
            taskId: task.id,
            relatedTaskId: task.id,
            title: `Overdue Task: ${courseTag}${task.title}`,
            message: `The deadline for "${task.title}" has passed. Prioritize completion immediately.`,
            type: 'overdue_task',
            scheduledAt: now,
            isRead: false,
          },
        });
        logger.info(`Dispatched overdue notification for task: ${task.title}`);
      }
    }
  } catch (err) {
    logger.error('Error processing reminders & deadlines:', err);
  }
};
