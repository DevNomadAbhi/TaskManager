import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { clearStorage, saveToken } from '../storage/mmkvStorage';

type AuthState = {
  isAuthenticated: boolean;
  email: string | null;
  token: string | null;
};

const initialState: AuthState = {
  isAuthenticated: false,
  email: null,
  token: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess: (state, action: PayloadAction<{ email: string }>) => {
      const token = `mock-token-${Date.now()}`;

      state.isAuthenticated = true;
      state.email = action.payload.email;
      state.token = token;
      saveToken(token);
    },
    logout: state => {
      state.isAuthenticated = false;
      state.email = null;
      state.token = null;
      clearStorage();
    },
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
