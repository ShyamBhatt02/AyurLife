import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import Button from '../components/common/Button';
import Logo from '../components/common/Logo';
import { useLoginMutation } from '../features/auth/authApi';
import { setCredentials } from '../features/auth/authSlice';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await login(form).unwrap();
      const roles = res.data.user.roles || [];
      if (!roles.some((r) => ['super-admin', 'admin', 'manager'].includes(r))) {
        toast.error('This account does not have admin access.');
        return;
      }
      dispatch(setCredentials(res.data));
      navigate('/');
    } catch (err) {
      toast.error(err?.data?.message || 'Invalid credentials.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-herb-900 via-herb-800 to-herb-900 px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-2xl"
      >
        <div className="mb-2 flex justify-center">
          <Logo size="lg" />
        </div>
        <p className="mb-6 text-center text-sm text-herb-400">Admin Dashboard</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            required
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm outline-none transition-colors focus:border-herb-500"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm outline-none transition-colors focus:border-herb-500"
          />
          <Button type="submit" disabled={isLoading} className="w-full justify-center">
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
