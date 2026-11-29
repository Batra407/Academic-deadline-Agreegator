import prisma from '../config/db.js';

export const getProjects = async (userId, filters = {}) => {
  const where = { userId };
  if (filters.courseId) where.courseId = filters.courseId;
  if (filters.status) where.status = filters.status;

  return prisma.project.findMany({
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
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getProjectById = async (userId, projectId) => {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
    include: {
      course: true,
    },
  });

  if (!project) {
    const error = new Error('Project not found.');
    error.statusCode = 404;
    throw error;
  }

  return project;
};

export const createProject = async (userId, data) => {
  if (data.courseId) {
    const course = await prisma.course.findFirst({
      where: { id: data.courseId, userId },
    });
    if (!course) data.courseId = null;
  }

  return prisma.project.create({
    data: {
      ...data,
      startDate: data.startDate ? new Date(data.startDate) : null,
      deadline: data.deadline ? new Date(data.deadline) : null,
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

export const updateProject = async (userId, projectId, data) => {
  const existing = await prisma.project.findFirst({
    where: { id: projectId, userId },
  });

  if (!existing) {
    const error = new Error('Project not found or unauthorized.');
    error.statusCode = 404;
    throw error;
  }

  if (data.courseId) {
    const course = await prisma.course.findFirst({
      where: { id: data.courseId, userId },
    });
    if (!course) data.courseId = null;
  }

  return prisma.project.update({
    where: { id: projectId },
    data: {
      ...data,
      startDate: data.startDate !== undefined ? (data.startDate ? new Date(data.startDate) : null) : existing.startDate,
      deadline: data.deadline !== undefined ? (data.deadline ? new Date(data.deadline) : null) : existing.deadline,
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

export const deleteProject = async (userId, projectId) => {
  const existing = await prisma.project.findFirst({
    where: { id: projectId, userId },
  });

  if (!existing) {
    const error = new Error('Project not found or unauthorized.');
    error.statusCode = 404;
    throw error;
  }

  return prisma.project.delete({
    where: { id: projectId },
  });
};

