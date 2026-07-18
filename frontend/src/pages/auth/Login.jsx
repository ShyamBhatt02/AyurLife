import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import Container from '../../components/common/Container';
import Button from '../../components/common/Button';
import { useLoginMutation } from '../../features/auth/authApi';
import { setCredentials } from '../../features/auth/authSlice';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const onSubmit = async (values) => {
    try {
      const res = await login(values).unwrap();
      dispatch(setCredentials(res.data));
      toast.success('Welcome back!');
      navigate(location.state?.from || '/account');
    } catch (err) {
      toast.error(err?.data?.message || 'Invalid credentials.');
    }
  };

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-2xl border border-herb-100 bg-white p-8 shadow-sm">
        <h1 className="mb-1 font-serif text-2xl font-bold text-herb-900">Welcome Back</h1>
        <p className="mb-6 text-sm text-herb-500">Sign in to your AyurLife account.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <input {...register('email')} placeholder="Email address" className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
            {errors.email && <p className="mt-1 text-xs text-terracotta-600">{errors.email.message}</p>}
          </div>
          <div>
            <input type="password" {...register('password')} placeholder="Password" className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
            {errors.password && <p className="mt-1 text-xs text-terracotta-600">{errors.password.message}</p>}
          </div>
          <div className="text-right">
            <Link to="/forgot-password" className="text-xs font-semibold text-herb-600 hover:underline">Forgot Password?</Link>
          </div>
          <Button type="submit" disabled={isLoading} className="w-full">{isLoading ? 'Signing in...' : 'Sign In'}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-herb-500">
          Don't have an account? <Link to="/register" className="font-semibold text-herb-700 hover:underline">Create one</Link>
        </p>
      </div>
    </Container>
  );
}
