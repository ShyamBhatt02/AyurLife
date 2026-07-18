import { apiSlice } from '../../app/apiSlice';

export const orderApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getOrders: builder.query({
      query: (params) => ({ url: '/orders', params }),
      providesTags: ['Order'],
    }),
    getOrder: builder.query({
      query: (orderNumber) => ({ url: `/orders/${orderNumber}` }),
      providesTags: ['Order'],
    }),
    placeOrder: builder.mutation({
      query: (body) => ({ url: '/orders', method: 'post', data: body }),
      invalidatesTags: ['Order', 'Cart'],
    }),
    cancelOrder: builder.mutation({
      query: (orderNumber) => ({ url: `/orders/${orderNumber}/cancel`, method: 'post' }),
      invalidatesTags: ['Order'],
    }),
    getAddresses: builder.query({
      query: () => ({ url: '/addresses' }),
      providesTags: ['Address'],
    }),
    addAddress: builder.mutation({
      query: (body) => ({ url: '/addresses', method: 'post', data: body }),
      invalidatesTags: ['Address'],
    }),
    updateAddress: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/addresses/${id}`, method: 'put', data: body }),
      invalidatesTags: ['Address'],
    }),
    deleteAddress: builder.mutation({
      query: (id) => ({ url: `/addresses/${id}`, method: 'delete' }),
      invalidatesTags: ['Address'],
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderQuery,
  usePlaceOrderMutation,
  useCancelOrderMutation,
  useGetAddressesQuery,
  useAddAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
} = orderApi;
