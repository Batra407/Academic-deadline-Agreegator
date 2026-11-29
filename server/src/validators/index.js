import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const createCourseSchema = z.object({
  courseName: z.string().min(2, 'Course name is required'),
  courseCode: z.string().min(2, 'Course code is required'),
  instructor: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  color: z.string().regex(/^#([0-9a-fA-F]{3}){1,2}$/, 'Invalid hex color').default('#D6A744'),
  semester: z.string().default('Fall 2026'),
});

export const updateCourseSchema = createCourseSchema.partial();

export const createTaskSchema = z.object({
  courseId: z.string().optional().nullable(),
  title: z.string().min(2, 'Task title is required'),
  description: z.string().optional().nullable(),
  taskType: z.enum([
    'Assignment',
    'Lab',
    'Quiz',
    'Examination',
    'Project',
    'Study Session',
    'Lecture',
    'Personal Task',
    'Other'
  ]).default('Assignment'),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).default('Medium'),
  status: z.enum(['Not Started', 'In Progress', 'Completed']).default('Not Started'),
  startDate: z.string().optional().nullable(),
  deadline: z.string().refine((val) => !isNaN(Date.parse(val)), 'Valid deadline date is required'),
  startTime: z.string().optional().nullable(),
  endTime: z.string().optional().nullable(),
  estimatedHours: z.number().min(0.1).default(1.0),
  weightage: z.number().min(0).max(100).default(0),
  actualHours: z.number().min(0).default(0.0),
});

export const updateTaskSchema = createTaskSchema.partial();

export const updateTaskStatusSchema = z.object({
  status: z.enum(['Not Started', 'In Progress', 'Completed']),
});

export const createProjectSchema = z.object({
  courseId: z.string().optional().nullable(),
  projectName: z.string().min(2, 'Project name is required'),
  description: z.string().optional().nullable(),
  startDate: z.string().optional().nullable(),
  deadline: z.string().optional().nullable(),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).default('Medium'),
  status: z.enum(['Not Started', 'In Progress', 'Completed']).default('In Progress'),
  progress: z.number().int().min(0).max(100).default(0),
});

export const updateProjectSchema = createProjectSchema.partial();

export const createGoalSchema = z.object({
  title: z.string().min(2, 'Goal title is required'),
  description: z.string().optional().nullable(),
  targetDate: z.string().optional().nullable(),
  status: z.enum(['Not Started', 'In Progress', 'Completed']).default('In Progress'),
  progress: z.number().int().min(0).max(100).default(0),
});

export const updateGoalSchema = createGoalSchema.partial();

export const startFocusSchema = z.object({
  taskId: z.string().optional().nullable(),
});
