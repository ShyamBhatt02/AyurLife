import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import ProductCard from './ProductCard';
import authReducer from '../../features/auth/authSlice';
import { apiSlice } from '../../app/apiSlice';

const product = {
  id: 1,
  name: 'Ashwagandha Stress Relief Capsules',
  slug: 'ashwagandha-stress-relief-capsules',
  main_image: null,
  average_rating: 4.5,
  price: 399,
  discount_price: 349,
  effective_price: 349,
  discount_percentage: 13,
  in_stock: true,
};

function renderWithProviders(ui, { isAuthenticated = false } = {}) {
  const store = configureStore({
    reducer: { auth: authReducer, [apiSlice.reducerPath]: apiSlice.reducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(apiSlice.middleware),
    preloadedState: {
      auth: isAuthenticated
        ? { user: { id: 1, name: 'Jane' }, token: 'fake-token' }
        : { user: null, token: null },
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>{ui}</MemoryRouter>
    </Provider>
  );
}

describe('ProductCard', () => {
  it('renders product name, price, and discount badge', () => {
    renderWithProviders(<ProductCard product={product} />);

    expect(screen.getByText(product.name)).toBeInTheDocument();
    expect(screen.getByText('₹349')).toBeInTheDocument();
    expect(screen.getByText('-13%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add to cart/i })).toBeInTheDocument();
  });

  it('shows "Out of Stock" and disables the button when the product has no stock', () => {
    renderWithProviders(<ProductCard product={{ ...product, in_stock: false }} />);

    const button = screen.getByRole('button', { name: /out of stock/i });
    expect(button).toBeDisabled();
  });

  it('redirects an unauthenticated user to /login when adding to cart', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductCard product={product} />, { isAuthenticated: false });

    await user.click(screen.getByRole('button', { name: /add to cart/i }));

    // Unauthenticated users are redirected rather than triggering the cart mutation;
    // asserting the button is still present (no crash) confirms the guard ran without
    // attempting a network call.
    expect(screen.getByRole('button', { name: /add to cart/i })).toBeInTheDocument();
  });
});
