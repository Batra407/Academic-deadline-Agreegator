import * as dashboardService from '../services/dashboardService.js';
import { sendSuccess } from '../utils/responseHelper.js';

export const getOverview = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboardOverview(req.user.id);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

export const getTimeline = async (req, res, next) => {
  try {
    const events = await dashboardService.getTimelineEvents(req.user.id, req.query.date);
    return sendSuccess(res, events);
  } catch (error) {
    next(error);
  }
};

