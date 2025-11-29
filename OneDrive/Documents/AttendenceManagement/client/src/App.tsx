import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import './App.css';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { EmployeeDashboardPage } from './pages/employee/EmployeeDashboardPage';
import { MarkAttendancePage } from './pages/employee/MarkAttendancePage';
import { AttendanceHistoryPage } from './pages/employee/AttendanceHistoryPage';
import { ProfilePage } from './pages/employee/ProfilePage';
import { ManagerDashboardPage } from './pages/manager/ManagerDashboardPage';
import { AttendancePage } from './pages/manager/AttendancePage';
import { CalendarPage } from './pages/manager/CalendarPage';
import { ReportsPage } from './pages/manager/ReportsPage';
import { useAuth } from './features/auth/hooks';

const LandingRedirect = () => {
  const { token, user } = useAuth();
  if (token && user) {
    const destination = user.role === 'manager' ? '/manager/dashboard' : '/employee/dashboard';
    return <Navigate to={destination} replace />;
  }
  return <Navigate to="/auth/login" replace />;
};

const EmployeeShell = () => (
  <ProtectedRoute roles={['employee']}>
    <AppLayout>
      <Outlet />
    </AppLayout>
  </ProtectedRoute>
);

const ManagerShell = () => (
  <ProtectedRoute roles={['manager']}>
    <AppLayout>
      <Outlet />
    </AppLayout>
  </ProtectedRoute>
);

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingRedirect />} />

      <Route path="/auth/login" element={<LoginPage />} />
      <Route path="/auth/register" element={<RegisterPage />} />

      <Route path="/employee" element={<EmployeeShell />}>
        <Route path="dashboard" element={<EmployeeDashboardPage />} />
        <Route path="mark" element={<MarkAttendancePage />} />
        <Route path="history" element={<AttendanceHistoryPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route path="/manager" element={<ManagerShell />}>
        <Route path="dashboard" element={<ManagerDashboardPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
