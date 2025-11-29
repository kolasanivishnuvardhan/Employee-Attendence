import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface HistoryFilter {
  month: number;
  year: number;
}

export interface AttendanceState {
  historyFilter: HistoryFilter;
  lastSyncedAt?: string | null;
}

const now = new Date();

const initialState: AttendanceState = {
  historyFilter: {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  },
  lastSyncedAt: null,
};

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    setHistoryFilter: (state, action: PayloadAction<HistoryFilter>) => {
      state.historyFilter = action.payload;
    },
    setLastSyncedAt: (state, action: PayloadAction<string | null | undefined>) => {
      state.lastSyncedAt = action.payload ?? null;
    },
  },
});

export const { setHistoryFilter, setLastSyncedAt } = attendanceSlice.actions;
export default attendanceSlice.reducer;
