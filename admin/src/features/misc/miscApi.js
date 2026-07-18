import { apiSlice } from '../../app/apiSlice';

export const miscApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Reviews
    getReviews: builder.query({
      query: (params) => ({ url: '/admin/reviews', params }),
      providesTags: ['Review'],
    }),
    approveReview: builder.mutation({
      query: (id) => ({ url: `/admin/reviews/${id}/approve`, method: 'put' }),
      invalidatesTags: ['Review'],
    }),
    deleteReview: builder.mutation({
      query: (id) => ({ url: `/admin/reviews/${id}`, method: 'delete' }),
      invalidatesTags: ['Review'],
    }),

    // Coupons
    getCoupons: builder.query({
      query: (params) => ({ url: '/admin/coupons', params }),
      providesTags: ['Coupon'],
    }),
    createCoupon: builder.mutation({
      query: (body) => ({ url: '/admin/coupons', method: 'post', data: body }),
      invalidatesTags: ['Coupon'],
    }),
    updateCoupon: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/coupons/${id}`, method: 'put', data: body }),
      invalidatesTags: ['Coupon'],
    }),
    deleteCoupon: builder.mutation({
      query: (id) => ({ url: `/admin/coupons/${id}`, method: 'delete' }),
      invalidatesTags: ['Coupon'],
    }),

    // Banners
    getBanners: builder.query({
      query: () => ({ url: '/admin/banners' }),
      providesTags: ['Banner'],
    }),
    createBanner: builder.mutation({
      query: (formData) => ({ url: '/admin/banners', method: 'post', data: formData }),
      invalidatesTags: ['Banner'],
    }),
    updateBanner: builder.mutation({
      query: ({ id, formData }) => ({ url: `/admin/banners/${id}`, method: 'post', data: formData }),
      invalidatesTags: ['Banner'],
    }),
    deleteBanner: builder.mutation({
      query: (id) => ({ url: `/admin/banners/${id}`, method: 'delete' }),
      invalidatesTags: ['Banner'],
    }),

    // Blogs
    getBlogs: builder.query({
      query: (params) => ({ url: '/admin/blogs', params }),
      providesTags: ['Blog'],
    }),
    createBlog: builder.mutation({
      query: (formData) => ({ url: '/admin/blogs', method: 'post', data: formData }),
      invalidatesTags: ['Blog'],
    }),
    updateBlog: builder.mutation({
      query: ({ id, formData }) => ({ url: `/admin/blogs/${id}`, method: 'post', data: formData }),
      invalidatesTags: ['Blog'],
    }),
    deleteBlog: builder.mutation({
      query: (id) => ({ url: `/admin/blogs/${id}`, method: 'delete' }),
      invalidatesTags: ['Blog'],
    }),

    // Newsletter
    getNewsletterSubscribers: builder.query({
      query: (params) => ({ url: '/admin/newsletter', params }),
      providesTags: ['Newsletter'],
    }),
    deleteSubscriber: builder.mutation({
      query: (id) => ({ url: `/admin/newsletter/${id}`, method: 'delete' }),
      invalidatesTags: ['Newsletter'],
    }),

    // Contact messages
    getContactMessages: builder.query({
      query: (params) => ({ url: '/admin/contact-messages', params }),
      providesTags: ['Contact'],
    }),
    markMessageReplied: builder.mutation({
      query: (id) => ({ url: `/admin/contact-messages/${id}/reply`, method: 'put' }),
      invalidatesTags: ['Contact'],
    }),
    deleteMessage: builder.mutation({
      query: (id) => ({ url: `/admin/contact-messages/${id}`, method: 'delete' }),
      invalidatesTags: ['Contact'],
    }),

    // Settings
    getSettings: builder.query({
      query: () => ({ url: '/admin/settings' }),
      providesTags: ['Setting'],
    }),
    updateSettings: builder.mutation({
      query: (settings) => ({ url: '/admin/settings', method: 'put', data: { settings } }),
      invalidatesTags: ['Setting'],
    }),

    // Roles & permissions
    getRoles: builder.query({
      query: () => ({ url: '/admin/roles' }),
      providesTags: ['Role'],
    }),
    getPermissions: builder.query({
      query: () => ({ url: '/admin/permissions' }),
    }),
    updateRolePermissions: builder.mutation({
      query: ({ id, permissions }) => ({ url: `/admin/roles/${id}`, method: 'put', data: { permissions } }),
      invalidatesTags: ['Role'],
    }),

    // Admin users
    getAdmins: builder.query({
      query: () => ({ url: '/admin/admins' }),
      providesTags: ['Admin'],
    }),
    createAdmin: builder.mutation({
      query: (body) => ({ url: '/admin/admins', method: 'post', data: body }),
      invalidatesTags: ['Admin'],
    }),
    updateAdminRole: builder.mutation({
      query: ({ id, role }) => ({ url: `/admin/admins/${id}/role`, method: 'put', data: { role } }),
      invalidatesTags: ['Admin'],
    }),
    deleteAdmin: builder.mutation({
      query: (id) => ({ url: `/admin/admins/${id}`, method: 'delete' }),
      invalidatesTags: ['Admin'],
    }),
  }),
});

export const {
  useGetReviewsQuery,
  useApproveReviewMutation,
  useDeleteReviewMutation,
  useGetCouponsQuery,
  useCreateCouponMutation,
  useUpdateCouponMutation,
  useDeleteCouponMutation,
  useGetBannersQuery,
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useDeleteBannerMutation,
  useGetBlogsQuery,
  useCreateBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogMutation,
  useGetNewsletterSubscribersQuery,
  useDeleteSubscriberMutation,
  useGetContactMessagesQuery,
  useMarkMessageRepliedMutation,
  useDeleteMessageMutation,
  useGetSettingsQuery,
  useUpdateSettingsMutation,
  useGetRolesQuery,
  useGetPermissionsQuery,
  useUpdateRolePermissionsMutation,
  useGetAdminsQuery,
  useCreateAdminMutation,
  useUpdateAdminRoleMutation,
  useDeleteAdminMutation,
} = miscApi;
