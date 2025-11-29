"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.managerAbsentToday = exports.managerTodayStatus = exports.managerExportCsv = exports.managerSummary = exports.managerEmployeeHistory = exports.managerAllAttendance = exports.employeeSummary = exports.employeeHistory = exports.employeeTodayStatus = exports.employeeCheckOut = exports.employeeCheckIn = void 0;
const mongoose_1 = require("mongoose");
const zod_1 = require("zod");
const asyncHandler_1 = require("../utils/asyncHandler");
const appError_1 = require("../utils/appError");
const User_1 = require("../models/User");
const attendanceService_1 = require("../services/attendanceService");
const historyQuerySchema = zod_1.z.object({
    month: zod_1.z.coerce.number().optional(),
    year: zod_1.z.coerce.number().optional(),
});
const managerFilterSchema = zod_1.z.object({
    employeeId: zod_1.z.string().optional(),
    status: zod_1.z.enum(['present', 'absent', 'late', 'half-day']).optional(),
    startDate: zod_1.z.string().optional(),
    endDate: zod_1.z.string().optional(),
    department: zod_1.z.string().optional(),
});
exports.employeeCheckIn = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user)
        throw new appError_1.AppError('Unauthorized', 401);
    const user = req.user;
    const dbUser = await User_1.User.findById(user.id);
    if (!dbUser)
        throw new appError_1.AppError('User not found', 404);
    const record = await (0, attendanceService_1.checkIn)(dbUser);
    res.status(201).json(record);
});
exports.employeeCheckOut = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user)
        throw new appError_1.AppError('Unauthorized', 401);
    const record = await (0, attendanceService_1.checkOut)(req.user.id);
    res.json(record);
});
exports.employeeTodayStatus = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user)
        throw new appError_1.AppError('Unauthorized', 401);
    const record = await (0, attendanceService_1.getTodayStatus)(req.user.id);
    res.json(record ?? { status: 'not-marked' });
});
exports.employeeHistory = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user)
        throw new appError_1.AppError('Unauthorized', 401);
    const query = historyQuerySchema.parse(req.query);
    const records = await (0, attendanceService_1.getHistory)(req.user.id, query.month, query.year);
    res.json(records);
});
exports.employeeSummary = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user)
        throw new appError_1.AppError('Unauthorized', 401);
    const query = historyQuerySchema.parse(req.query);
    const summary = await (0, attendanceService_1.getMonthlySummary)(req.user.id, query.month, query.year);
    res.json(summary);
});
exports.managerAllAttendance = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const filters = managerFilterSchema.parse(req.query);
    const rows = await (0, attendanceService_1.getManagerAttendance)(filters);
    res.json(rows);
});
exports.managerEmployeeHistory = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    if (!id)
        throw new appError_1.AppError('Employee id is required', 400);
    const query = historyQuerySchema.parse(req.query);
    let userId = id;
    if (!mongoose_1.Types.ObjectId.isValid(id)) {
        const user = await User_1.User.findOne({ employeeId: id.trim() });
        if (!user) {
            throw new appError_1.AppError('Employee not found', 404);
        }
        userId = user._id.toString();
    }
    const rows = await (0, attendanceService_1.getHistory)(userId, query.month, query.year);
    res.json(rows);
});
exports.managerSummary = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    const summary = await (0, attendanceService_1.getManagerSummary)();
    res.json(summary);
});
exports.managerExportCsv = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const filters = managerFilterSchema.parse(req.query);
    const csv = await (0, attendanceService_1.exportAttendanceCsv)(filters);
    res.header('Content-Type', 'text/csv');
    res.attachment('attendance.csv');
    res.send(csv);
});
exports.managerTodayStatus = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    const summary = await (0, attendanceService_1.getTodayTeamStatus)();
    res.json(summary);
});
exports.managerAbsentToday = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    const rows = await (0, attendanceService_1.getTodayAbsentEmployees)();
    res.json(rows);
});
//# sourceMappingURL=attendanceController.js.map