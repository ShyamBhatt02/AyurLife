import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import Container from '../../components/common/Container';
import Button from '../../components/common/Button';
import { useRegisterMutation } from '../../features/auth/authApi';
import { setCredentials } from '../../features/auth/authSlice';

const schema = z
  .object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Enter a valid email address'),
    phone: z.string().optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Passwords do not match',
    path: ['password_confirmation'],
  });

export default function Register() {
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });
  const [registerUser, { isLoading }] = useRegisterMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    try {
      const res = await registerUser(values).unwrap();
      dispatch(setCredentials(res.data));
      toast.success('Account created successfully!');
      navigate('/account');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not create account.');
    }
  };

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-2xl border border-herb-100 bg-white p-8 shadow-sm">
        <h1 className="mb-1 font-serif text-2xl font-bold text-herb-900">Create an Account</h1>
        <p className="mb-6 text-sm text-herb-500">Join AyurLife for a personalized wellness journey.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <input {...register('name')} placeholder="Full Name" className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
            {errors.name && <p className="mt-1 text-xs text-terracotta-600">{errors.name.message}</p>}
          </div>
          <div>
            <input {...register('email')} placeholder="Email address" className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
            {errors.email && <p className="mt-1 text-xs text-terracotta-600">{errors.email.message}</p>}
          </div>
          <div>
            <input {...register('phone')} placeholder="Phone (optional)" className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
          </div>
          <div>
            <input type="password" {...register('password')} placeholder="Password" className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
            {errors.password && <p className="mt-1 text-xs text-terracotta-600">{errors.password.message}</p>}
          </div>
          <div>
            <input type="password" {...register('password_confirmation')} placeholder="Confirm Password" className="w-full rounded-lg border border-herb-200 px-4 py-2.5 text-sm" />
            {errors.password_confirmation && <p className="mt-1 text-xs text-terracotta-600">{errors.password_confirmation.message}</p>}
          </div>
          <Button type="submit" disabled={isLoading} className="w-full">{isLoading ? 'Creating account...' : 'Create Account'}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-herb-500">
          Already have an account? <Link to="/login" className="font-semibold text-herb-700 hover:underline">Sign in</Link>
        </p>
      </div>
    </Container>
  );
}
