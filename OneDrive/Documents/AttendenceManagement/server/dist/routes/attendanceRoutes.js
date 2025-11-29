"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const attendanceController_1 = require("../controllers/attendanceController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Employee routes
router.post('/checkin', auth_1.requireAuth, (0, auth_1.requireRole)('employee'), attendanceController_1.employeeCheckIn);
router.post('/checkout', auth_1.requireAuth, (0, auth_1.requireRole)('employee'), attendanceController_1.employeeCheckOut);
router.get('/today', auth_1.requireAuth, (0, auth_1.requireRole)('employee'), attendanceController_1.employeeTodayStatus);
router.get('/my-history', auth_1.requireAuth, (0, auth_1.requireRole)('employee'), attendanceController_1.employeeHistory);
router.get('/my-summary', auth_1.requireAuth, (0, auth_1.requireRole)('employee'), attendanceController_1.employeeSummary);
// Manager routes
router.get('/all', auth_1.requireAuth, (0, auth_1.requireRole)('manager'), attendanceController_1.managerAllAttendance);
router.get('/employee/:id', auth_1.requireAuth, (0, auth_1.requireRole)('manager'), attendanceController_1.managerEmployeeHistory);
router.get('/summary', auth_1.requireAuth, (0, auth_1.requireRole)('manager'), attendanceController_1.managerSummary);
router.get('/export', auth_1.requireAuth, (0, auth_1.requireRole)('manager'), attendanceController_1.managerExportCsv);
router.get('/today-status', auth_1.requireAuth, (0, auth_1.requireRole)('manager'), attendanceController_1.managerTodayStatus);
router.get('/today-absent', auth_1.requireAuth, (0, auth_1.requireRole)('manager'), attendanceController_1.managerAbsentToday);
exports.default = router;
//# sourceMappingURL=attendanceRoutes.js.map