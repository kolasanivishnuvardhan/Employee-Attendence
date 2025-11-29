import 'express';

declare global {
  namespace Express {
    interface UserClaims {
      id: string;
      role: 'employee' | 'manager';
      employeeId: string;
      department?: string | undefined;
    }

    interface Request {
      user?: UserClaims;
    }
  }
}

export {};
