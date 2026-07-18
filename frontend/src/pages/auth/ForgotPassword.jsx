import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Container from '../../components/common/Container';
import Button from '../../components/common/Button';
import { useForgotPasswordMutation } from '../../features/auth/authApi';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await forgotPassword({ email }).unwrap();
      setSent(true);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not send reset link.');
    }
  };

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-2xl border border-herb-100 bg-white p-8 shadow-sm">
        <h1 className="mb-1 font-serif text-2xl font-bold text-herb-900">Reset Password</h1>
        <p className="mb-6 text-sm text-herb-500">Enter your email and we'll send you a reset link.</p>
        {sent ? (
          <p className="rounded-lg bg-herb-50 p-4 text-sm text-herb-700">
            If an account exists for {email}, a password reset link has been sent.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm"
            />
            <Button type="submit" disabled={isLoading} className="w-full">{isLoading ? 'Sending...' : 'Send Reset Link'}</Button>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-herb-500">
          <Link to="/login" className="font-semibold text-herb-700 hover:underline">Back to Sign In</Link>
        </p>
      </div>
    </Container>
  );
}
