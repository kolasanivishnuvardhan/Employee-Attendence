import type { ErrorRequestHandler, NextFunction, Request, Response } from 'express';
import { ZodError, type ZodIssue } from 'zod';
import { AppError } from '../utils/appError';

type MaybeStatusError = {
  status?: unknown;
};

const isZodError = (error: unknown): error is ZodError => error instanceof ZodError;
const isAppError = (error: unknown): error is AppError => error instanceof AppError;
const formatZodIssues = (error: ZodError<unknown>) =>
  error.issues.map((issue: ZodIssue) => ({ path: issue.path.join('.'), message: issue.message }));

const handler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (isZodError(err)) {
    const issues = formatZodIssues(err);
    return res.status(400).json({
      message: 'Validation failed',
      issues,
    });
  }

  if (isAppError(err)) {
    return res.status(err.statusCode).json({ message: err.message, details: err.details });
  }

  console.error(err);
  const statusCandidate = (err as MaybeStatusError | undefined)?.status;
  const status = typeof statusCandidate === 'number' ? statusCandidate : 500;
  const message = err instanceof Error ? err.message : 'Internal Server Error';
  res.status(status).json({ message });
};

export const errorHandler: ErrorRequestHandler = handler;
