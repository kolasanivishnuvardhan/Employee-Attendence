"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.managerDashboard = exports.employeeDashboard = void 0;
const asyncHandler_1 = require("../utils/asyncHandler");
const appError_1 = require("../utils/appError");
const attendanceService_1 = require("../services/attendanceService");
exports.employeeDashboard = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user)
        throw new appError_1.AppError('Unauthorized', 401);
    const stats = await (0, attendanceService_1.getEmployeeDashboardStats)(req.user.id);
    res.json(stats);
});
exports.managerDashboard = (0, asyncHandler_1.asyncHandler)(async (_req, res) => {
    const stats = await (0, attendanceService_1.getManagerDashboardStats)();
    res.json(stats);
});
//# sourceMappingURL=dashboardController.js.map