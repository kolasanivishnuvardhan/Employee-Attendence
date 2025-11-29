import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { ReportFilter } from '../../types';

export interface ManagerState {
  reportFilter: ReportFilter;
  selectedEmployeeId?: string;
  lastReportExport?: string;
}

const initialState: ManagerState = {
  reportFilter: {},
  selectedEmployeeId: undefined,
  lastReportExport: undefined,
};

const managerSlice = createSlice({
  name: 'manager',
  initialState,
  reducers: {
    setReportFilter: (state, action: PayloadAction<ReportFilter>) => {
      state.reportFilter = action.payload;
    },
    resetReportFilter: (state) => {
      state.reportFilter = {};
    },
    setSelectedEmployeeId: (state, action: PayloadAction<string | undefined>) => {
      state.selectedEmployeeId = action.payload?.trim() || undefined;
    },
    setLastReportExport: (state, action: PayloadAction<string | undefined>) => {
      state.lastReportExport = action.payload ?? undefined;
    },
  },
});

export const { setReportFilter, resetReportFilter, setSelectedEmployeeId, setLastReportExport } = managerSlice.actions;
export default managerSlice.reducer;
