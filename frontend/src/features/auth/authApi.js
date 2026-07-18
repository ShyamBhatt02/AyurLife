import { apiSlice } from '../../app/apiSlice';

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (body) => ({ url: '/auth/register', method: 'post', data: body }),
    }),
    login: builder.mutation({
      query: (body) => ({ url: '/auth/login', method: 'post', data: body }),
    }),
    logout: builder.mutation({
      query: () => ({ url: '/auth/logout', method: 'post' }),
    }),
    me: builder.query({
      query: () => ({ url: '/auth/me' }),
    }),
    updateProfile: builder.mutation({
      query: (body) => ({ url: '/auth/profile', method: 'put', data: body }),
    }),
    changePassword: builder.mutation({
      query: (body) => ({ url: '/auth/change-password', method: 'put', data: body }),
    }),
    forgotPassword: builder.mutation({
      query: (body) => ({ url: '/auth/forgot-password', method: 'post', data: body }),
    }),
    resetPassword: builder.mutation({
      query: (body) => ({ url: '/auth/reset-password', method: 'post', data: body }),
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useMeQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
} = authApi;
