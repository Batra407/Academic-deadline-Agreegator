import * as projectService from '../services/projectService.js';
import { createProjectSchema, updateProjectSchema } from '../validators/index.js';
import { sendSuccess } from '../utils/responseHelper.js';

export const getProjects = async (req, res, next) => {
  try {
    const projects = await projectService.getProjects(req.user.id, req.query);
    return sendSuccess(res, projects);
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    const project = await projectService.getProjectById(req.user.id, req.params.id);
    return sendSuccess(res, project);
  } catch (error) {
    next(error);
  }
};

export const createProject = async (req, res, next) => {
  try {
    const validated = createProjectSchema.parse(req.body);
    const project = await projectService.createProject(req.user.id, validated);
    return sendSuccess(res, project, 'Project created successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const validated = updateProjectSchema.parse(req.body);
    const project = await projectService.updateProject(req.user.id, req.params.id, validated);
    return sendSuccess(res, project, 'Project updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    await projectService.deleteProject(req.user.id, req.params.id);
    return sendSuccess(res, null, 'Project deleted successfully');
  } catch (error) {
    next(error);
  }
};

