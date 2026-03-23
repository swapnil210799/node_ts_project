import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

// Passes ZodError to the global errorHandler instead of handling it locally
export const validate =
  (schema: ZodSchema) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    try {
      schema.parse(req.body);
      next();
    } catch (err) {
      next(err); // forwarded to global error middleware
    }
  };
