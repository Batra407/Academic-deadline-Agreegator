import * as focusService from '../services/focusService.js';
import { startFocusSchema } from '../validators/index.js';
import { sendSuccess } from '../utils/responseHelper.js';

export const start = async (req, res, next) => {
  try {
    const validated = startFocusSchema.parse(req.body);
    const session = await focusService.startFocusSession(req.user.id, validated.taskId);
    return sendSuccess(res, session, 'Focus session started', 201);
  } catch (error) {
    next(error);
  }
};

export const pause = async (req, res, next) => {
  try {
    const { seconds } = req.body;
    const session = await focusService.pauseFocusSession(req.user.id, req.params.id, Number(seconds) || 0);
    return sendSuccess(res, session, 'Focus session paused');
  } catch (error) {
    next(error);
  }
};

export const resume = async (req, res, next) => {
  try {
    const session = await focusService.resumeFocusSession(req.user.id, req.params.id);
    return sendSuccess(res, session, 'Focus session resumed');
  } catch (error) {
    next(error);
  }
};

export const complete = async (req, res, next) => {
  try {
    const { seconds } = req.body;
    const session = await focusService.completeFocusSession(req.user.id, req.params.id, Number(seconds) || 0);
    return sendSuccess(res, session, 'Focus session completed');
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    const history = await focusService.getFocusHistory(req.user.id);
    return sendSuccess(res, history);
  } catch (error) {
    next(error);
  }
};

