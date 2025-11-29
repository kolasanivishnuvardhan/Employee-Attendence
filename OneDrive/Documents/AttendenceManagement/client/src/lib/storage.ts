const AUTH_KEY = 'attendance/auth';

export const persistAuth = (value: string) => {
  localStorage.setItem(AUTH_KEY, value);
};

export const readAuth = (): string | null => {
  return localStorage.getItem(AUTH_KEY);
};

export const clearAuth = () => localStorage.removeItem(AUTH_KEY);
