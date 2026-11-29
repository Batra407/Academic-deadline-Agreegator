import prisma from '../config/db.js';
import { sendSuccess } from '../utils/responseHelper.js';

export const getEvents = async (req, res, next) => {
  try {
    const { start, end } = req.query;

    const where = { userId: req.user.id };
    if (start && end) {
      where.deadline = {
        gte: new Date(start),
        lte: new Date(end),
      };
    }

    const tasks = await prisma.academicTask.findMany({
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
      orderBy: {
        deadline: 'asc',
      },
    });

    return sendSuccess(res, tasks);
  } catch (error) {
    next(error);
  }
};
