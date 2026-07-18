import { apiSlice } from '../../app/apiSlice';

export const catalogApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query({
      query: () => ({ url: '/categories' }),
      providesTags: ['Category'],
    }),
    getCategory: builder.query({
      query: (slug) => ({ url: `/categories/${slug}` }),
      providesTags: ['Category'],
    }),
    getBrands: builder.query({
      query: () => ({ url: '/brands' }),
      providesTags: ['Brand'],
    }),
    getProducts: builder.query({
      query: (params) => ({ url: '/products', params }),
      providesTags: ['Product'],
    }),
    getProductSuggestions: builder.query({
      query: (q) => ({ url: '/products/suggestions', params: { q } }),
    }),
    getProduct: builder.query({
      query: (slug) => ({ url: `/products/${slug}` }),
      providesTags: ['Product'],
    }),
    getProductReviews: builder.query({
      query: (productId) => ({ url: `/products/${productId}/reviews` }),
      providesTags: ['Review'],
    }),
    addProductReview: builder.mutation({
      query: ({ productId, ...body }) => ({
        url: `/products/${productId}/reviews`,
        method: 'post',
        data: body,
      }),
      invalidatesTags: ['Review'],
    }),
    getBanners: builder.query({
      query: (position) => ({ url: '/banners', params: position ? { position } : undefined }),
      providesTags: ['Banner'],
    }),
    getBlogs: builder.query({
      query: (params) => ({ url: '/blogs', params }),
      providesTags: ['Blog'],
    }),
    getBlog: builder.query({
      query: (slug) => ({ url: `/blogs/${slug}` }),
      providesTags: ['Blog'],
    }),
    subscribeNewsletter: builder.mutation({
      query: (email) => ({ url: '/newsletter/subscribe', method: 'post', data: { email } }),
    }),
    submitContact: builder.mutation({
      query: (body) => ({ url: '/contact', method: 'post', data: body }),
    }),
    validateCoupon: builder.mutation({
      query: (body) => ({ url: '/coupons/validate', method: 'post', data: body }),
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useGetBrandsQuery,
  useGetProductsQuery,
  useGetProductSuggestionsQuery,
  useGetProductQuery,
  useGetProductReviewsQuery,
  useAddProductReviewMutation,
  useGetBannersQuery,
  useGetBlogsQuery,
  useGetBlogQuery,
  useSubscribeNewsletterMutation,
  useSubmitContactMutation,
  useValidateCouponMutation,
} = catalogApi;
