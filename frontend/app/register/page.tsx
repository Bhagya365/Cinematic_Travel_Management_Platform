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

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Enter a valid email address'),
    phone: z.string().optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(values: RegisterValues) {
    setServerError(null);
    setSuccessMsg(null);
    try {
      const res = await authService.register(values);
      setUser(res.user);
      setSuccessMsg('Account created! Redirecting to your dashboard…');
      setTimeout(() => router.push('/profile'), 900);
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
            <div className="section-label">Begin Your Story</div>
            <h1 className="section-heading" style={{ marginBottom: '0.4rem' }}>
              CREATE ACCOUNT
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.6rem', fontSize: '0.92rem' }}>
              Join Cinematic Travels to reserve curated journeys and track every detail.
            </p>

            {serverError && (
              <div className="ct-alert ct-alert-error" role="alert">
                {serverError}
              </div>
            )}
            {successMsg && (
              <div className="ct-alert ct-alert-success" role="status">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="form-group">
                <label htmlFor="reg-name">Full Name</label>
                <input id="reg-name" type="text" placeholder="Your full name" {...register('fullName')} />
                {errors.fullName && (
                  <span style={{ color: '#fca5a5', fontSize: '0.78rem' }}>
                    {errors.fullName.message}
                  </span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="reg-email">Email Address</label>
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="your@email.com"
                    {...register('email')}
                  />
                  {errors.email && (
                    <span style={{ color: '#fca5a5', fontSize: '0.78rem' }}>
                      {errors.email.message}
                    </span>
                  )}
                </div>
                <div className="form-group">
                  <label htmlFor="reg-phone">Phone Number</label>
                  <input
                    id="reg-phone"
                    type="tel"
                    placeholder="+94 77 000 0000"
                    {...register('phone')}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="reg-password">Password</label>
                  <input
                    id="reg-password"
                    type="password"
                    placeholder="Min. 8 characters"
                    {...register('password')}
                  />
                  {errors.password && (
                    <span style={{ color: '#fca5a5', fontSize: '0.78rem' }}>
                      {errors.password.message}
                    </span>
                  )}
                </div>
                <div className="form-group">
                  <label htmlFor="reg-confirm">Confirm Password</label>
                  <input
                    id="reg-confirm"
                    type="password"
                    placeholder="Repeat password"
                    {...register('confirmPassword')}
                  />
                  {errors.confirmPassword && (
                    <span style={{ color: '#fca5a5', fontSize: '0.78rem' }}>
                      {errors.confirmPassword.message}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="form-submit"
                disabled={isSubmitting}
                style={{ marginTop: '0.5rem', padding: '0.85rem' }}
              >
                {isSubmitting ? 'Creating Account…' : 'Create Account'}
              </button>
            </form>

            <p style={{ marginTop: '1.4rem', fontSize: '0.88rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
              Already have an account?{' '}
              <Link href="/login" style={{ color: 'var(--highlight)', fontWeight: 600 }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
