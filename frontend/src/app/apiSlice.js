import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '../api/axiosBaseQuery';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery(),
  tagTypes: [
    'Product',
    'Category',
    'Brand',
    'Cart',
    'Wishlist',
    'Order',
    'Address',
    'Review',
    'Blog',
    'Banner',
    'AdminProduct',
    'AdminCategory',
    'AdminBrand',
    'AdminOrder',
    'AdminCustomer',
    'AdminReview',
    'AdminCoupon',
    'AdminBanner',
    'AdminBlog',
    'AdminNewsletter',
    'AdminContact',
    'AdminSetting',
    'AdminRole',
  ],
  endpoints: () => ({}),
});
