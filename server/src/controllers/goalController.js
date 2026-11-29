import * as goalService from '../services/goalService.js';
import { createGoalSchema, updateGoalSchema } from '../validators/index.js';
import { sendSuccess } from '../utils/responseHelper.js';

export const getGoals = async (req, res, next) => {
  try {
    const goals = await goalService.getGoals(req.user.id);
    return sendSuccess(res, goals);
  } catch (error) {
    next(error);
  }
};

export const createGoal = async (req, res, next) => {
  try {
    const validated = createGoalSchema.parse(req.body);
    const goal = await goalService.createGoal(req.user.id, validated);
    return sendSuccess(res, goal, 'Goal created successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const updateGoal = async (req, res, next) => {
  try {
    const validated = updateGoalSchema.parse(req.body);
    const goal = await goalService.updateGoal(req.user.id, req.params.id, validated);
    return sendSuccess(res, goal, 'Goal updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteGoal = async (req, res, next) => {
  try {
    await goalService.deleteGoal(req.user.id, req.params.id);
    return sendSuccess(res, null, 'Goal deleted successfully');
  } catch (error) {
    next(error);
  }
};

