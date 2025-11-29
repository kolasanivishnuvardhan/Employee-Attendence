import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { UserProfile } from '../../types';
import { clearAuth, readAuth, persistAuth } from '../../lib/storage';

interface AuthPayload {
  token: string;
  user: UserProfile;
}

export interface AuthState {
  token: string | null;
  user: UserProfile | null;
}

const stored = readAuth();
const initialState: AuthState = stored ? (JSON.parse(stored) as AuthPayload) : { token: null, user: null };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<AuthPayload>) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      persistAuth(JSON.stringify(action.payload));
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      clearAuth();
    },
    updateProfile: (state, action: PayloadAction<Partial<UserProfile>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        if (state.token) {
          persistAuth(JSON.stringify({ token: state.token, user: state.user }));
        }
      }
    },
  },
});

export const { setCredentials, logout, updateProfile } = authSlice.actions;
export default authSlice.reducer;
