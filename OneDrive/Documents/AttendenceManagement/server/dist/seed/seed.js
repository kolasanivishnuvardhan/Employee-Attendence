"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const faker_1 = require("@faker-js/faker");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const dayjs_1 = __importDefault(require("dayjs"));
const db_1 = require("../config/db");
const User_1 = require("../models/User");
const Attendance_1 = require("../models/Attendance");
const attendanceService_1 = require("../services/attendanceService");
const EMPLOYEE_PASSWORD = 'Password@123';
const SAMPLE_EMPLOYEES = [
    { name: 'Ishaan Rao', email: 'employee1@tapacademy.com', employeeId: 'EMP001', department: 'Engineering' },
    { name: 'Meera Kulkarni', email: 'employee2@tapacademy.com', employeeId: 'EMP002', department: 'Product' },
    { name: 'Dev Singh', email: 'employee3@tapacademy.com', employeeId: 'EMP003', department: 'Design' },
    { name: 'Riya Fernandes', email: 'employee4@tapacademy.com', employeeId: 'EMP004', department: 'People Ops' },
    { name: 'Arjun Patel', email: 'employee5@tapacademy.com', employeeId: 'EMP005', department: 'Customer Success' },
    { name: 'Nisha Dutta', email: 'employee6@tapacademy.com', employeeId: 'EMP006', department: 'Engineering' },
];
const createEmployees = async () => {
    const passwordHash = await bcryptjs_1.default.hash(EMPLOYEE_PASSWORD, 10);
    const manager = await User_1.User.create({
        name: 'Ava Manager',
        email: 'manager@tapacademy.com',
        password: passwordHash,
        role: 'manager',
        employeeId: 'MGR001',
        department: 'Operations',
    });
    const employees = await User_1.User.insertMany(SAMPLE_EMPLOYEES.map((employee) => ({
        ...employee,
        password: passwordHash,
        role: 'employee',
    })));
    return { manager, employees };
};
const createAttendance = async (employees) => {
    const records = [];
    for (const employee of employees) {
        for (let i = 1; i <= 30; i += 1) {
            const day = (0, dayjs_1.default)().subtract(i, 'day');
            if (day.day() === 0 || day.day() === 6)
                continue; // skip weekends
            const absenceRoll = Math.random();
            if (absenceRoll < 0.15) {
                // Absent, record explicit doc for analytics
                records.push({
                    userId: employee._id,
                    date: day.format('YYYY-MM-DD'),
                    status: 'absent',
                    employee: {
                        employeeId: employee.employeeId,
                        name: employee.name,
                        department: employee.department,
                    },
                });
                continue;
            }
            const checkIn = day.hour(9).minute(0).second(0).toDate();
            checkIn.setMinutes(checkIn.getMinutes() + faker_1.faker.number.int({ min: -15, max: 60 }));
            const checkOut = day.hour(17).minute(0).second(0).toDate();
            checkOut.setMinutes(checkOut.getMinutes() + faker_1.faker.number.int({ min: -30, max: 30 }));
            const totalHours = Number((0, attendanceService_1.calculateTotalHours)(checkIn, checkOut).toFixed(2));
            const status = (0, attendanceService_1.deriveStatus)(checkIn, checkOut);
            records.push({
                userId: employee._id,
                date: day.format('YYYY-MM-DD'),
                checkInTime: checkIn,
                checkOutTime: checkOut,
                totalHours,
                status,
                employee: {
                    employeeId: employee.employeeId,
                    name: employee.name,
                    department: employee.department,
                },
            });
        }
    }
    await Attendance_1.Attendance.insertMany(records);
};
const run = async () => {
    await (0, db_1.connectDb)();
    await Attendance_1.Attendance.deleteMany({});
    await User_1.User.deleteMany({});
    const { employees } = await createEmployees();
    await createAttendance(employees);
    console.log('Seed data inserted. Sample logins:');
    console.log('- Manager: manager@tapacademy.com / Password@123');
    employees.forEach((emp, idx) => {
        console.log(`- Employee ${idx + 1}: ${emp.email} / ${EMPLOYEE_PASSWORD}`);
    });
    process.exit(0);
};
run().catch((err) => {
    console.error(err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map