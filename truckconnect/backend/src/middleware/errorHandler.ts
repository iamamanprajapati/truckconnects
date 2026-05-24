import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import logger from '../utils/logger';

export class AppError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({ error: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      details: err.errors.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  if (err?.code === 'P2002') {
    res.status(409).json({ error: 'Duplicate entry — unique constraint failed' });
    return;
  }

  if (err?.code === 'P2025') {
    res.status(404).json({ error: 'Record not found' });
    return;
  }

  logger.error(`Unhandled error: ${err?.message || err}`);
  logger.error(err?.stack || '');
  res.status(500).json({ error: 'Internal server error' });
}
