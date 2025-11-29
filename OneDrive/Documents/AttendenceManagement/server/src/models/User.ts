import type { Document, Model } from 'mongoose';
import { Schema, model } from 'mongoose';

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

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['employee', 'manager'], default: 'employee' },
    employeeId: { type: String, required: true, unique: true },
    department: { type: String },
  },
  { timestamps: true }
);

userSchema.index({ department: 1 });

export const User: Model<IUser> = model<IUser>('User', userSchema);
