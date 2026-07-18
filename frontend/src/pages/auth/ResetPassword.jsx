import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Container from '../../components/common/Container';
import Button from '../../components/common/Button';
import { useResetPasswordMutation } from '../../features/auth/authApi';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const [form, setForm] = useState({
    email: searchParams.get('email') || '',
    token: searchParams.get('token') || '',
    password: '',
    password_confirmation: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await resetPassword(form).unwrap();
      toast.success('Password reset successfully. Please sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not reset password.');
    }
  };

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-2xl border border-herb-100 bg-white p-8 shadow-sm">
        <h1 className="mb-6 font-serif text-2xl font-bold text-herb-900">Set New Password</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
          <input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="New Password" className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
          <input required type="password" value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} placeholder="Confirm New Password" className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
          <Button type="submit" disabled={isLoading} className="w-full">{isLoading ? 'Resetting...' : 'Reset Password'}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-herb-500">
          <Link to="/login" className="font-semibold text-herb-700 hover:underline">Back to Sign In</Link>
        </p>
      </div>
    </Container>
  );
}
