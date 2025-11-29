import api from '../lib/apiClient';
import type {
  AttendanceRecord,
  MonthlySummary,
  ManagerDashboardPayload,
  ManagerSummaryPayload,
  ManagerTodaySummary,
  ManagerAbsentEmployee,
  ReportFilter,
  UserProfile,
  EmployeeDashboardPayload,
} from '../types';

export const authApi = {
  login: (email: string, password: string) => api.post<{ token: string; user: UserProfile }>('/api/auth/login', { email, password }),
  register: (payload: {
    name: string;
    email: string;
    password: string;
    employeeId: string;
    department?: string;
  }) => api.post<{ token: string; user: UserProfile }>('/api/auth/register', payload),
  profile: () => api.get<UserProfile>('/api/auth/me'),
};

export const employeeAttendanceApi = {
  checkIn: () => api.post<AttendanceRecord>('/api/attendance/checkin'),
  checkOut: () => api.post<AttendanceRecord>('/api/attendance/checkout'),
  today: () => api.get<AttendanceRecord | { status: 'not-marked' }>('/api/attendance/today'),
  history: (params?: { month?: number; year?: number }) => api.get<AttendanceRecord[]>('/api/attendance/my-history', { params }),
  summary: (params?: { month?: number; year?: number }) => api.get<MonthlySummary>('/api/attendance/my-summary', { params }),
};

export const managerAttendanceApi = {
  all: (params?: ReportFilter) => api.get<AttendanceRecord[]>('/api/attendance/all', { params }),
  employee: (id: string, params?: { month?: number; year?: number }) =>
    api.get<AttendanceRecord[]>(`/api/attendance/employee/${id}`, { params }),
  summary: () => api.get<ManagerSummaryPayload>('/api/attendance/summary'),
  exportCsv: (params?: ReportFilter) => api.get('/api/attendance/export', { params, responseType: 'blob' }),
  todayStatus: () => api.get<ManagerTodaySummary>('/api/attendance/today-status'),
  absentToday: () => api.get<ManagerAbsentEmployee[]>('/api/attendance/today-absent'),
};

export const dashboardApi = {
  employee: () => api.get<EmployeeDashboardPayload>('/api/dashboard/employee'),
  manager: () => api.get<ManagerDashboardPayload>('/api/dashboard/manager'),
};
