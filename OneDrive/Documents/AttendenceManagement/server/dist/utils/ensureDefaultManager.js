"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ensureDefaultManager = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = require("../models/User");
const DEFAULT_EMAIL = process.env.DEFAULT_MANAGER_EMAIL ?? 'manager@tapacademy.com';
const DEFAULT_PASSWORD = process.env.DEFAULT_MANAGER_PASSWORD ?? 'Password@123';
const DEFAULT_EMPLOYEE_ID = process.env.DEFAULT_MANAGER_EMPLOYEE_ID ?? 'MGR001';
const DEFAULT_DEPARTMENT = process.env.DEFAULT_MANAGER_DEPARTMENT ?? 'Operations';
const DEFAULT_NAME = process.env.DEFAULT_MANAGER_NAME ?? 'Tap Academy Manager';
const ensureDefaultManager = async () => {
    const existing = await User_1.User.findOne({ email: DEFAULT_EMAIL });
    if (existing) {
        return;
    }
    const passwordHash = await bcryptjs_1.default.hash(DEFAULT_PASSWORD, 10);
    await User_1.User.create({
        name: DEFAULT_NAME,
        email: DEFAULT_EMAIL,
        password: passwordHash,
        role: 'manager',
        employeeId: DEFAULT_EMPLOYEE_ID,
        department: DEFAULT_DEPARTMENT,
    });
    console.log(`Default manager account created: ${DEFAULT_EMAIL}`);
};
exports.ensureDefaultManager = ensureDefaultManager;
//# sourceMappingURL=ensureDefaultManager.js.map