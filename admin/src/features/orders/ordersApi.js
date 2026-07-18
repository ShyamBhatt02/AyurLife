import { apiSlice } from '../../app/apiSlice';

export const ordersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getOrders: builder.query({
      query: (params) => ({ url: '/admin/orders', params }),
      providesTags: ['Order'],
    }),
    getOrder: builder.query({
      query: (id) => ({ url: `/admin/orders/${id}` }),
      providesTags: ['Order'],
    }),
    updateOrderStatus: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/orders/${id}/status`, method: 'put', data: body }),
      invalidatesTags: ['Order'],
    }),
    updatePaymentStatus: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/orders/${id}/payment-status`, method: 'put', data: body }),
      invalidatesTags: ['Order'],
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderQuery,
  useUpdateOrderStatusMutation,
  useUpdatePaymentStatusMutation,
} = ordersApi;
