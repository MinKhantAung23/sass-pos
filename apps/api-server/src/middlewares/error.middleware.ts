import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';
import { logger } from '../config/logger';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let errors: any = undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation Error';
    errors = err.issues.map((e) => ({
      path: e.path.join('.'),
      message: e.message
    }));
  } else {
    // Unhandled or unexpected error
    logger.error('Unexpected Error: %o', err);
    if (process.env.NODE_ENV === 'development') {
      message = err.message;
      errors = err.stack;
    }
  }

  res.status(statusCode).json({
    status: 'error',
    message,
    ...(errors && { errors }),
  });
};
