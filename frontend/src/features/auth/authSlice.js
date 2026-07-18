import { createSlice } from '@reduxjs/toolkit';

const storedUser = localStorage.getItem('ayurlife_user');

const initialState = {
  user: storedUser ? JSON.parse(storedUser) : null,
  token: localStorage.getItem('ayurlife_token') || null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      localStorage.setItem('ayurlife_token', token);
      localStorage.setItem('ayurlife_user', JSON.stringify(user));
    },
    updateUser: (state, action) => {
      state.user = action.payload;
      localStorage.setItem('ayurlife_user', JSON.stringify(action.payload));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem('ayurlife_token');
      localStorage.removeItem('ayurlife_user');
    },
  },
});

export const { setCredentials, updateUser, logout } = authSlice.actions;
export default authSlice.reducer;

export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => Boolean(state.auth.token);
export const selectIsAdmin = (state) =>
  state.auth.user?.roles?.some((r) => ['super-admin', 'admin', 'manager'].includes(r)) || false;
