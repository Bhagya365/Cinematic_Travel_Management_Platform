'use client';

import {
  AdminDestinationsPanel,
  AdminPackagesPanel,
} from '@/components/admin/AdminCatalogPanels';
import {
  AdminContentPanel,
  AdminProfilePanel,
} from '@/components/admin/AdminContentAndProfilePanels';
import {
  AdminBookingsPanel,
  AdminInquiriesPanel,
  AdminPaymentsPanel,
  AdminReviewsPanel,
  AdminUsersPanel,
} from '@/components/admin/AdminOperationsPanels';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { ScrollProgressAndVideo } from '@/components/ScrollProgressAndVideo';
import { useAuth } from '@/hooks/useAuth';
import { adminService } from '@/services/travel.service';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type AdminSection =
  | 'overview'
  | 'destinations'
  | 'packages'
  | 'bookings'
  | 'users'
  | 'payments'
  | 'inquiries'
  | 'reviews'
  | 'content'
  | 'profile';

const ADMIN_NAV: Array<{ key: AdminSection; label: string; icon: string }> = [
  { key: 'overview', label: 'Overview', icon: 'fas fa-chart-line' },
  { key: 'destinations', label: 'Destinations', icon: 'fas fa-globe-asia' },
  { key: 'packages', label: 'Travel Packages', icon: 'fas fa-suitcase-rolling' },
  { key: 'bookings', label: 'Bookings', icon: 'fas fa-calendar-check' },
  { key: 'users', label: 'Customers', icon: 'fas fa-users' },
  { key: 'payments', label: 'Payments', icon: 'fas fa-credit-card' },
  { key: 'inquiries', label: 'Inquiries', icon: 'fas fa-envelope-open-text' },
  { key: 'reviews', label: 'Reviews', icon: 'fas fa-star' },
  { key: 'content', label: 'Website Content', icon: 'fas fa-sliders-h' },
  { key: 'profile', label: 'Admin Settings', icon: 'fas fa-user-shield' },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [section, setSection] = useState<AdminSection>('overview');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (user.role !== 'ADMIN') {
        router.replace('/profile');
      }
    }
  }, [loading, user, router]);

  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminService.getDashboard(),
    enabled: Boolean(user && user.role === 'ADMIN'),
  });

  if (loading || !user || user.role !== 'ADMIN') {
    return (
      <>
        <ScrollProgressAndVideo />
        <Navbar />
        <main className="ct-page">
          <div className="ct-container ct-glass">Verifying administrator session…</div>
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
              marginBottom: '1.5rem',
            }}
          >
            <div>
              <div className="section-label">Administration Console</div>
              <h1 className="section-heading" style={{ fontSize: '2rem', marginBottom: 0 }}>
                CINEMATIC TRAVELS ADMIN
              </h1>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={async () => {
                await logout();
                router.push('/login');
              }}
            >
              Sign Out
            </button>
          </div>

          {feedback && (
            <div className={`ct-alert ct-alert-${feedback.type}`} role="status">
              {feedback.text}
            </div>
          )}

          <div className="ct-admin-layout">
            <aside className="ct-glass ct-admin-sidebar" aria-label="Admin modules">
              {ADMIN_NAV.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`ct-admin-nav-btn${section === item.key ? ' active' : ''}`}
                  onClick={() => {
                    setFeedback(null);
                    setSection(item.key);
                  }}
                >
                  <i className={item.icon} aria-hidden="true" />
                  {item.label}
                </button>
              ))}
            </aside>

            <div>
              {section === 'overview' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {loadingStats || !stats ? (
                    <div className="ct-glass">Loading dashboard metrics…</div>
                  ) : (
                    <>
                      <div className="ct-grid-4">
                        <div className="ct-glass" style={{ padding: '1.3rem' }}>
                          <div style={{ fontSize: '0.74rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                            Customers
                          </div>
                          <div style={{ fontSize: '1.9rem', fontWeight: 700, color: 'var(--highlight)' }}>
                            {stats.totalCustomers}
                          </div>
                        </div>
                        <div className="ct-glass" style={{ padding: '1.3rem' }}>
                          <div style={{ fontSize: '0.74rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                            Destinations
                          </div>
                          <div style={{ fontSize: '1.9rem', fontWeight: 700, color: 'var(--highlight)' }}>
                            {stats.totalDestinations}
                          </div>
                        </div>
                        <div className="ct-glass" style={{ padding: '1.3rem' }}>
                          <div style={{ fontSize: '0.74rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                            Packages
                          </div>
                          <div style={{ fontSize: '1.9rem', fontWeight: 700, color: 'var(--highlight)' }}>
                            {stats.totalPackages}
                          </div>
                        </div>
                        <div className="ct-glass" style={{ padding: '1.3rem' }}>
                          <div style={{ fontSize: '0.74rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                            Total Bookings
                          </div>
                          <div style={{ fontSize: '1.9rem', fontWeight: 700, color: 'var(--highlight)' }}>
                            {stats.totalBookings}
                          </div>
                        </div>
                        <div className="ct-glass" style={{ padding: '1.3rem' }}>
                          <div style={{ fontSize: '0.74rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                            Pending Bookings
                          </div>
                          <div style={{ fontSize: '1.9rem', fontWeight: 700, color: '#fcd34d' }}>
                            {stats.pendingBookings}
                          </div>
                        </div>
                        <div className="ct-glass" style={{ padding: '1.3rem' }}>
                          <div style={{ fontSize: '0.74rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                            Confirmed Bookings
                          </div>
                          <div style={{ fontSize: '1.9rem', fontWeight: 700, color: '#6ee7b7' }}>
                            {stats.confirmedBookings}
                          </div>
                        </div>
                        <div className="ct-glass" style={{ padding: '1.3rem', gridColumn: 'span 2' }}>
                          <div style={{ fontSize: '0.74rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                            Successful Payments ({stats.totalSuccessfulPaymentsCount})
                          </div>
                          <div style={{ fontSize: '1.9rem', fontWeight: 700, color: '#6ee7b7' }}>
                            ${stats.totalSuccessfulPaymentsAmount.toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <div className="ct-grid-2">
                        <div className="ct-glass">
                          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.9rem' }}>Recent Bookings</h2>
                          {stats.recentBookings.length === 0 ? (
                            <p style={{ color: 'var(--text-secondary)' }}>No bookings yet.</p>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                              {stats.recentBookings.map((b) => (
                                <div
                                  key={b.id}
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    borderBottom: '1px solid rgba(108,166,217,0.12)',
                                    paddingBottom: '0.5rem',
                                    fontSize: '0.88rem',
                                  }}
                                >
                                  <div>
                                    <strong>{b.bookingReference}</strong> · {b.customer?.fullName}
                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                                      {b.package?.title}
                                    </div>
                                  </div>
                                  <span className="ct-badge">{b.status}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="ct-glass">
                          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.9rem' }}>Recent Inquiries</h2>
                          {stats.recentInquiries.length === 0 ? (
                            <p style={{ color: 'var(--text-secondary)' }}>No inquiries yet.</p>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                              {stats.recentInquiries.map((inq) => (
                                <div
                                  key={inq.id}
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    borderBottom: '1px solid rgba(108,166,217,0.12)',
                                    paddingBottom: '0.5rem',
                                    fontSize: '0.88rem',
                                  }}
                                >
                                  <div>
                                    <strong>{inq.fullName}</strong> ({inq.preferredDestination || 'General'})
                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                                      {inq.message.slice(0, 70)}…
                                    </div>
                                  </div>
                                  <span className="ct-badge">{inq.status}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {section === 'destinations' && <AdminDestinationsPanel onFeedback={setFeedback} />}
              {section === 'packages' && <AdminPackagesPanel onFeedback={setFeedback} />}
              {section === 'bookings' && <AdminBookingsPanel onFeedback={setFeedback} />}
              {section === 'users' && <AdminUsersPanel onFeedback={setFeedback} />}
              {section === 'payments' && <AdminPaymentsPanel />}
              {section === 'inquiries' && <AdminInquiriesPanel onFeedback={setFeedback} />}
              {section === 'reviews' && <AdminReviewsPanel onFeedback={setFeedback} />}
              {section === 'content' && <AdminContentPanel onFeedback={setFeedback} />}
              {section === 'profile' && <AdminProfilePanel onFeedback={setFeedback} />}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
