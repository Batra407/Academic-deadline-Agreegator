import * as analyticsService from '../services/analyticsService.js';
import { sendSuccess } from '../utils/responseHelper.js';

export const getOverview = async (req, res, next) => {
  try {
    const data = await analyticsService.getAnalyticsOverview(req.user.id);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

export const getCourses = async (req, res, next) => {
  try {
    const data = await analyticsService.getAnalyticsOverview(req.user.id);
    return sendSuccess(res, data.courseProgress);
  } catch (error) {
    next(error);
  }
};

export const getProductivity = async (req, res, next) => {
  try {
    const data = await analyticsService.getAnalyticsOverview(req.user.id);
    return sendSuccess(res, {
      totalFocusHours: data.totalFocusHours,
      focusStabilityScore: data.focusStabilityScore,
      activityMap: data.activityMap,
      completionRate: data.completionRate,
      onTimeSubmissionRate: data.onTimeSubmissionRate,
    });
  } catch (error) {
    next(error);
  }
};

