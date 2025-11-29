"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const dayjs_1 = __importDefault(require("dayjs"));
const attendanceService_1 = require("../attendanceService");
(0, vitest_1.describe)('attendanceService helpers', () => {
    (0, vitest_1.it)('calculates total hours between timestamps', () => {
        const start = new Date('2024-01-01T09:00:00Z');
        const end = new Date('2024-01-01T17:30:00Z');
        const hours = (0, attendanceService_1.calculateTotalHours)(start, end);
        (0, vitest_1.expect)(hours).toBeCloseTo(8.5);
    });
    (0, vitest_1.it)('returns zero when checkout precedes checkin', () => {
        const start = new Date('2024-01-01T10:00:00Z');
        const end = new Date('2024-01-01T09:00:00Z');
        const hours = (0, attendanceService_1.calculateTotalHours)(start, end);
        (0, vitest_1.expect)(hours).toBe(0);
    });
    (0, vitest_1.it)('marks late check-ins after threshold', () => {
        const checkIn = (0, dayjs_1.default)().hour(10).minute(0).second(0).millisecond(0).toDate();
        const status = (0, attendanceService_1.deriveStatus)(checkIn);
        (0, vitest_1.expect)(status).toBe('late');
    });
    (0, vitest_1.it)('marks half-day when duration < 4h', () => {
        const checkIn = new Date('2024-01-01T09:00:00');
        const checkOut = new Date('2024-01-01T11:30:00');
        const status = (0, attendanceService_1.deriveStatus)(checkIn, checkOut);
        (0, vitest_1.expect)(status).toBe('half-day');
    });
});
//# sourceMappingURL=attendanceService.test.js.map