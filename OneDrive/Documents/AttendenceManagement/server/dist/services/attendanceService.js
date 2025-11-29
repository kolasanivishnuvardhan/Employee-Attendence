"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getManagerDashboardStats = exports.getTodayAbsentEmployees = exports.getTodayTeamStatus = exports.getManagerSummary = exports.exportAttendanceCsv = exports.getManagerAttendance = exports.getEmployeeDashboardStats = exports.getMonthlySummary = exports.getHistory = exports.getTodayStatus = exports.checkOut = exports.checkIn = exports.deriveStatus = exports.calculateTotalHours = void 0;
const dayjs_1 = __importDefault(require("dayjs"));
const mongoose_1 = require("mongoose");
const Attendance_1 = require("../models/Attendance");
const User_1 = require("../models/User");
const appError_1 = require("../utils/appError");
const env_1 = require("../config/env");
const csv_1 = require("../utils/csv");
const formatDateKey = (date = new Date()) => (0, dayjs_1.default)(date).format('YYYY-MM-DD');
const computeLateThreshold = (date) => {
    const [hours = 9, minutes = 30] = env_1.config.lateThreshold.split(':').map(Number);
    return (0, dayjs_1.default)(date)
        .hour(Number.isFinite(hours) ? hours : 9)
        .minute(Number.isFinite(minutes) ? minutes : 30)
        .second(0)
        .millisecond(0);
};
const getRangeForMonth = (month, year) => {
    const now = (0, dayjs_1.default)();
    const ref = now.year(year ?? now.year()).month((month ?? now.month() + 1) - 1);
    return {
        start: ref.startOf('month').format('YYYY-MM-DD'),
        end: ref.endOf('month').format('YYYY-MM-DD'),
    };
};
const countWeekdays = (start, end) => {
    let cursor = (0, dayjs_1.default)(start);
    const stop = (0, dayjs_1.default)(end);
    let count = 0;
    while (cursor.isBefore(stop) || cursor.isSame(stop, 'day')) {
        const day = cursor.day();
        if (day !== 0 && day !== 6) {
            count += 1;
        }
        cursor = cursor.add(1, 'day');
    }
    return count;
};
const calculateTotalHours = (checkIn, checkOut) => {
    const diff = (0, dayjs_1.default)(checkOut).diff((0, dayjs_1.default)(checkIn), 'minute');
    return Math.max(diff, 0) / 60;
};
exports.calculateTotalHours = calculateTotalHours;
const deriveStatus = (checkIn, checkOut) => {
    const threshold = computeLateThreshold(checkIn);
    if (checkOut) {
        const totalHours = (0, exports.calculateTotalHours)(checkIn, checkOut);
        if (totalHours < 4) {
            return 'half-day';
        }
    }
    if ((0, dayjs_1.default)(checkIn).isAfter(threshold)) {
        return 'late';
    }
    return 'present';
};
exports.deriveStatus = deriveStatus;
const checkIn = async (user) => {
    const today = formatDateKey();
    const existing = await Attendance_1.Attendance.findOne({ userId: user._id, date: today });
    if (existing) {
        throw new appError_1.AppError('Attendance already started for today', 400);
    }
    const now = new Date();
    return Attendance_1.Attendance.create({
        userId: user._id,
        date: today,
        checkInTime: now,
        status: (0, exports.deriveStatus)(now),
        employee: {
            employeeId: user.employeeId,
            name: user.name,
            department: user.department,
        },
    });
};
exports.checkIn = checkIn;
const checkOut = async (userId) => {
    const today = formatDateKey();
    const attendance = await Attendance_1.Attendance.findOne({ userId, date: today });
    if (!attendance || !attendance.checkInTime) {
        throw new appError_1.AppError('No check-in record found for today', 400);
    }
    if (attendance.checkOutTime) {
        throw new appError_1.AppError('Already checked out for today', 400);
    }
    const now = new Date();
    attendance.checkOutTime = now;
    attendance.totalHours = Number((0, exports.calculateTotalHours)(attendance.checkInTime, now).toFixed(2));
    attendance.status = (0, exports.deriveStatus)(attendance.checkInTime, now);
    await attendance.save();
    return attendance;
};
exports.checkOut = checkOut;
const getTodayStatus = (userId) => {
    const today = formatDateKey();
    return Attendance_1.Attendance.findOne({ userId, date: today });
};
exports.getTodayStatus = getTodayStatus;
const getHistory = (userId, month, year) => {
    const filter = { userId };
    if (month && year) {
        const { start, end } = getRangeForMonth(month, year);
        filter.date = { $gte: start, $lte: end };
    }
    return Attendance_1.Attendance.find(filter).sort({ date: -1 });
};
exports.getHistory = getHistory;
const getMonthlySummary = async (userId, month, year) => {
    const { start, end } = getRangeForMonth(month, year);
    const objectId = new mongoose_1.Types.ObjectId(userId);
    const summary = await Attendance_1.Attendance.aggregate([
        { $match: { userId: objectId, date: { $gte: start, $lte: end } } },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 },
                totalHours: { $sum: { $ifNull: ['$totalHours', 0] } },
            },
        },
    ]);
    const workingDays = countWeekdays(start, end);
    const totals = {
        present: 0,
        late: 0,
        absent: 0,
        'half-day': 0,
        totalHours: 0,
    };
    summary.forEach((row) => {
        totals[row._id] = row.count;
        totals.totalHours += row.totalHours;
    });
    const recordedDays = summary.reduce((acc, row) => acc + row.count, 0);
    totals.absent = Math.max(workingDays - recordedDays, totals.absent);
    return {
        present: totals.present,
        late: totals.late,
        absent: totals.absent,
        halfDay: totals['half-day'],
        totalHours: Number(totals.totalHours.toFixed(2)),
        range: { start, end },
    };
};
exports.getMonthlySummary = getMonthlySummary;
const getEmployeeDashboardStats = async (userId) => {
    const [todayStatus, recent, summary] = await Promise.all([
        (0, exports.getTodayStatus)(userId),
        Attendance_1.Attendance.find({ userId }).sort({ date: -1 }).limit(7),
        (0, exports.getMonthlySummary)(userId),
    ]);
    const totalHours = recent.reduce((acc, row) => acc + (row.totalHours ?? 0), 0);
    return {
        todayStatus,
        recent,
        summary,
        totalHours: Number(totalHours.toFixed(2)),
    };
};
exports.getEmployeeDashboardStats = getEmployeeDashboardStats;
const buildManagerFilter = (filter) => {
    const query = {};
    if (filter.employeeId) {
        query['employee.employeeId'] = filter.employeeId;
    }
    if (filter.status) {
        query.status = filter.status;
    }
    if (filter.department) {
        query['employee.department'] = filter.department;
    }
    if (filter.startDate || filter.endDate) {
        query.date = {
            ...(filter.startDate ? { $gte: filter.startDate } : {}),
            ...(filter.endDate ? { $lte: filter.endDate } : {}),
        };
    }
    return query;
};
const getManagerAttendance = (filter) => {
    const query = buildManagerFilter(filter);
    return Attendance_1.Attendance.find(query).sort({ date: -1 });
};
exports.getManagerAttendance = getManagerAttendance;
const exportAttendanceCsv = async (filter) => {
    const rows = await (0, exports.getManagerAttendance)(filter);
    return (0, csv_1.attendanceToCsv)(rows);
};
exports.exportAttendanceCsv = exportAttendanceCsv;
const getManagerSummary = async () => {
    const totalEmployees = await User_1.User.countDocuments({ role: 'employee' });
    const { start, end } = getRangeForMonth();
    const summaryRows = await Attendance_1.Attendance.aggregate([
        { $match: { date: { $gte: start, $lte: end } } },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 },
                totalHours: { $sum: { $ifNull: ['$totalHours', 0] } },
            },
        },
    ]);
    const monthSummary = { present: 0, late: 0, absent: 0, halfDay: 0, totalHours: 0 };
    summaryRows.forEach((row) => {
        if (row._id === 'half-day') {
            monthSummary.halfDay = row.count;
        }
        else if (row._id === 'late') {
            monthSummary.late = row.count;
        }
        else if (row._id === 'present') {
            monthSummary.present = row.count;
        }
        else if (row._id === 'absent') {
            monthSummary.absent = row.count;
        }
        monthSummary.totalHours += row.totalHours;
    });
    const todaySummary = await (0, exports.getTodayTeamStatus)();
    return {
        totalEmployees,
        todaySummary,
        monthSummary,
    };
};
exports.getManagerSummary = getManagerSummary;
const getTodayTeamStatus = async () => {
    const today = formatDateKey();
    const todayRows = await Attendance_1.Attendance.aggregate([
        { $match: { date: today } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const summary = { present: 0, late: 0, absent: 0, halfDay: 0 };
    todayRows.forEach((row) => {
        if (row._id === 'half-day') {
            summary.halfDay = row.count;
        }
        else if (row._id === 'late') {
            summary.late = row.count;
        }
        else if (row._id === 'present') {
            summary.present = row.count;
        }
        else if (row._id === 'absent') {
            summary.absent = row.count;
        }
    });
    return summary;
};
exports.getTodayTeamStatus = getTodayTeamStatus;
const getTodayAbsentEmployees = async () => {
    const today = formatDateKey();
    const [employees, todaysRecords] = await Promise.all([
        User_1.User.find({ role: 'employee' })
            .select(['_id', 'name', 'employeeId', 'department'])
            .lean(),
        Attendance_1.Attendance.find({ date: today })
            .select(['userId', 'status', 'employee'])
            .lean(),
    ]);
    const attendanceMap = new Map();
    todaysRecords.forEach((record) => {
        attendanceMap.set(record.userId.toString(), { status: record.status, employee: record.employee });
    });
    return employees
        .filter((employee) => {
        const todayAttendance = attendanceMap.get(employee._id.toString());
        if (!todayAttendance)
            return true;
        return todayAttendance.status === 'absent';
    })
        .map((employee) => {
        const todayAttendance = attendanceMap.get(employee._id.toString());
        return {
            employeeId: employee.employeeId,
            name: employee.name,
            department: employee.department,
            status: todayAttendance?.status ?? 'absent',
        };
    });
};
exports.getTodayAbsentEmployees = getTodayAbsentEmployees;
const getManagerDashboardStats = async () => {
    const today = formatDateKey();
    const windowStart = (0, dayjs_1.default)().subtract(6, 'day').format('YYYY-MM-DD');
    const [todayRows, weeklyTrendRaw, departmentSplit, totalEmployees] = await Promise.all([
        Attendance_1.Attendance.aggregate([{ $match: { date: today } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
        Attendance_1.Attendance.aggregate([
            {
                $match: {
                    date: {
                        $gte: windowStart,
                        $lte: today,
                    },
                },
            },
            {
                $group: {
                    _id: '$date',
                    present: {
                        $sum: {
                            $cond: [{ $in: ['$status', ['present', 'late', 'half-day']] }, 1, 0],
                        },
                    },
                },
            },
            { $sort: { _id: 1 } },
        ]),
        Attendance_1.Attendance.aggregate([
            {
                $match: {
                    date: {
                        $gte: windowStart,
                        $lte: today,
                    },
                    status: { $in: ['present', 'late', 'half-day'] },
                },
            },
            {
                $group: {
                    _id: { $ifNull: ['$employee.department', 'Unassigned'] },
                    count: { $sum: 1 },
                },
            },
            { $sort: { count: -1 } },
        ]),
        User_1.User.countDocuments({ role: 'employee' }),
    ]);
    const todaySummary = todayRows.reduce((acc, row) => ({ ...acc, [row._id === 'half-day' ? 'halfDay' : row._id]: row.count }), { present: 0, late: 0, absent: 0, halfDay: 0 });
    const daysRange = Array.from({ length: 7 }, (_value, index) => (0, dayjs_1.default)(windowStart).add(index, 'day').format('YYYY-MM-DD'));
    const weeklyTrendMap = new Map(weeklyTrendRaw.map((row) => [row._id, row.present]));
    const weeklyTrend = daysRange.map((date) => ({ _id: date, present: weeklyTrendMap.get(date) ?? 0 }));
    return {
        todaySummary,
        weeklyTrend,
        departmentSplit,
        totalEmployees,
    };
};
exports.getManagerDashboardStats = getManagerDashboardStats;
//# sourceMappingURL=attendanceService.js.map