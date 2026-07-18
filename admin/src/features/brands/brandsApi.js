import { apiSlice } from '../../app/apiSlice';

export const brandsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getBrands: builder.query({
      query: (params) => ({ url: '/admin/brands', params }),
      providesTags: ['Brand'],
    }),
    createBrand: builder.mutation({
      query: (formData) => ({ url: '/admin/brands', method: 'post', data: formData }),
      invalidatesTags: ['Brand'],
    }),
    updateBrand: builder.mutation({
      query: ({ id, formData }) => ({ url: `/admin/brands/${id}`, method: 'post', data: formData }),
      invalidatesTags: ['Brand'],
    }),
    deleteBrand: builder.mutation({
      query: (id) => ({ url: `/admin/brands/${id}`, method: 'delete' }),
      invalidatesTags: ['Brand'],
    }),
  }),
});

export const { useGetBrandsQuery, useCreateBrandMutation, useUpdateBrandMutation, useDeleteBrandMutation } = brandsApi;
