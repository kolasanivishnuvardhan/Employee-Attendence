import { Router } from 'express';
import { employeeDashboard, managerDashboard } from '../controllers/dashboardController';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.get('/employee', requireAuth, requireRole('employee'), employeeDashboard);
router.get('/manager', requireAuth, requireRole('manager'), managerDashboard);

export default router;
