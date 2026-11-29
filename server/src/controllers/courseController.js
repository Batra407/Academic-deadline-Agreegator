import * as courseService from '../services/courseService.js';
import { createCourseSchema, updateCourseSchema } from '../validators/index.js';
import { sendSuccess } from '../utils/responseHelper.js';

export const getCourses = async (req, res, next) => {
  try {
    const courses = await courseService.getCourses(req.user.id);
    return sendSuccess(res, courses);
  } catch (error) {
    next(error);
  }
};

export const getCourseById = async (req, res, next) => {
  try {
    const course = await courseService.getCourseById(req.user.id, req.params.id);
    return sendSuccess(res, course);
  } catch (error) {
    next(error);
  }
};

export const createCourse = async (req, res, next) => {
  try {
    const validated = createCourseSchema.parse(req.body);
    const course = await courseService.createCourse(req.user.id, validated);
    return sendSuccess(res, course, 'Course created successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const updateCourse = async (req, res, next) => {
  try {
    const validated = updateCourseSchema.parse(req.body);
    const course = await courseService.updateCourse(req.user.id, req.params.id, validated);
    return sendSuccess(res, course, 'Course updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteCourse = async (req, res, next) => {
  try {
    await courseService.deleteCourse(req.user.id, req.params.id);
    return sendSuccess(res, null, 'Course deleted successfully');
  } catch (error) {
    next(error);
  }
};

