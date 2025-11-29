import dayjs from 'dayjs';
import { Types } from 'mongoose';
import { Attendance, type IAttendance } from '../models/Attendance';
import { User, type IUser } from '../models/User';
import { AppError } from '../utils/appError';
import { config } from '../config/env';
import { attendanceToCsv } from '../utils/csv';

const formatDateKey = (date = new Date()): string => dayjs(date).format('YYYY-MM-DD');

const computeLateThreshold = (date: Date): dayjs.Dayjs => {
  const [hours = 9, minutes = 30] = config.lateThreshold.split(':').map(Number);
  return dayjs(date)
    .hour(Number.isFinite(hours) ? hours : 9)
    .minute(Number.isFinite(minutes) ? minutes : 30)
    .second(0)
    .millisecond(0);
};

const getRangeForMonth = (month?: number, year?: number) => {
  const now = dayjs();
  const ref = now.year(year ?? now.year()).month((month ?? now.month() + 1) - 1);
  return {
    start: ref.startOf('month').format('YYYY-MM-DD'),
    end: ref.endOf('month').format('YYYY-MM-DD'),
  };
};

const countWeekdays = (start: string, end: string): number => {
  let cursor = dayjs(start);
  const stop = dayjs(end);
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

export const calculateTotalHours = (checkIn: Date, checkOut: Date): number => {
  const diff = dayjs(checkOut).diff(dayjs(checkIn), 'minute');
  return Math.max(diff, 0) / 60;
};

export const deriveStatus = (checkIn: Date, checkOut?: Date): IAttendance['status'] => {
  const threshold = computeLateThreshold(checkIn);
  if (checkOut) {
    const totalHours = calculateTotalHours(checkIn, checkOut);
    if (totalHours < 4) {
      return 'half-day';
    }
  }
  if (dayjs(checkIn).isAfter(threshold)) {
    return 'late';
  }
  return 'present';
};

export const checkIn = async (user: IUser): Promise<IAttendance> => {
  const today = formatDateKey();
  const existing = await Attendance.findOne({ userId: user._id, date: today });
  if (existing) {
    throw new AppError('Attendance already started for today', 400);
  }
  const now = new Date();
  return Attendance.create({
    userId: user._id,
    date: today,
    checkInTime: now,
    status: deriveStatus(now),
    employee: {
      employeeId: user.employeeId,
      name: user.name,
      department: user.department,
    },
  });
};

export const checkOut = async (userId: string): Promise<IAttendance> => {
  const today = formatDateKey();
  const attendance = await Attendance.findOne({ userId, date: today });
  if (!attendance || !attendance.checkInTime) {
    throw new AppError('No check-in record found for today', 400);
  }
  if (attendance.checkOutTime) {
    throw new AppError('Already checked out for today', 400);
  }
  const now = new Date();
  attendance.checkOutTime = now;
  attendance.totalHours = Number(calculateTotalHours(attendance.checkInTime, now).toFixed(2));
  attendance.status = deriveStatus(attendance.checkInTime, now);
  await attendance.save();
  return attendance;
};

export const getTodayStatus = (userId: string) => {
  const today = formatDateKey();
  return Attendance.findOne({ userId, date: today });
};

export const getHistory = (userId: string, month?: number, year?: number) => {
  const filter: Record<string, unknown> = { userId };
  if (month && year) {
    const { start, end } = getRangeForMonth(month, year);
    filter.date = { $gte: start, $lte: end };
  }
  return Attendance.find(filter).sort({ date: -1 });
};

export const getMonthlySummary = async (userId: string, month?: number, year?: number) => {
  const { start, end } = getRangeForMonth(month, year);
  const objectId = new Types.ObjectId(userId);
  const summary = await Attendance.aggregate<{
    _id: IAttendance['status'];
    count: number;
    totalHours: number;
  }>([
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
  const totals: Record<IAttendance['status'], number> & { totalHours: number } = {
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

export const getEmployeeDashboardStats = async (userId: string) => {
  const [todayStatus, recent, summary] = await Promise.all([
    getTodayStatus(userId),
    Attendance.find({ userId }).sort({ date: -1 }).limit(7),
    getMonthlySummary(userId),
  ]);

  const totalHours = recent.reduce((acc, row) => acc + (row.totalHours ?? 0), 0);

  return {
    todayStatus,
    recent,
    summary,
    totalHours: Number(totalHours.toFixed(2)),
  };
};

export interface ManagerFilter {
  employeeId?: string | undefined;
  status?: IAttendance['status'] | undefined;
  startDate?: string | undefined;
  endDate?: string | undefined;
  department?: string | undefined;
}

const buildManagerFilter = (filter: ManagerFilter) => {
  const query: Record<string, unknown> = {};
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

export const getManagerAttendance = (filter: ManagerFilter) => {
  const query = buildManagerFilter(filter);
  return Attendance.find(query).sort({ date: -1 });
};

export const exportAttendanceCsv = async (filter: ManagerFilter) => {
  const rows = await getManagerAttendance(filter);
  return attendanceToCsv(rows);
};

export const getManagerSummary = async () => {
  const totalEmployees = await User.countDocuments({ role: 'employee' });
  const { start, end } = getRangeForMonth();
  const summaryRows = await Attendance.aggregate<{
    _id: IAttendance['status'];
    count: number;
    totalHours: number;
  }>([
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
    } else if (row._id === 'late') {
      monthSummary.late = row.count;
    } else if (row._id === 'present') {
      monthSummary.present = row.count;
    } else if (row._id === 'absent') {
      monthSummary.absent = row.count;
    }
    monthSummary.totalHours += row.totalHours;
  });

  const todaySummary = await getTodayTeamStatus();

  return {
    totalEmployees,
    todaySummary,
    monthSummary,
  };
};

export const getTodayTeamStatus = async () => {
  const today = formatDateKey();
  const todayRows = await Attendance.aggregate<{
    _id: IAttendance['status'];
    count: number;
  }>([
    { $match: { date: today } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const summary = { present: 0, late: 0, absent: 0, halfDay: 0 };
  todayRows.forEach((row) => {
    if (row._id === 'half-day') {
      summary.halfDay = row.count;
    } else if (row._id === 'late') {
      summary.late = row.count;
    } else if (row._id === 'present') {
      summary.present = row.count;
    } else if (row._id === 'absent') {
      summary.absent = row.count;
    }
  });

  return summary;
};

export const getTodayAbsentEmployees = async () => {
  const today = formatDateKey();
  const [employees, todaysRecords] = await Promise.all([
    User.find({ role: 'employee' })
      .select(['_id', 'name', 'employeeId', 'department'])
      .lean(),
    Attendance.find({ date: today })
      .select(['userId', 'status', 'employee'])
      .lean(),
  ]);

  const attendanceMap = new Map<string, { status: IAttendance['status']; employee?: IAttendance['employee'] }>();
  todaysRecords.forEach((record) => {
    attendanceMap.set(record.userId.toString(), { status: record.status, employee: record.employee });
  });

  return employees
    .filter((employee) => {
      const todayAttendance = attendanceMap.get(employee._id.toString());
      if (!todayAttendance) return true;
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

export const getManagerDashboardStats = async () => {
  const today = formatDateKey();
  const windowStart = dayjs().subtract(6, 'day').format('YYYY-MM-DD');
  const [todayRows, weeklyTrendRaw, departmentSplit, totalEmployees] = await Promise.all([
    Attendance.aggregate<{
      _id: IAttendance['status'];
      count: number;
    }>([{ $match: { date: today } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Attendance.aggregate<{
      _id: string;
      present: number;
    }>([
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
    Attendance.aggregate<{
      _id: string;
      count: number;
    }>([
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
    User.countDocuments({ role: 'employee' }),
  ]);

  const todaySummary = todayRows.reduce(
    (acc, row) => ({ ...acc, [row._id === 'half-day' ? 'halfDay' : row._id]: row.count }),
    { present: 0, late: 0, absent: 0, halfDay: 0 }
  );

  const daysRange = Array.from({ length: 7 }, (_value, index) => dayjs(windowStart).add(index, 'day').format('YYYY-MM-DD'));
  const weeklyTrendMap = new Map(weeklyTrendRaw.map((row) => [row._id, row.present]));
  const weeklyTrend = daysRange.map((date) => ({ _id: date, present: weeklyTrendMap.get(date) ?? 0 }));

  return {
    todaySummary,
    weeklyTrend,
    departmentSplit,
    totalEmployees,
  };
};
