export type Role = 'employee' | 'manager';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string;
  employeeId: string;
  createdAt?: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'half-day' | 'not-marked';

export interface EmployeeSnapshot {
  employeeId: string;
  name: string;
  department?: string;
}

export interface AttendanceRecord {
  _id?: string;
  date: string;
  status: AttendanceStatus;
  checkInTime?: string;
  checkOutTime?: string;
  totalHours?: number;
  classroom?: string;
  employee?: EmployeeSnapshot;
}

export interface MonthlySummary {
  present: number;
  late: number;
  absent: number;
  halfDay: number;
  totalHours: number;
  range: { start: string; end: string };
}

export interface DashboardCardMetric {
  label: string;
  value: string | number;
  delta?: string;
  tone?: 'positive' | 'negative' | 'neutral';
}

export interface ManagerTodaySummary {
  present: number;
  late: number;
  halfDay: number;
  absent: number;
}

export interface ManagerAbsentEmployee {
  employeeId: string;
  name: string;
  department?: string;
  status: AttendanceStatus;
}

export interface ManagerDashboardPayload {
  todaySummary: ManagerTodaySummary;
  weeklyTrend: { _id: string; present: number }[];
  departmentSplit: { _id: string; count: number }[];
  totalEmployees: number;
}

export interface EmployeeDashboardPayload {
  todayStatus: AttendanceRecord | null;
  recent: AttendanceRecord[];
  summary: MonthlySummary;
  totalHours: number;
}

export interface ManagerSummaryPayload {
  totalEmployees: number;
  todaySummary: ManagerTodaySummary;
  monthSummary: {
    present: number;
    late: number;
    absent: number;
    halfDay: number;
    totalHours: number;
  };
}

export interface ReportFilter {
  employeeId?: string;
  status?: AttendanceStatus;
  startDate?: string;
  endDate?: string;
  department?: string;
}
