import { apiSlice } from '../../app/apiSlice';

export const dashboardApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getStats: builder.query({
      query: () => ({ url: '/admin/dashboard/stats' }),
    }),
    getSalesAnalytics: builder.query({
      query: (params) => ({ url: '/admin/dashboard/sales-analytics', params }),
    }),
  }),
});

export const { useGetStatsQuery, useGetSalesAnalyticsQuery } = dashboardApi;
