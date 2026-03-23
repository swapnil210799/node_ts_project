import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';
import logger from '../utils/logger.js';

// ── Global error handler middleware ────────────────────────────────────────────
// Attach AFTER all routes: app.use(errorHandler)
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  // Zod validation errors
  if (err instanceof ZodError) {
    logger.warn(`Validation error on ${req.method} ${req.path}`, { errors: err.errors });
    res.status(400).json({ status: 'fail', errors: err.errors });
    return;
  }

  // Known operational errors (AppError and its subclasses)
  if (err instanceof AppError) {
    logger.warn(`Operational error: ${err.message}`, {
      statusCode: err.statusCode,
      path: req.path,
      method: req.method,
    });
    res.status(err.statusCode).json({ status: 'fail', message: err.message });
    return;
  }

  // Unexpected / programming errors — log stack trace
  logger.error('Unexpected error', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  const isDev = process.env.NODE_ENV === 'development';
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    ...(isDev && { stack: err.stack }),
  });
};

// ── 404 handler — put before errorHandler ─────────────────────────────────────
export const notFoundHandler = (req: Request, _res: Response, next: NextFunction): void => {
  next(new AppError(`Route ${req.method} ${req.path} not found`, 404));
};
