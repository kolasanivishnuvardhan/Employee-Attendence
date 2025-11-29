import type { Document, Model, Types } from 'mongoose';
import { Schema, model } from 'mongoose';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'half-day';

interface EmployeeSnapshot {
  employeeId: string;
  name: string;
  department?: string | undefined;
}

export interface IAttendance extends Document {
  userId: Types.ObjectId;
  date: string; // ISO date string yyyy-mm-dd
  checkInTime?: Date;
  checkOutTime?: Date;
  status: AttendanceStatus;
  totalHours?: number;
  createdAt: Date;
  updatedAt: Date;
  employee: EmployeeSnapshot;
}

const employeeSnapshotSchema = new Schema<EmployeeSnapshot>(
  {
    employeeId: { type: String, required: true },
    name: { type: String, required: true },
    department: { type: String },
  },
  { _id: false }
);

const attendanceSchema = new Schema<IAttendance>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    checkInTime: { type: Date },
    checkOutTime: { type: Date },
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'half-day'],
      default: 'present',
    },
    totalHours: { type: Number },
    employee: { type: employeeSnapshotSchema, required: true },
  },
  { timestamps: true }
);

attendanceSchema.index({ userId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ date: 1 });
attendanceSchema.index({ 'employee.department': 1 });

export const Attendance: Model<IAttendance> = model<IAttendance>('Attendance', attendanceSchema);
