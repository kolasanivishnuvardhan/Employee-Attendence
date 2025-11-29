import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export type AttendanceActionType = 'checkin' | 'checkout';

export interface PendingAttendanceAction {
  id: string;
  type: AttendanceActionType;
  payload: Record<string, unknown>;
  timestamp: number;
}

interface OfflineQueueState {
  actions: PendingAttendanceAction[];
  enqueue: (action: PendingAttendanceAction) => void;
  dequeue: (id: string) => void;
  clear: () => void;
}

const STORAGE_KEY = 'attendance/offline-queue';

const loadInitial = (): PendingAttendanceAction[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? (JSON.parse(stored) as PendingAttendanceAction[]) : [];
};

const persist = (actions: PendingAttendanceAction[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(actions));
};

export const useOfflineQueue = create<OfflineQueueState>()(
  devtools((set) => ({
    actions: loadInitial(),
    enqueue: (action) =>
      set((state) => {
        const next = [...state.actions, action];
        persist(next);
        return { actions: next };
      }),
    dequeue: (id) =>
      set((state) => {
        const next = state.actions.filter((action) => action.id !== id);
        persist(next);
        return { actions: next };
      }),
    clear: () => {
      persist([]);
      set({ actions: [] });
    },
  }))
);
