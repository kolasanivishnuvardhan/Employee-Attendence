import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth/hooks';
import type { Role } from '../../types';

interface Props {
  children: ReactNode;
  roles?: Role[];
}

export const ProtectedRoute = ({ children, roles }: Props) => {
  const { token, user } = useAuth();
  const location = useLocation();

  if (!token || !user) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    const fallback = user.role === 'manager' ? '/manager/dashboard' : '/employee/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <>{children}</>;
};
