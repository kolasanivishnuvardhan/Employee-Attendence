"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attendanceToCsv = void 0;
const sync_1 = require("csv-stringify/sync");
const attendanceToCsv = (rows) => {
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
    return (0, sync_1.stringify)(records, { header: true });
};
exports.attendanceToCsv = attendanceToCsv;
//# sourceMappingURL=csv.js.map