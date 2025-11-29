import type { Document, Model, Types } from 'mongoose';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'half-day';
interface EmployeeSnapshot {
    employeeId: string;
    name: string;
    department?: string | undefined;
}
export interface IAttendance extends Document {
    userId: Types.ObjectId;
    date: string;
    checkInTime?: Date;
    checkOutTime?: Date;
    status: AttendanceStatus;
    totalHours?: number;
    createdAt: Date;
    updatedAt: Date;
    employee: EmployeeSnapshot;
}
export declare const Attendance: Model<IAttendance>;
export {};
//# sourceMappingURL=Attendance.d.ts.map