import type { RequestHandler } from 'express';
export declare const requireAuth: RequestHandler;
export declare const requireRole: (role: "employee" | "manager") => RequestHandler;
export declare const attachCorsCredentials: RequestHandler;
//# sourceMappingURL=auth.d.ts.map