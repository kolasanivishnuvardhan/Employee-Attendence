import type { RequestHandler, Response } from 'express';
import type { HydratedDocument } from 'mongoose';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { User, type IUser } from '../models/User';
import { AppError } from '../utils/appError';
import { signToken } from '../utils/token';
import { asyncHandler } from '../utils/asyncHandler';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['employee', 'manager']).default('employee'),
  employeeId: z.string().min(3),
  department: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type UserDoc = HydratedDocument<IUser>;

const buildAuthResponse = (user: UserDoc) => {
  const token = signToken({
    id: user._id.toString(),
    role: user.role,
    employeeId: user.employeeId,
    department: user.department,
  });
  return {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      employeeId: user.employeeId,
      department: user.department,
      createdAt: user.createdAt,
    },
  };
};

const setAuthCookie = (res: Response, token: string) => {
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 24,
  });
};

export const register: RequestHandler = asyncHandler(async (req, res) => {
  const body = registerSchema.parse(req.body);
  const existing = await User.findOne({ $or: [{ email: body.email }, { employeeId: body.employeeId }] });
  if (existing) {
    throw new AppError('User with this email or employeeId already exists', 400);
  }
  const passwordHash = await bcrypt.hash(body.password, 10);
  const user = await User.create({
    ...body,
    password: passwordHash,
  });
  const payload = buildAuthResponse(user);
  setAuthCookie(res, payload.token);
  res.status(201).json(payload);
});

export const login: RequestHandler = asyncHandler(async (req, res) => {
  const body = loginSchema.parse(req.body);
  const user = await User.findOne({ email: body.email });
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }
  const valid = await bcrypt.compare(body.password, user.password);
  if (!valid) {
    throw new AppError('Invalid credentials', 401);
  }
  const payload = buildAuthResponse(user);
  setAuthCookie(res, payload.token);
  res.json(payload);
});

export const me: RequestHandler = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new AppError('Unauthorized', 401);
  }
  const user = await User.findById(req.user.id).select('-password');
  if (!user) {
    throw new AppError('User not found', 404);
  }
  res.json(user);
});
