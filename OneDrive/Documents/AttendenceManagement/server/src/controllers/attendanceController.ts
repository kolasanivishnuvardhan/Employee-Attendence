import type { RequestHandler } from 'express';
import { Types } from 'mongoose';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/appError';
import { User } from '../models/User';
import {
  checkIn,
  checkOut,
  getTodayStatus,
  getHistory,
  getMonthlySummary,
  getManagerAttendance,
  exportAttendanceCsv,
  getTodayTeamStatus,
  getManagerSummary,
  type ManagerFilter,
  getTodayAbsentEmployees,
} from '../services/attendanceService';

const historyQuerySchema = z.object({
  month: z.coerce.number().optional(),
  year: z.coerce.number().optional(),
});

const managerFilterSchema = z.object({
  employeeId: z.string().optional(),
  status: z.enum(['present', 'absent', 'late', 'half-day']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  department: z.string().optional(),
});

export const employeeCheckIn: RequestHandler = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError('Unauthorized', 401);
  const user = req.user;
  const dbUser = await User.findById(user.id);
  if (!dbUser) throw new AppError('User not found', 404);
  const record = await checkIn(dbUser);
  res.status(201).json(record);
});

export const employeeCheckOut: RequestHandler = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError('Unauthorized', 401);
  const record = await checkOut(req.user.id);
  res.json(record);
});

export const employeeTodayStatus: RequestHandler = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError('Unauthorized', 401);
  const record = await getTodayStatus(req.user.id);
  res.json(record ?? { status: 'not-marked' });
});

export const employeeHistory: RequestHandler = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError('Unauthorized', 401);
  const query = historyQuerySchema.parse(req.query);
  const records = await getHistory(req.user.id, query.month, query.year);
  res.json(records);
});

export const employeeSummary: RequestHandler = asyncHandler(async (req, res) => {
  if (!req.user) throw new AppError('Unauthorized', 401);
  const query = historyQuerySchema.parse(req.query);
  const summary = await getMonthlySummary(req.user.id, query.month, query.year);
  res.json(summary);
});

export const managerAllAttendance: RequestHandler = asyncHandler(async (req, res) => {
  const filters: ManagerFilter = managerFilterSchema.parse(req.query);
  const rows = await getManagerAttendance(filters);
  res.json(rows);
});

export const managerEmployeeHistory: RequestHandler = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id) throw new AppError('Employee id is required', 400);

  const query = historyQuerySchema.parse(req.query);

  let userId = id;
  if (!Types.ObjectId.isValid(id)) {
    const user = await User.findOne({ employeeId: id.trim() });
    if (!user) {
      throw new AppError('Employee not found', 404);
    }
    userId = user._id.toString();
  }

  const rows = await getHistory(userId, query.month, query.year);
  res.json(rows);
});

export const managerSummary: RequestHandler = asyncHandler(async (_req, res) => {
  const summary = await getManagerSummary();
  res.json(summary);
});

export const managerExportCsv: RequestHandler = asyncHandler(async (req, res) => {
  const filters: ManagerFilter = managerFilterSchema.parse(req.query);
  const csv = await exportAttendanceCsv(filters);
  res.header('Content-Type', 'text/csv');
  res.attachment('attendance.csv');
  res.send(csv);
});

export const managerTodayStatus: RequestHandler = asyncHandler(async (_req, res) => {
  const summary = await getTodayTeamStatus();
  res.json(summary);
});

export const managerAbsentToday: RequestHandler = asyncHandler(async (_req, res) => {
  const rows = await getTodayAbsentEmployees();
  res.json(rows);
});
