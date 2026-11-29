import { ZodError } from 'zod';
import { sendError } from '../utils/responseHelper.js';
import { logger } from '../utils/logger.js';

export const errorHandler = (err, req, res, next) => {
  logger.error(err.stack || err.message);

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return sendError(res, 'Validation failed', 400, formattedErrors);
  }

  // Handle Prisma unique constraint violations (e.g. unique email)
  if (err.code === 'P2002') {
    const target = err.meta?.target ? err.meta.target.join(', ') : 'field';
    return sendError(res, `A record with this ${target} already exists.`, 409);
  }

  // Handle Prisma record not found
  if (err.code === 'P2025') {
    return sendError(res, 'Requested resource not found.', 404);
  }

  return sendError(res, err.message || 'An unexpected server error occurred.', err.statusCode || 500);
};

