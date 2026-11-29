import * as workloadService from '../services/workloadService.js';
import { sendSuccess } from '../utils/responseHelper.js';

export const getWeekly = async (req, res, next) => {
  try {
    const data = await workloadService.calculateWeeklyWorkload(req.user.id);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

