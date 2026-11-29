import prisma from '../config/db.js';

export const getCourses = async (userId) => {
  return prisma.course.findMany({
    where: { userId },
    include: {
      tasks: {
        select: {
          id: true,
          title: true,
          status: true,
          priority: true,
          deadline: true,
          weightage: true,
          estimatedHours: true,
        },
      },
      projects: {
        select: {
          id: true,
          projectName: true,
          progress: true,
          status: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getCourseById = async (userId, courseId) => {
  const course = await prisma.course.findFirst({
    where: { id: courseId, userId },
    include: {
      tasks: {
        orderBy: { deadline: 'asc' },
      },
      projects: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!course) {
    const error = new Error('Course not found.');
    error.statusCode = 404;
    throw error;
  }

  return course;
};

export const createCourse = async (userId, data) => {
  return prisma.course.create({
    data: {
      ...data,
      userId,
    },
  });
};

export const updateCourse = async (userId, courseId, data) => {
  const existing = await prisma.course.findFirst({
    where: { id: courseId, userId },
  });

  if (!existing) {
    const error = new Error('Course not found or unauthorized.');
    error.statusCode = 404;
    throw error;
  }

  return prisma.course.update({
    where: { id: courseId },
    data,
  });
};

export const deleteCourse = async (userId, courseId) => {
  const existing = await prisma.course.findFirst({
    where: { id: courseId, userId },
  });

  if (!existing) {
    const error = new Error('Course not found or unauthorized.');
    error.statusCode = 404;
    throw error;
  }

  return prisma.course.delete({
    where: { id: courseId },
  });
};
