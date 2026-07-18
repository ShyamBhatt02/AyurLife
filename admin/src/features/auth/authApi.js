import { apiSlice } from '../../app/apiSlice';

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (body) => ({ url: '/auth/login', method: 'post', data: body }),
    }),
    logout: builder.mutation({
      query: () => ({ url: '/auth/logout', method: 'post' }),
    }),
    me: builder.query({
      query: () => ({ url: '/auth/me' }),
    }),
  }),
});

export const { useLoginMutation, useLogoutMutation, useMeQuery } = authApi;
