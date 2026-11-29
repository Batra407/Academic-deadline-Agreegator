import prisma from '../config/db.js';

export const getGoals = async (userId) => {
  return prisma.goal.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
};

export const getGoalById = async (userId, goalId) => {
  const goal = await prisma.goal.findFirst({
    where: { id: goalId, userId },
  });

  if (!goal) {
    const error = new Error('Goal not found.');
    error.statusCode = 404;
    throw error;
  }

  return goal;
};

export const createGoal = async (userId, data) => {
  return prisma.goal.create({
    data: {
      ...data,
      targetDate: data.targetDate ? new Date(data.targetDate) : null,
      userId,
    },
  });
};

export const updateGoal = async (userId, goalId, data) => {
  const existing = await prisma.goal.findFirst({
    where: { id: goalId, userId },
  });

  if (!existing) {
    const error = new Error('Goal not found or unauthorized.');
    error.statusCode = 404;
    throw error;
  }

  return prisma.goal.update({
    where: { id: goalId },
    data: {
      ...data,
      targetDate: data.targetDate !== undefined ? (data.targetDate ? new Date(data.targetDate) : null) : existing.targetDate,
    },
  });
};

export const deleteGoal = async (userId, goalId) => {
  const existing = await prisma.goal.findFirst({
    where: { id: goalId, userId },
  });

  if (!existing) {
    const error = new Error('Goal not found or unauthorized.');
    error.statusCode = 404;
    throw error;
  }

  return prisma.goal.delete({
    where: { id: goalId },
  });
};
