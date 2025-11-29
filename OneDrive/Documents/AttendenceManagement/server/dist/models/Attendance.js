"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Attendance = void 0;
const mongoose_1 = require("mongoose");
const employeeSnapshotSchema = new mongoose_1.Schema({
    employeeId: { type: String, required: true },
    name: { type: String, required: true },
    department: { type: String },
}, { _id: false });
const attendanceSchema = new mongoose_1.Schema({
    userId: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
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
}, { timestamps: true });
attendanceSchema.index({ userId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ date: 1 });
attendanceSchema.index({ 'employee.department': 1 });
exports.Attendance = (0, mongoose_1.model)('Attendance', attendanceSchema);
//# sourceMappingURL=Attendance.js.map