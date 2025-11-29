import { Router } from 'express';
import {
  employeeCheckIn,
  employeeCheckOut,
  employeeTodayStatus,
  employeeHistory,
  employeeSummary,
  managerAllAttendance,
  managerEmployeeHistory,
  managerSummary,
  managerExportCsv,
  managerTodayStatus,
  managerAbsentToday,
} from '../controllers/attendanceController';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

// Employee routes
router.post('/checkin', requireAuth, requireRole('employee'), employeeCheckIn);
router.post('/checkout', requireAuth, requireRole('employee'), employeeCheckOut);
router.get('/today', requireAuth, requireRole('employee'), employeeTodayStatus);
router.get('/my-history', requireAuth, requireRole('employee'), employeeHistory);
router.get('/my-summary', requireAuth, requireRole('employee'), employeeSummary);

// Manager routes
router.get('/all', requireAuth, requireRole('manager'), managerAllAttendance);
router.get('/employee/:id', requireAuth, requireRole('manager'), managerEmployeeHistory);
router.get('/summary', requireAuth, requireRole('manager'), managerSummary);
router.get('/export', requireAuth, requireRole('manager'), managerExportCsv);
router.get('/today-status', requireAuth, requireRole('manager'), managerTodayStatus);
router.get('/today-absent', requireAuth, requireRole('manager'), managerAbsentToday);

export default router;
