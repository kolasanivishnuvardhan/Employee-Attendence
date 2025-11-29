import type { Request, RequestHandler } from 'express';
import { config } from '../config/env';
import { AppError } from '../utils/appError';
import { verifyToken } from '../utils/token';

const extractToken = (req: Request): string | null => {
  const auth = req.get('authorization');
  if (auth?.startsWith('Bearer ')) {
    return auth.slice(7);
  }
  const cookieToken = typeof req.cookies?.token === 'string' ? req.cookies.token : null;
  return cookieToken;
};

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new AppError('Authentication required', 401);
  }
  const payload = verifyToken(token);
  req.user = payload;
  next();
};

export const requireRole = (role: 'employee' | 'manager'): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }
    if (req.user.role !== role) {
      throw new AppError('Forbidden', 403);
    }
    next();
  };
};

export const attachCorsCredentials: RequestHandler = (_req, res, next) => {
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Origin', config.clientUrl);
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  next();
};
