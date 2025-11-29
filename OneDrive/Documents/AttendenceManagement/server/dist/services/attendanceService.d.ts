import { Types } from 'mongoose';
import { type IAttendance } from '../models/Attendance';
import { type IUser } from '../models/User';
export declare const calculateTotalHours: (checkIn: Date, checkOut: Date) => number;
export declare const deriveStatus: (checkIn: Date, checkOut?: Date) => IAttendance["status"];
export declare const checkIn: (user: IUser) => Promise<IAttendance>;
export declare const checkOut: (userId: string) => Promise<IAttendance>;
export declare const getTodayStatus: (userId: string) => import("mongoose").Query<(import("mongoose").Document<unknown, {}, IAttendance, {}, import("mongoose").DefaultSchemaOptions> & IAttendance & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}) | null, import("mongoose").Document<unknown, {}, IAttendance, {}, import("mongoose").DefaultSchemaOptions> & IAttendance & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, {}, IAttendance, "findOne", {}>;
export declare const getHistory: (userId: string, month?: number, year?: number) => import("mongoose").Query<(import("mongoose").Document<unknown, {}, IAttendance, {}, import("mongoose").DefaultSchemaOptions> & IAttendance & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
})[], import("mongoose").Document<unknown, {}, IAttendance, {}, import("mongoose").DefaultSchemaOptions> & IAttendance & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, {}, IAttendance, "find", {}>;
export declare const getMonthlySummary: (userId: string, month?: number, year?: number) => Promise<{
    present: number;
    late: number;
    absent: number;
    halfDay: number;
    totalHours: number;
    range: {
        start: string;
        end: string;
    };
}>;
export declare const getEmployeeDashboardStats: (userId: string) => Promise<{
    todayStatus: (import("mongoose").Document<unknown, {}, IAttendance, {}, import("mongoose").DefaultSchemaOptions> & IAttendance & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }) | null;
    recent: (import("mongoose").Document<unknown, {}, IAttendance, {}, import("mongoose").DefaultSchemaOptions> & IAttendance & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    })[];
    summary: {
        present: number;
        late: number;
        absent: number;
        halfDay: number;
        totalHours: number;
        range: {
            start: string;
            end: string;
        };
    };
    totalHours: number;
}>;
export interface ManagerFilter {
    employeeId?: string | undefined;
    status?: IAttendance['status'] | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
    department?: string | undefined;
}
export declare const getManagerAttendance: (filter: ManagerFilter) => import("mongoose").Query<(import("mongoose").Document<unknown, {}, IAttendance, {}, import("mongoose").DefaultSchemaOptions> & IAttendance & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
})[], import("mongoose").Document<unknown, {}, IAttendance, {}, import("mongoose").DefaultSchemaOptions> & IAttendance & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, {}, IAttendance, "find", {}>;
export declare const exportAttendanceCsv: (filter: ManagerFilter) => Promise<string>;
export declare const getManagerSummary: () => Promise<{
    totalEmployees: number;
    todaySummary: {
        present: number;
        late: number;
        absent: number;
        halfDay: number;
    };
    monthSummary: {
        present: number;
        late: number;
        absent: number;
        halfDay: number;
        totalHours: number;
    };
}>;
export declare const getTodayTeamStatus: () => Promise<{
    present: number;
    late: number;
    absent: number;
    halfDay: number;
}>;
export declare const getTodayAbsentEmployees: () => Promise<{
    employeeId: string;
    name: string;
    department: string | undefined;
    status: import("../models/Attendance").AttendanceStatus;
}[]>;
export declare const getManagerDashboardStats: () => Promise<{
    todaySummary: {
        present: number;
        late: number;
        absent: number;
        halfDay: number;
    };
    weeklyTrend: {
        _id: string;
        present: number;
    }[];
    departmentSplit: {
        _id: string;
        count: number;
    }[];
    totalEmployees: number;
}>;
//# sourceMappingURL=attendanceService.d.ts.map