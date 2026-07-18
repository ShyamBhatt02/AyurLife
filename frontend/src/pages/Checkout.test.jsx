import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import Checkout from './Checkout';
import authReducer from '../features/auth/authSlice';
import { apiSlice } from '../app/apiSlice';
import * as cartApi from '../features/cart/cartApi';
import * as orderApi from '../features/orders/orderApi';
import * as catalogApi from '../features/catalog/catalogApi';

function renderCheckout() {
  const store = configureStore({
    reducer: { auth: authReducer, [apiSlice.reducerPath]: apiSlice.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(apiSlice.middleware),
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <Checkout />
      </MemoryRouter>
    </Provider>
  );
}

describe('Checkout page — address form validation', () => {
  beforeEach(() => {
    vi.spyOn(cartApi, 'useGetCartQuery').mockReturnValue({
      data: {
        data: {
          id: 1,
          items_count: 1,
          subtotal: 399,
          items: [
            {
              id: 10,
              quantity: 1,
              price: 399,
              total: 399,
              product: { id: 1, name: 'Ashwagandha Capsules', slug: 'ashwagandha' },
            },
          ],
        },
      },
      isLoading: false,
    });
    // No saved addresses, so the new-address form renders directly.
    vi.spyOn(orderApi, 'useGetAddressesQuery').mockReturnValue({ data: { data: [] } });
    vi.spyOn(orderApi, 'useAddAddressMutation').mockReturnValue([vi.fn()]);
    vi.spyOn(orderApi, 'usePlaceOrderMutation').mockReturnValue([vi.fn(), { isLoading: false }]);
    vi.spyOn(catalogApi, 'useValidateCouponMutation').mockReturnValue([vi.fn(), { isLoading: false }]);
  });

  it('shows validation errors and does not call placeOrder when required fields are empty', async () => {
    const placeOrder = vi.fn();
    orderApi.usePlaceOrderMutation.mockReturnValue([placeOrder, { isLoading: false }]);

    const user = userEvent.setup();
    renderCheckout();

    await user.click(screen.getByRole('button', { name: /place order/i }));

    expect(await screen.findByText(/full name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/valid phone number required/i)).toBeInTheDocument();
    expect(placeOrder).not.toHaveBeenCalled();
  });

  it('submits successfully once all required address fields are filled in', async () => {
    const placeOrder = vi.fn().mockReturnValue({
      unwrap: () => Promise.resolve({ data: { order: { order_number: 'AYL123' } } }),
    });
    orderApi.usePlaceOrderMutation.mockReturnValue([placeOrder, { isLoading: false }]);

    const user = userEvent.setup();
    renderCheckout();

    await user.type(screen.getByPlaceholderText('Full Name'), 'Jane Doe');
    await user.type(screen.getByPlaceholderText('Phone'), '9999999999');
    await user.type(screen.getByPlaceholderText('Postal Code'), '560001');
    await user.type(screen.getByPlaceholderText('Address Line 1'), '123 Main St');
    await user.type(screen.getByPlaceholderText('City'), 'Bengaluru');
    await user.type(screen.getByPlaceholderText('State'), 'Karnataka');

    await user.click(screen.getByRole('button', { name: /place order/i }));

    expect(placeOrder).toHaveBeenCalled();
  });
});
