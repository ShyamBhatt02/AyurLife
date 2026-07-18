import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FaTachometerAlt, FaBoxOpen, FaThLarge, FaTags, FaShoppingCart, FaUsers,
  FaStar, FaTicketAlt, FaImages, FaBlog, FaEnvelopeOpenText, FaEnvelope,
  FaCog, FaUserShield, FaUserCog, FaTimes,
} from 'react-icons/fa';
import { selectRoles } from '../../features/auth/authSlice';
import Logo from '../common/Logo';

const nav = [
  { to: '/', label: 'Dashboard', icon: FaTachometerAlt, end: true, perm: 'dashboard.view' },
  { to: '/products', label: 'Products', icon: FaBoxOpen, perm: 'products.view' },
  { to: '/categories', label: 'Categories', icon: FaThLarge, perm: 'categories.view' },
  { to: '/brands', label: 'Brands', icon: FaTags, perm: 'brands.view' },
  { to: '/orders', label: 'Orders', icon: FaShoppingCart, perm: 'orders.view' },
  { to: '/customers', label: 'Customers', icon: FaUsers, perm: 'customers.view' },
  { to: '/reviews', label: 'Reviews', icon: FaStar, perm: 'reviews.view' },
  { to: '/coupons', label: 'Coupons', icon: FaTicketAlt, perm: 'coupons.view' },
  { to: '/banners', label: 'Banners', icon: FaImages, perm: 'banners.view' },
  { to: '/blogs', label: 'Blogs', icon: FaBlog, perm: 'blogs.view' },
  { to: '/newsletter', label: 'Newsletter', icon: FaEnvelopeOpenText, perm: 'newsletter.view' },
  { to: '/contact-messages', label: 'Contact Messages', icon: FaEnvelope, perm: 'contact-messages.view' },
  { to: '/settings', label: 'Settings', icon: FaCog, perm: 'settings.view' },
  { to: '/roles', label: 'Roles & Permissions', icon: FaUserShield, perm: 'roles.view' },
  { to: '/admins', label: 'Admin Users', icon: FaUserCog, superAdminOnly: true },
];

function NavList({ isSuperAdmin, onNavigate }) {
  return (
    <nav className="space-y-1 p-3">
      {nav.map((item) => {
        if (item.superAdminOnly && !isSuperAdmin) return null;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-herb-600 text-white' : 'text-herb-600 hover:bg-herb-50'}`
            }
          >
            <item.icon size={15} />
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function Sidebar({ mobileOpen = false, onClose = () => {} }) {
  const roles = useSelector(selectRoles);
  const isSuperAdmin = roles.includes('super-admin');

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-herb-100 bg-white lg:block">
        <div className="flex h-16 items-center border-b border-herb-100 px-5">
          <Logo size="sm" />
        </div>
        <NavList isSuperAdmin={isSuperAdmin} />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto bg-white shadow-xl lg:hidden"
            >
              <div className="flex h-16 items-center justify-between border-b border-herb-100 px-5">
                <Logo size="sm" />
                <button onClick={onClose} className="text-herb-500 hover:text-herb-800" aria-label="Close menu">
                  <FaTimes size={18} />
                </button>
              </div>
              <NavList isSuperAdmin={isSuperAdmin} onNavigate={onClose} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
