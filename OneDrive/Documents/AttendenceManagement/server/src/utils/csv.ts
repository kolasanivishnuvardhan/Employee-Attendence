import { stringify } from 'csv-stringify/sync';
import type { IAttendance } from '../models/Attendance';

export const attendanceToCsv = (rows: IAttendance[]): string => {
  const records = rows.map((row) => ({
    employeeId: row.employee.employeeId,
    employeeName: row.employee.name,
    department: row.employee.department ?? '',
    date: row.date,
    checkInTime: row.checkInTime?.toISOString() ?? '',
    checkOutTime: row.checkOutTime?.toISOString() ?? '',
    status: row.status,
    totalHours: row.totalHours ?? 0,
  }));

  return stringify(records, { header: true });
};
