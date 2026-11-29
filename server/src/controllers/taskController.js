import * as taskService from '../services/taskService.js';
import { createTaskSchema, updateTaskSchema, updateTaskStatusSchema } from '../validators/index.js';
import { sendSuccess } from '../utils/responseHelper.js';

export const getTasks = async (req, res, next) => {
  try {
    const tasks = await taskService.getTasks(req.user.id, req.query);
    return sendSuccess(res, tasks);
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.user.id, req.params.id);
    return sendSuccess(res, task);
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const validated = createTaskSchema.parse(req.body);
    const task = await taskService.createTask(req.user.id, {
      ...validated,
      deadline: new Date(validated.deadline),
    });
    return sendSuccess(res, task, 'Task created successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const validated = updateTaskSchema.parse(req.body);
    const payload = {
      ...validated,
      ...(validated.deadline && { deadline: new Date(validated.deadline) }),
    };
    const task = await taskService.updateTask(req.user.id, req.params.id, payload);
    return sendSuccess(res, task, 'Task updated successfully');
  } catch (error) {
    next(error);
  }
};

export const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = updateTaskStatusSchema.parse(req.body);
    const task = await taskService.updateTaskStatus(req.user.id, req.params.id, status);
    return sendSuccess(res, task, `Task status updated to ${status}`);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.user.id, req.params.id);
    return sendSuccess(res, null, 'Task deleted successfully');
  } catch (error) {
    next(error);
  }
};

