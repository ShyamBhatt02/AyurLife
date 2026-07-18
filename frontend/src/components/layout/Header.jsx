import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FaSearch, FaShoppingBag, FaRegHeart, FaUser, FaBars, FaTimes } from 'react-icons/fa';
import Container from '../common/Container';
import Logo from '../common/Logo';
import { selectCurrentUser, selectIsAuthenticated, logout } from '../../features/auth/authSlice';
import { useGetCartQuery } from '../../features/cart/cartApi';
import { useGetCategoriesQuery } from '../../features/catalog/catalogApi';
import { useGetProductSuggestionsQuery } from '../../features/catalog/catalogApi';
import { useLogoutMutation } from '../../features/auth/authApi';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About Us' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);
  const { data: cart } = useGetCartQuery(undefined, { skip: !isAuthenticated });
  const { data: categoriesResp } = useGetCategoriesQuery();
  const { data: suggestions } = useGetProductSuggestionsQuery(query, { skip: query.length < 2 });
  const [logoutMutation] = useLogoutMutation();
  const searchRef = useRef(null);

  const categories = categoriesResp?.data || [];
  const itemsCount = cart?.data?.items_count || 0;

  useEffect(() => {
    function handleClick(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/shop?search=${encodeURIComponent(query)}`);
      setSearchOpen(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutMutation().unwrap();
    } catch {
      /* ignore network errors on logout */
    }
    dispatch(logout());
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-herb-100 bg-cream-50/95 backdrop-blur">
      <div className="bg-herb-800 py-1.5 text-center text-xs text-herb-50">
        Free shipping on orders above ₹599 — Ayurveda for Modern Living
      </div>
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors hover:text-herb-700 ${isActive ? 'text-herb-800' : 'text-herb-600'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="group relative">
            <button className="text-sm font-medium text-herb-600 hover:text-herb-800">Categories</button>
            <div className="invisible absolute left-0 top-full grid w-[520px] grid-cols-2 gap-1 rounded-xl border border-herb-100 bg-white p-4 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className="rounded-lg px-3 py-2 text-sm text-herb-700 hover:bg-herb-50"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        <div className="flex items-center gap-3">
          <div className="relative" ref={searchRef}>
            <button onClick={() => setSearchOpen((s) => !s)} className="p-2 text-herb-700 hover:text-herb-900" aria-label="Search">
              <FaSearch size={16} />
            </button>
            {searchOpen && (
              <form
                onSubmit={handleSearchSubmit}
                className="absolute right-0 top-full mt-2 w-[min(20rem,90vw)] rounded-xl border border-herb-100 bg-white p-3 shadow-xl"
              >
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-full border border-herb-200 px-4 py-2 text-sm outline-none focus:border-herb-500"
                />
                {suggestions?.data?.length > 0 && (
                  <ul className="mt-2 max-h-64 overflow-y-auto">
                    {suggestions.data.map((p) => (
                      <li key={p.id}>
                        <Link
                          to={`/product/${p.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="block rounded-lg px-2 py-2 text-sm text-herb-700 hover:bg-herb-50"
                        >
                          {p.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </form>
            )}
          </div>

          <Link to="/wishlist" className="hidden p-2 text-herb-700 hover:text-herb-900 sm:block" aria-label="Wishlist">
            <FaRegHeart size={18} />
          </Link>

          <Link to="/cart" className="relative p-2 text-herb-700 hover:text-herb-900" aria-label="Cart">
            <FaShoppingBag size={18} />
            {itemsCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-terracotta-500 text-[10px] text-white">
                {itemsCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="group relative">
              <button className="p-2 text-herb-700 hover:text-herb-900" aria-label="Account">
                <FaUser size={17} />
              </button>
              <div className="invisible absolute right-0 top-full w-48 rounded-xl border border-herb-100 bg-white p-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
                <p className="truncate px-3 py-1.5 text-xs text-herb-400">Hi, {user?.name?.split(' ')[0]}</p>
                <Link to="/account" className="block rounded-lg px-3 py-2 text-sm text-herb-700 hover:bg-herb-50">My Account</Link>
                <Link to="/account/orders" className="block rounded-lg px-3 py-2 text-sm text-herb-700 hover:bg-herb-50">My Orders</Link>
                <button onClick={handleLogout} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-terracotta-600 hover:bg-herb-50">
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="hidden rounded-full bg-herb-600 px-4 py-2 text-sm font-semibold text-white hover:bg-herb-700 sm:block">
              Sign In
            </Link>
          )}

          <button className="p-2 text-herb-700 lg:hidden" onClick={() => setMobileOpen((s) => !s)} aria-label="Menu">
            {mobileOpen ? <FaTimes size={18} /> : <FaBars size={18} />}
          </button>
        </div>
      </Container>

      {mobileOpen && (
        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-herb-100 bg-white lg:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-herb-50 text-herb-800' : 'text-herb-700 hover:bg-herb-50'}`
                }
              >
                {link.label}
              </NavLink>
            ))}

            <p className="mt-2 px-3 text-xs font-semibold uppercase tracking-wide text-herb-400">Categories</p>
            <div className="grid grid-cols-2 gap-1">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-herb-600 hover:bg-herb-50"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <div className="my-2 border-t border-herb-100" />

            {isAuthenticated ? (
              <>
                <Link to="/account" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-herb-700 hover:bg-herb-50">
                  My Account
                </Link>
                <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-herb-700 hover:bg-herb-50">
                  Wishlist
                </Link>
                <button
                  onClick={() => { setMobileOpen(false); handleLogout(); }}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-terracotta-600 hover:bg-herb-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-herb-700 hover:bg-herb-50">
                Sign In
              </Link>
            )}
          </Container>
        </div>
      )}
    </header>
  );
}
