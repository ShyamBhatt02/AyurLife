import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '../api/axiosBaseQuery';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery(),
  tagTypes: [
    'Product', 'Category', 'Brand', 'Order', 'Customer', 'Review',
    'Coupon', 'Banner', 'Blog', 'Newsletter', 'Contact', 'Setting', 'Role', 'Admin',
  ],
  endpoints: () => ({}),
});
