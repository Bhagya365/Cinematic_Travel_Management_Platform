'use client';

import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { ScrollProgressAndVideo } from '@/components/ScrollProgressAndVideo';
import { useAuth } from '@/hooks/useAuth';
import { extractApiError } from '@/lib/api';
import { bookingService, travelService, userService } from '@/services/travel.service';
import type { PaymentProvider } from '@/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type ProfileTab = 'bookings' | 'payments' | 'notifications' | 'account';

function statusBadgeClass(status: string) {
  if (status === 'CONFIRMED' || status === 'COMPLETED' || status === 'SUCCESS' || status === 'APPROVED') {
    return 'ct-badge ct-badge-success';
  }
  if (status === 'CANCELLED' || status === 'FAILED' || status === 'REJECTED') {
    return 'ct-badge ct-badge-danger';
  }
  return 'ct-badge ct-badge-warning';
}

export default function ProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, loading, refreshUser, logout } = useAuth();

  const [tab, setTab] = useState<ProfileTab>('bookings');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(
    null,
  );
  const [providerByBooking, setProviderByBooking] = useState<Record<string, PaymentProvider>>({});
  const [reviewDraft, setReviewDraft] = useState<{ bookingId: string; rating: number; comment: string } | null>(
    null,
  );

  // Account edit states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone || '');
    }
  }, [loading, user, router]);

  const { data: bookings = [], isLoading: loadingBookings } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => bookingService.getMyBookings(),
    enabled: Boolean(user),
  });

  const { data: payments = [], isLoading: loadingPayments } = useQuery({
    queryKey: ['my-payments'],
    queryFn: () => bookingService.getMyPayments(),
    enabled: Boolean(user),
  });

  const { data: notifications = [] } = useQuery({
    queryKey: ['my-notifications'],
    queryFn: () => userService.getNotifications(),
    enabled: Boolean(user),
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  async function handleCheckout(bookingId: string) {
    setFeedback(null);
    const provider = providerByBooking[bookingId] || 'STRIPE';
    try {
      const res = await bookingService.createPaymentCheckout(bookingId, provider);
      queryClient.invalidateQueries({ queryKey: ['my-payments'] });
      if (res.configured && res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
        return;
      }
      if (res.configured && res.sandboxUrl && res.formParams) {
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = res.sandboxUrl;
        Object.entries(res.formParams).forEach(([k, v]) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = k;
          input.value = String(v);
          form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
        return;
      }
      setFeedback({
        type: 'info',
        text:
          res.message ||
          `Payment record ${res.payment.transactionRef} created in PENDING state. Gateway webhook verification is required to confirm payment.`,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: extractApiError(err) });
    }
  }

  async function handleCancelBooking(bookingId: string) {
    setFeedback(null);
    try {
      await bookingService.cancelBooking(bookingId, 'Customer requested cancellation');
      await queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      await queryClient.invalidateQueries({ queryKey: ['my-notifications'] });
      setFeedback({ type: 'success', text: 'Booking cancellation updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: extractApiError(err) });
    }
  }

  async function handleSubmitReview() {
    if (!reviewDraft) return;
    setFeedback(null);
    try {
      await travelService.submitReview(reviewDraft);
      setReviewDraft(null);
      await queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      setFeedback({
        type: 'success',
        text: 'Thank you! Your review has been submitted for moderation.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: extractApiError(err) });
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      await userService.updateProfile({ fullName, phone });
      await refreshUser();
      setFeedback({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setFeedback({ type: 'error', text: extractApiError(err) });
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await userService.changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setFeedback({ type: 'success', text: res.message });
    } catch (err) {
      setFeedback({ type: 'error', text: extractApiError(err) });
    }
  }

  if (loading || !user) {
    return (
      <>
        <ScrollProgressAndVideo />
        <Navbar />
        <main className="ct-page">
          <div className="ct-container ct-glass">Loading your dashboard…</div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <ScrollProgressAndVideo />
      <Navbar />
      <main className="ct-page">
        <div className="ct-container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.8rem',
            }}
          >
            <div>
              <div className="section-label">Customer Dashboard</div>
              <h1 className="section-heading" style={{ fontSize: '2rem', marginBottom: 0 }}>
                WELCOME, {user.fullName.toUpperCase()}
              </h1>
            </div>
            <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
              <Link href="/packages" className="btn btn-primary btn-sm">
                Explore Packages
              </Link>
              {user.role === 'ADMIN' && (
                <Link href="/admin" className="btn btn-outline btn-sm">
                  Admin Dashboard
                </Link>
              )}
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={async () => {
                  await logout();
                  router.push('/');
                }}
              >
                Logout
              </button>
            </div>
          </div>

          <div className="ct-tabs">
            <button
              type="button"
              className={`ct-tab${tab === 'bookings' ? ' active' : ''}`}
              onClick={() => setTab('bookings')}
            >
              My Bookings ({bookings.length})
            </button>
            <button
              type="button"
              className={`ct-tab${tab === 'payments' ? ' active' : ''}`}
              onClick={() => setTab('payments')}
            >
              Payments ({payments.length})
            </button>
            <button
              type="button"
              className={`ct-tab${tab === 'notifications' ? ' active' : ''}`}
              onClick={() => setTab('notifications')}
            >
              Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
            </button>
            <button
              type="button"
              className={`ct-tab${tab === 'account' ? ' active' : ''}`}
              onClick={() => setTab('account')}
            >
              Profile &amp; Password
            </button>
          </div>

          {feedback && (
            <div className={`ct-alert ct-alert-${feedback.type}`} role="status">
              {feedback.text}
            </div>
          )}

          {tab === 'bookings' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              {loadingBookings && <div className="ct-glass">Loading bookings…</div>}
              {!loadingBookings && bookings.length === 0 && (
                <div className="ct-glass">
                  You have no bookings yet.{' '}
                  <Link href="/packages" style={{ color: 'var(--highlight)' }}>
                    Browse travel packages
                  </Link>{' '}
                  to plan your first trip!
                </div>
              )}

              {bookings.map((b) => (
                <div className="ct-glass" key={b.id}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '1rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 700 }}>
                        {b.bookingReference} · Travel Date: {b.travelDate.slice(0, 10)}
                      </div>
                      <h2 style={{ fontSize: '1.2rem' }}>
                        {b.package?.title || 'Travel Package'}
                      </h2>
                      <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                        {b.travellerCount} Traveller(s) · Total:{' '}
                        <strong style={{ color: 'var(--highlight)' }}>
                          ${Number(b.totalAmount).toLocaleString()}
                        </strong>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                      <span className={statusBadgeClass(b.status)}>Booking: {b.status}</span>
                      <span className={statusBadgeClass(b.paymentStatus)}>
                        Payment: {b.paymentStatus}
                      </span>
                      {b.cancellationRequested && b.status !== 'CANCELLED' && (
                        <span className="ct-badge ct-badge-warning">Cancellation Requested</span>
                      )}
                    </div>
                  </div>

                  {b.travellers && b.travellers.length > 0 && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                      <strong>Travellers:</strong> {b.travellers.map((t) => t.fullName).join(', ')}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    {b.status !== 'CANCELLED' && b.paymentStatus !== 'SUCCESS' && (
                      <>
                        <select
                          aria-label="Payment gateway"
                          value={providerByBooking[b.id] || 'STRIPE'}
                          onChange={(e) =>
                            setProviderByBooking((prev) => ({
                              ...prev,
                              [b.id]: e.target.value as PaymentProvider,
                            }))
                          }
                          style={{
                            background: 'rgba(5, 11, 24, 0.7)',
                            border: '1px solid var(--glass-border)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '0.5rem 0.9rem',
                            color: 'var(--text-main)',
                          }}
                        >
                          <option value="STRIPE">Stripe (Sandbox)</option>
                          <option value="PAYHERE">PayHere (Sandbox)</option>
                        </select>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleCheckout(b.id)}
                        >
                          Proceed to Payment
                        </button>
                      </>
                    )}

                    {b.status !== 'CANCELLED' && b.status !== 'COMPLETED' && !b.cancellationRequested && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleCancelBooking(b.id)}
                      >
                        Cancel Booking
                      </button>
                    )}

                    {b.status === 'COMPLETED' && !b.review && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => setReviewDraft({ bookingId: b.id, rating: 5, comment: '' })}
                      >
                        Write a Review
                      </button>
                    )}

                    {b.review && (
                      <span className="ct-badge">
                        Reviewed ({b.review.rating}★ · {b.review.status})
                      </span>
                    )}
                  </div>

                  {reviewDraft?.bookingId === b.id && (
                    <div
                      style={{
                        marginTop: '1.2rem',
                        paddingTop: '1.2rem',
                        borderTop: '1px solid var(--glass-border)',
                      }}
                    >
                      <h3 style={{ fontSize: '1rem', marginBottom: '0.7rem' }}>Share Your Experience</h3>
                      <div className="form-group">
                        <label>Rating (1 to 5)</label>
                        <select
                          value={reviewDraft.rating}
                          onChange={(e) =>
                            setReviewDraft({ ...reviewDraft, rating: Number(e.target.value) })
                          }
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                              {n} Star{n > 1 ? 's' : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Your Feedback</label>
                        <textarea
                          value={reviewDraft.comment}
                          onChange={(e) =>
                            setReviewDraft({ ...reviewDraft, comment: e.target.value })
                          }
                          placeholder="Tell future travellers about your experience…"
                        />
                      </div>
                      <div style={{ display: 'flex', gap: '0.7rem' }}>
                        <button type="button" className="btn btn-primary btn-sm" onClick={handleSubmitReview}>
                          Submit Review
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setReviewDraft(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'payments' && (
            <div className="ct-glass">
              <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Payment History</h2>
              {loadingPayments ? (
                <p>Loading payments…</p>
              ) : payments.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>No payment records yet.</p>
              ) : (
                <div className="ct-table-wrap">
                  <table className="ct-table">
                    <thead>
                      <tr>
                        <th>Reference</th>
                        <th>Booking</th>
                        <th>Provider</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((p) => (
                        <tr key={p.id}>
                          <td>{p.transactionRef || p.id.slice(0, 10)}</td>
                          <td>
                            {p.booking?.bookingReference} — {p.booking?.package?.title}
                          </td>
                          <td>{p.provider}</td>
                          <td>
                            ${Number(p.amount).toLocaleString()} {p.currency}
                          </td>
                          <td>
                            <span className={statusBadgeClass(p.status)}>{p.status}</span>
                          </td>
                          <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'notifications' && (
            <div className="ct-glass">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                }}
              >
                <h2 style={{ fontSize: '1.2rem' }}>Notifications</h2>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={async () => {
                      await userService.markAllNotificationsRead();
                      queryClient.invalidateQueries({ queryKey: ['my-notifications'] });
                    }}
                  >
                    Mark All Read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>No notifications yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      style={{
                        padding: '1rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--glass-border)',
                        background: n.isRead ? 'rgba(5, 11, 24, 0.35)' : 'rgba(108, 166, 217, 0.1)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        alignItems: 'center',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{n.title}</div>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                          {n.message}
                        </div>
                      </div>
                      {!n.isRead && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={async () => {
                            await userService.markNotificationRead(n.id);
                            queryClient.invalidateQueries({ queryKey: ['my-notifications'] });
                          }}
                        >
                          Read
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'account' && (
            <div className="ct-grid-2">
              <form className="ct-glass" onSubmit={handleSaveProfile}>
                <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Personal Details</h2>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input type="email" value={user.email} disabled />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Profile
                </button>
              </form>

              <form className="ct-glass" onSubmit={handleChangePassword}>
                <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Change Password</h2>
                <div className="form-group">
                  <label>Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  Update Password
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
