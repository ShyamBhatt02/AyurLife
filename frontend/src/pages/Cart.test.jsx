import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import Cart from './Cart';
import authReducer from '../features/auth/authSlice';
import { apiSlice } from '../app/apiSlice';
import * as cartApi from '../features/cart/cartApi';

function renderCart() {
  const store = configureStore({
    reducer: { auth: authReducer, [apiSlice.reducerPath]: apiSlice.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(apiSlice.middleware),
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <Cart />
      </MemoryRouter>
    </Provider>
  );
}

describe('Cart page', () => {
  it('shows an empty-cart message when there are no items', () => {
    vi.spyOn(cartApi, 'useGetCartQuery').mockReturnValue({
      data: { data: { id: 1, items: [], items_count: 0, subtotal: 0 } },
      isLoading: false,
    });
    vi.spyOn(cartApi, 'useUpdateCartItemMutation').mockReturnValue([vi.fn()]);
    vi.spyOn(cartApi, 'useRemoveCartItemMutation').mockReturnValue([vi.fn()]);

    renderCart();

    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('renders cart items and the correct subtotal', () => {
    vi.spyOn(cartApi, 'useGetCartQuery').mockReturnValue({
      data: {
        data: {
          id: 1,
          items_count: 2,
          subtotal: 798,
          items: [
            {
              id: 10,
              quantity: 2,
              price: 399,
              total: 798,
              product: { id: 1, name: 'Ashwagandha Stress Relief Capsules', slug: 'ashwagandha', main_image: null },
            },
          ],
        },
      },
      isLoading: false,
    });
    vi.spyOn(cartApi, 'useUpdateCartItemMutation').mockReturnValue([vi.fn()]);
    vi.spyOn(cartApi, 'useRemoveCartItemMutation').mockReturnValue([vi.fn()]);

    renderCart();

    expect(screen.getByText('Ashwagandha Stress Relief Capsules')).toBeInTheDocument();
    expect(screen.getAllByText('₹798')).toHaveLength(2); // line-item total + order summary subtotal
    expect(screen.getByRole('button', { name: /proceed to checkout/i })).toBeInTheDocument();
  });
});
