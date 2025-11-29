import { useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { logout, setCredentials } from './authSlice';
import type { UserProfile } from '../../types';

export const useAuth = () => {
  return useAppSelector((state) => state.auth);
};

export const useAuthActions = () => {
  const dispatch = useAppDispatch();
  return useMemo(() => ({
    login: (token: string, user: UserProfile) => dispatch(setCredentials({ token, user })),
    logout: () => dispatch(logout()),
  }), [dispatch]);
};
