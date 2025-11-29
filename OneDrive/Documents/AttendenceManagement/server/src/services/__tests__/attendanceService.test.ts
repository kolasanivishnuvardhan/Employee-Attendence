import { describe, expect, it } from 'vitest';
import dayjs from 'dayjs';
import { calculateTotalHours, deriveStatus } from '../attendanceService';

describe('attendanceService helpers', () => {
  it('calculates total hours between timestamps', () => {
    const start = new Date('2024-01-01T09:00:00Z');
    const end = new Date('2024-01-01T17:30:00Z');
    const hours = calculateTotalHours(start, end);
    expect(hours).toBeCloseTo(8.5);
  });

  it('returns zero when checkout precedes checkin', () => {
    const start = new Date('2024-01-01T10:00:00Z');
    const end = new Date('2024-01-01T09:00:00Z');
    const hours = calculateTotalHours(start, end);
    expect(hours).toBe(0);
  });

  it('marks late check-ins after threshold', () => {
    const checkIn = dayjs().hour(10).minute(0).second(0).millisecond(0).toDate();
    const status = deriveStatus(checkIn);
    expect(status).toBe('late');
  });

  it('marks half-day when duration < 4h', () => {
    const checkIn = new Date('2024-01-01T09:00:00');
    const checkOut = new Date('2024-01-01T11:30:00');
    const status = deriveStatus(checkIn, checkOut);
    expect(status).toBe('half-day');
  });
});
