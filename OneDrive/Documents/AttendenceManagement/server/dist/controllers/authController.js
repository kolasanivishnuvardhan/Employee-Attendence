"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.me = exports.login = exports.register = void 0;
const zod_1 = require("zod");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = require("../models/User");
const appError_1 = require("../utils/appError");
const token_1 = require("../utils/token");
const asyncHandler_1 = require("../utils/asyncHandler");
const registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
    role: zod_1.z.enum(['employee', 'manager']).default('employee'),
    employeeId: zod_1.z.string().min(3),
    department: zod_1.z.string().optional(),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
});
const buildAuthResponse = (user) => {
    const token = (0, token_1.signToken)({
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
const setAuthCookie = (res, token) => {
    res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60 * 24,
    });
};
exports.register = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const body = registerSchema.parse(req.body);
    const existing = await User_1.User.findOne({ $or: [{ email: body.email }, { employeeId: body.employeeId }] });
    if (existing) {
        throw new appError_1.AppError('User with this email or employeeId already exists', 400);
    }
    const passwordHash = await bcryptjs_1.default.hash(body.password, 10);
    const user = await User_1.User.create({
        ...body,
        password: passwordHash,
    });
    const payload = buildAuthResponse(user);
    setAuthCookie(res, payload.token);
    res.status(201).json(payload);
});
exports.login = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const body = loginSchema.parse(req.body);
    const user = await User_1.User.findOne({ email: body.email });
    if (!user) {
        throw new appError_1.AppError('Invalid credentials', 401);
    }
    const valid = await bcryptjs_1.default.compare(body.password, user.password);
    if (!valid) {
        throw new appError_1.AppError('Invalid credentials', 401);
    }
    const payload = buildAuthResponse(user);
    setAuthCookie(res, payload.token);
    res.json(payload);
});
exports.me = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw new appError_1.AppError('Unauthorized', 401);
    }
    const user = await User_1.User.findById(req.user.id).select('-password');
    if (!user) {
        throw new appError_1.AppError('User not found', 404);
    }
    res.json(user);
});
//# sourceMappingURL=authController.js.map