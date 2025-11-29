import { faker } from '@faker-js/faker';
import bcrypt from 'bcryptjs';
import dayjs from 'dayjs';
import type { HydratedDocument, Types } from 'mongoose';
import { connectDb } from '../config/db';
import { User, type IUser } from '../models/User';
import { Attendance, type IAttendance } from '../models/Attendance';
import { deriveStatus, calculateTotalHours } from '../services/attendanceService';

const EMPLOYEE_PASSWORD = 'Password@123';

const SAMPLE_EMPLOYEES: Array<Pick<IUser, 'name' | 'email' | 'employeeId' | 'department'>> = [
  { name: 'Ishaan Rao', email: 'employee1@tapacademy.com', employeeId: 'EMP001', department: 'Engineering' },
  { name: 'Meera Kulkarni', email: 'employee2@tapacademy.com', employeeId: 'EMP002', department: 'Product' },
  { name: 'Dev Singh', email: 'employee3@tapacademy.com', employeeId: 'EMP003', department: 'Design' },
  { name: 'Riya Fernandes', email: 'employee4@tapacademy.com', employeeId: 'EMP004', department: 'People Ops' },
  { name: 'Arjun Patel', email: 'employee5@tapacademy.com', employeeId: 'EMP005', department: 'Customer Success' },
  { name: 'Nisha Dutta', email: 'employee6@tapacademy.com', employeeId: 'EMP006', department: 'Engineering' },
];

const createEmployees = async () => {
  const passwordHash = await bcrypt.hash(EMPLOYEE_PASSWORD, 10);
  const manager = await User.create({
    name: 'Ava Manager',
    email: 'manager@tapacademy.com',
    password: passwordHash,
    role: 'manager',
    employeeId: 'MGR001',
    department: 'Operations',
  });

  const employees = await User.insertMany(
    SAMPLE_EMPLOYEES.map((employee) => ({
      ...employee,
      password: passwordHash,
      role: 'employee',
    }))
  );

  return { manager, employees };
};

type AttendanceSeed = {
  userId: Types.ObjectId;
  date: string;
  checkInTime?: Date;
  checkOutTime?: Date;
  totalHours?: number;
  status: IAttendance['status'];
  employee: {
    employeeId: string;
    name: string;
    department?: string | undefined;
  };
};

const createAttendance = async (employees: HydratedDocument<IUser>[]) => {
  const records: AttendanceSeed[] = [];
  for (const employee of employees) {
    for (let i = 1; i <= 30; i += 1) {
      const day = dayjs().subtract(i, 'day');
      if (day.day() === 0 || day.day() === 6) continue; // skip weekends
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
      checkIn.setMinutes(checkIn.getMinutes() + faker.number.int({ min: -15, max: 60 }));
      const checkOut = day.hour(17).minute(0).second(0).toDate();
      checkOut.setMinutes(checkOut.getMinutes() + faker.number.int({ min: -30, max: 30 }));
      const totalHours = Number(calculateTotalHours(checkIn, checkOut).toFixed(2));
      const status = deriveStatus(checkIn, checkOut);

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

  await Attendance.insertMany(records);
};

const run = async () => {
  await connectDb();
  await Attendance.deleteMany({});
  await User.deleteMany({});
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
