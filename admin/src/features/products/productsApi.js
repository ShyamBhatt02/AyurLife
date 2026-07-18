import { apiSlice } from '../../app/apiSlice';

export const productsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query({
      query: (params) => ({ url: '/admin/products', params }),
      providesTags: ['Product'],
    }),
    getProduct: builder.query({
      query: (id) => ({ url: `/admin/products/${id}` }),
      providesTags: ['Product'],
    }),
    createProduct: builder.mutation({
      query: (formData) => ({ url: '/admin/products', method: 'post', data: formData }),
      invalidatesTags: ['Product'],
    }),
    updateProduct: builder.mutation({
      query: ({ id, formData }) => ({ url: `/admin/products/${id}`, method: 'post', data: formData }),
      invalidatesTags: ['Product'],
    }),
    deleteProduct: builder.mutation({
      query: (id) => ({ url: `/admin/products/${id}`, method: 'delete' }),
      invalidatesTags: ['Product'],
    }),
    restoreProduct: builder.mutation({
      query: (id) => ({ url: `/admin/products/${id}/restore`, method: 'post' }),
      invalidatesTags: ['Product'],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useRestoreProductMutation,
} = productsApi;
