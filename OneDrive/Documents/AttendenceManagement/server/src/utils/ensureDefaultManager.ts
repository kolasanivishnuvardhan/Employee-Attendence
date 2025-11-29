import bcrypt from 'bcryptjs';
import { User } from '../models/User';

const DEFAULT_EMAIL = process.env.DEFAULT_MANAGER_EMAIL ?? 'manager@tapacademy.com';
const DEFAULT_PASSWORD = process.env.DEFAULT_MANAGER_PASSWORD ?? 'Password@123';
const DEFAULT_EMPLOYEE_ID = process.env.DEFAULT_MANAGER_EMPLOYEE_ID ?? 'MGR001';
const DEFAULT_DEPARTMENT = process.env.DEFAULT_MANAGER_DEPARTMENT ?? 'Operations';
const DEFAULT_NAME = process.env.DEFAULT_MANAGER_NAME ?? 'Tap Academy Manager';

export const ensureDefaultManager = async () => {
  const existing = await User.findOne({ email: DEFAULT_EMAIL });
  if (existing) {
    return;
  }
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
  await User.create({
    name: DEFAULT_NAME,
    email: DEFAULT_EMAIL,
    password: passwordHash,
    role: 'manager',
    employeeId: DEFAULT_EMPLOYEE_ID,
    department: DEFAULT_DEPARTMENT,
  });
  console.log(`Default manager account created: ${DEFAULT_EMAIL}`);
};
