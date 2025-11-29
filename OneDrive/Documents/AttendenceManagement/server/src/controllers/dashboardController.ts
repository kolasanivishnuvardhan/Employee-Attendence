import type { RequestHandler } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/appError';
import { getEmployeeDashboardStats, getManagerDashboardStats } from '../services/attendanceService';

export const employeeDashboard: RequestHandler = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError('Unauthorized', 401);
  const stats = await getEmployeeDashboardStats(req.user.id);
  res.json(stats);
});

export const managerDashboard: RequestHandler = asyncHandler(async (_req, res) => {
  const stats = await getManagerDashboardStats();
  res.json(stats);
});
