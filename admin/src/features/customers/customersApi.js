import { apiSlice } from '../../app/apiSlice';

export const customersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCustomers: builder.query({
      query: (params) => ({ url: '/admin/customers', params }),
      providesTags: ['Customer'],
    }),
    getCustomer: builder.query({
      query: (id) => ({ url: `/admin/customers/${id}` }),
      providesTags: ['Customer'],
    }),
    updateCustomerStatus: builder.mutation({
      query: ({ id, status }) => ({ url: `/admin/customers/${id}/status`, method: 'put', data: { status } }),
      invalidatesTags: ['Customer'],
    }),
    deleteCustomer: builder.mutation({
      query: (id) => ({ url: `/admin/customers/${id}`, method: 'delete' }),
      invalidatesTags: ['Customer'],
    }),
  }),
});

export const {
  useGetCustomersQuery,
  useGetCustomerQuery,
  useUpdateCustomerStatusMutation,
  useDeleteCustomerMutation,
} = customersApi;
