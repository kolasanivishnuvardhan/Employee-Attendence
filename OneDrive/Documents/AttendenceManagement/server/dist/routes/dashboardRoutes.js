"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dashboardController_1 = require("../controllers/dashboardController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/employee', auth_1.requireAuth, (0, auth_1.requireRole)('employee'), dashboardController_1.employeeDashboard);
router.get('/manager', auth_1.requireAuth, (0, auth_1.requireRole)('manager'), dashboardController_1.managerDashboard);
exports.default = router;
//# sourceMappingURL=dashboardRoutes.js.map