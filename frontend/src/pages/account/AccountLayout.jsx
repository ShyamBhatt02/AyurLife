import { NavLink, Outlet } from 'react-router-dom';
import Container from '../../components/common/Container';

const links = [
  { to: '/account', label: 'Overview', end: true },
  { to: '/account/orders', label: 'My Orders' },
  { to: '/account/addresses', label: 'Addresses' },
  { to: '/account/profile', label: 'Profile Settings' },
];

export default function AccountLayout() {
  return (
    <Container className="py-10">
      <h1 className="mb-8 font-serif text-3xl font-bold text-herb-900">My Account</h1>
      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav className="space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-2.5 text-sm font-medium ${isActive ? 'bg-herb-100 text-herb-800' : 'text-herb-600 hover:bg-herb-50'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div>
          <Outlet />
        </div>
      </div>
    </Container>
  );
}
