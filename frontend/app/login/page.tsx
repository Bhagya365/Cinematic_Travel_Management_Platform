'use client';

import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { ScrollProgressAndVideo } from '@/components/ScrollProgressAndVideo';
import { useAuth } from '@/hooks/useAuth';
import { extractApiError } from '@/lib/api';
import { authService } from '@/services/travel.service';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginValues) {
    setServerError(null);
    try {
      const res = await authService.login(values);
      setUser(res.user);
      router.push(res.user.role === 'ADMIN' ? '/admin' : '/profile');
    } catch (err) {
      setServerError(extractApiError(err));
    }
  }

  return (
    <>
      <ScrollProgressAndVideo />
      <Navbar />
      <main className="ct-page">
        <div className="ct-container">
          <div className="ct-auth-shell ct-glass">
            <div className="section-label">Customer &amp; Admin Access</div>
            <h1 className="section-heading" style={{ marginBottom: '0.4rem' }}>
              WELCOME BACK
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.6rem', fontSize: '0.92rem' }}>
              Sign in to manage your bookings, traveller details, and upcoming journeys.
            </p>

            {serverError && (
              <div className="ct-alert ct-alert-error" role="alert">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="form-group">
                <label htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="your@email.com"
                  autoComplete="email"
                  {...register('email')}
                />
                {errors.email && (
                  <span style={{ color: '#fca5a5', fontSize: '0.78rem' }}>
                    {errors.email.message}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  {...register('password')}
                />
                {errors.password && (
                  <span style={{ color: '#fca5a5', fontSize: '0.78rem' }}>
                    {errors.password.message}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="form-submit"
                disabled={isSubmitting}
                style={{ marginTop: '0.5rem', padding: '0.85rem' }}
              >
                {isSubmitting ? 'Signing In…' : 'Sign In'}
              </button>
            </form>

            <p style={{ marginTop: '1.4rem', fontSize: '0.88rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
              New to Cinematic Travels?{' '}
              <Link href="/register" style={{ color: 'var(--highlight)', fontWeight: 600 }}>
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
