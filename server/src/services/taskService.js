import prisma from '../config/db.js';
import { calculateTaskPriority } from './priorityEngine.js';

export const getTasks = async (userId, filters = {}) => {
  const where = { userId };

  if (filters.courseId) where.courseId = filters.courseId;
  if (filters.status) where.status = filters.status;
  if (filters.priority) where.priority = filters.priority;
  if (filters.taskType) where.taskType = filters.taskType;

  if (filters.startDate && filters.endDate) {
    where.deadline = {
      gte: new Date(filters.startDate),
      lte: new Date(filters.endDate),
    };
  }

  return prisma.academicTask.findMany({
    where,
    include: {
      course: {
        select: {
          id: true,
          courseName: true,
          courseCode: true,
          color: true,
        },
      },
      notifications: true,
    },
    orderBy: {
      deadline: 'asc',
    },
  });
};

export const getTaskById = async (userId, taskId) => {
  const task = await prisma.academicTask.findFirst({
    where: { id: taskId, userId },
    include: {
      course: true,
      notifications: true,
      focusSessions: true,
    },
  });

  if (!task) {
    const error = new Error('Academic task not found.');
    error.statusCode = 404;
    throw error;
  }

  return task;
};

export const createTask = async (userId, data) => {
  if (data.courseId) {
    const course = await prisma.course.findFirst({
      where: { id: data.courseId, userId },
    });
    if (!course) {
      data.courseId = null;
    }
  }

  // Calculate or verify smart priority
  let priority = data.priority;
  if (!priority) {
    const result = calculateTaskPriority({
      deadline: data.deadline,
      weightage: data.weightage,
      estimatedHours: data.estimatedHours,
      status: data.status,
    });
    priority = result.priority;
  }

  return prisma.academicTask.create({
    data: {
      ...data,
      priority,
      deadline: new Date(data.deadline),
      startDate: data.startDate ? new Date(data.startDate) : null,
      userId,
    },
    include: {
      course: {
        select: {
          id: true,
          courseName: true,
          courseCode: true,
          color: true,
        },
      },
    },
  });
};

export const updateTask = async (userId, taskId, data) => {
  const existing = await prisma.academicTask.findFirst({
    where: { id: taskId, userId },
  });

  if (!existing) {
    const error = new Error('Task not found or unauthorized.');
    error.statusCode = 404;
    throw error;
  }

  if (data.courseId) {
    const course = await prisma.course.findFirst({
      where: { id: data.courseId, userId },
    });
    if (!course) {
      data.courseId = null;
    }
  }

  const payload = {
    ...data,
    ...(data.deadline && { deadline: new Date(data.deadline) }),
    ...(data.startDate && { startDate: new Date(data.startDate) }),
  };

  return prisma.academicTask.update({
    where: { id: taskId },
    data: payload,
    include: {
      course: {
        select: {
          id: true,
          courseName: true,
          courseCode: true,
          color: true,
        },
      },
    },
  });
};

export const updateTaskStatus = async (userId, taskId, status) => {
  const existing = await prisma.academicTask.findFirst({
    where: { id: taskId, userId },
  });

  if (!existing) {
    const error = new Error('Task not found.');
    error.statusCode = 404;
    throw error;
  }

  const { priority } = calculateTaskPriority({
    deadline: existing.deadline,
    weightage: existing.weightage,
    estimatedHours: existing.estimatedHours,
    status,
  });

  return prisma.academicTask.update({
    where: { id: taskId },
    data: {
      status,
      priority: status === 'Completed' ? 'Low' : priority,
    },
    include: {
      course: {
        select: {
          id: true,
          courseName: true,
          courseCode: true,
          color: true,
        },
      },
    },
  });
};

export const deleteTask = async (userId, taskId) => {
  const existing = await prisma.academicTask.findFirst({
    where: { id: taskId, userId },
  });

  if (!existing) {
    const error = new Error('Task not found or unauthorized.');
    error.statusCode = 404;
    throw error;
  }

  return prisma.academicTask.delete({
    where: { id: taskId },
  });
};
