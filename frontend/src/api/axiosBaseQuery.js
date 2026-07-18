import axiosClient from './axiosClient';

export const axiosBaseQuery =
  () =>
  async ({ url, method = 'get', data, params, headers }) => {
    try {
      const result = await axiosClient({ url, method, data, params, headers });
      return { data: result.data };
    } catch (axiosError) {
      const err = axiosError;
      return {
        error: {
          status: err.response?.status,
          data: err.response?.data || err.message,
        },
      };
    }
  };
