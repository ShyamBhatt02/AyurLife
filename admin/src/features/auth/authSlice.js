import { createSlice } from '@reduxjs/toolkit';

const storedUser = localStorage.getItem('ayurlife_admin_user');

const initialState = {
  user: storedUser ? JSON.parse(storedUser) : null,
  token: localStorage.getItem('ayurlife_admin_token') || null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      localStorage.setItem('ayurlife_admin_token', token);
      localStorage.setItem('ayurlife_admin_user', JSON.stringify(user));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem('ayurlife_admin_token');
      localStorage.removeItem('ayurlife_admin_user');
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;

export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => Boolean(state.auth.token);
export const selectRoles = (state) => state.auth.user?.roles || [];
export const selectIsSuperAdmin = (state) => state.auth.user?.roles?.includes('super-admin') || false;
