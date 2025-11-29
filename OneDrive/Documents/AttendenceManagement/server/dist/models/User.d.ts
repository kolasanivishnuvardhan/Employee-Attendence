import type { Document, Model } from 'mongoose';
type UserRole = 'employee' | 'manager';
export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    employeeId: string;
    department?: string | undefined;
    createdAt: Date;
    updatedAt: Date;
}
export declare const User: Model<IUser>;
export {};
//# sourceMappingURL=User.d.ts.map