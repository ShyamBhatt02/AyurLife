import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FaSignOutAlt, FaBars } from 'react-icons/fa';
import { selectCurrentUser, logout } from '../../features/auth/authSlice';
import { useLogoutMutation } from '../../features/auth/authApi';

export default function Topbar({ onMenuClick = () => {} }) {
  const user = useSelector(selectCurrentUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logoutMutation] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logoutMutation().unwrap();
    } catch {
      /* ignore */
    }
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-herb-100 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="text-herb-600 hover:text-herb-900 lg:hidden" aria-label="Open menu">
          <FaBars size={18} />
        </button>
        <p className="text-sm text-herb-500">
          Welcome back, <span className="font-semibold text-herb-800">{user?.name}</span>
        </p>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <span className="hidden rounded-full bg-herb-100 px-3 py-1 text-xs font-semibold capitalize text-herb-700 sm:inline-block">
          {user?.roles?.[0]?.replace('-', ' ')}
        </span>
        <button onClick={handleLogout} className="flex items-center gap-2 text-sm font-medium text-terracotta-600 hover:text-terracotta-700">
          <FaSignOutAlt /> <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
