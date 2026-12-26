'use client';

import { extractApiError } from '@/lib/api';
import { adminService } from '@/services/travel.service';
import type { BookingStatus, InquiryStatus, ReviewStatus } from '@/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

export function AdminBookingsPanel({
  onFeedback,
}: {
  onFeedback: (msg: { type: 'success' | 'error'; text: string }) => void;
}) {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [search, setSearch] = useState('');

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['admin-bookings', statusFilter, search],
    queryFn: () =>
      adminService.getBookings({
        status: (statusFilter || undefined) as BookingStatus | undefined,
        search: search || undefined,
      }),
  });

  return (
    <div className="ct-glass">
      <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Booking Management</h2>
      <div className="form-row" style={{ marginBottom: '1rem' }}>
        <div className="form-group">
          <label>Search Reference / Customer / Package</label>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" />
        </div>
        <div className="form-group">
          <label>Status Filter</label>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <p>Loading bookings…</p>
      ) : (
        <div className="ct-table-wrap">
          <table className="ct-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Package</th>
                <th>Travel Date</th>
                <th>Total</th>
                <th>Status / Payment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td style={{ color: 'var(--highlight)', fontWeight: 700 }}>{b.bookingReference}</td>
                  <td>
                    {b.customer?.fullName}
                    <div style={{ fontSize: '0.78rem' }}>{b.customer?.email}</div>
                  </td>
                  <td>
                    {b.package?.title} ({b.travellerCount} pax)
                  </td>
                  <td>{b.travelDate.slice(0, 10)}</td>
                  <td>${Number(b.totalAmount).toLocaleString()}</td>
                  <td>
                    <div>{b.status}</div>
                    <div style={{ fontSize: '0.76rem' }}>Pay: {b.paymentStatus}</div>
                    {b.cancellationRequested && b.status !== 'CANCELLED' && (
                      <span className="ct-badge ct-badge-warning">Cancel Req</span>
                    )}
                  </td>
                  <td>
                    <select
                      aria-label={`Update status for ${b.bookingReference}`}
                      value={b.status}
                      onChange={async (e) => {
                        try {
                          await adminService.updateBookingStatus(b.id, e.target.value as BookingStatus);
                          queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
                          queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
                          onFeedback({ type: 'success', text: `Booking ${b.bookingReference} updated.` });
                        } catch (err) {
                          onFeedback({ type: 'error', text: extractApiError(err) });
                        }
                      }}
                      style={{
                        background: 'rgba(5, 11, 24, 0.7)',
                        border: '1px solid var(--glass-border)',
                        color: 'var(--text-main)',
                        padding: '0.4rem 0.6rem',
                        borderRadius: 6,
                      }}
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminUsersPanel({
  onFeedback,
}: {
  onFeedback: (msg: { type: 'success' | 'error'; text: string }) => void;
}) {
  const queryClient = useQueryClient();
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => adminService.getUsers(),
  });

  return (
    <div className="ct-glass">
      <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Customer &amp; User Management</h2>
      {isLoading ? (
        <p>Loading users…</p>
      ) : (
        <div className="ct-table-wrap">
          <table className="ct-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Bookings</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td style={{ color: 'var(--text-main)', fontWeight: 600 }}>{u.fullName}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u._count.bookings}</td>
                  <td>
                    <span className={`ct-badge ${u.isActive ? 'ct-badge-success' : 'ct-badge-danger'}`}>
                      {u.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={async () => {
                        try {
                          await adminService.updateUserStatus(u.id, !u.isActive);
                          queryClient.invalidateQueries({ queryKey: ['admin-users'] });
                          onFeedback({ type: 'success', text: 'User account status updated.' });
                        } catch (err) {
                          onFeedback({ type: 'error', text: extractApiError(err) });
                        }
                      }}
                    >
                      {u.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminPaymentsPanel() {
  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: () => adminService.getPayments(),
  });

  return (
    <div className="ct-glass">
      <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Payment Transactions</h2>
      {isLoading ? (
        <p>Loading payments…</p>
      ) : (
        <div className="ct-table-wrap">
          <table className="ct-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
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
                  <td>{p.customer?.fullName}</td>
                  <td>{p.booking?.bookingReference}</td>
                  <td>{p.provider}</td>
                  <td>${Number(p.amount).toLocaleString()} {p.currency}</td>
                  <td>{p.status}</td>
                  <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminInquiriesPanel({
  onFeedback,
}: {
  onFeedback: (msg: { type: 'success' | 'error'; text: string }) => void;
}) {
  const queryClient = useQueryClient();
  const { data: inquiries = [], isLoading } = useQuery({
    queryKey: ['admin-inquiries'],
    queryFn: () => adminService.getInquiries(),
  });

  return (
    <div className="ct-glass">
      <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Customer Inquiries</h2>
      {isLoading ? (
        <p>Loading inquiries…</p>
      ) : (
        <div className="ct-table-wrap">
          <table className="ct-table">
            <thead>
              <tr>
                <th>Sender</th>
                <th>Destination</th>
                <th>Message</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inq) => (
                <tr key={inq.id}>
                  <td>
                    <strong style={{ color: 'var(--text-main)' }}>{inq.fullName}</strong>
                    <div style={{ fontSize: '0.78rem' }}>{inq.email} {inq.phone ? `· ${inq.phone}` : ''}</div>
                  </td>
                  <td>{inq.preferredDestination || '—'}</td>
                  <td style={{ maxWidth: 320 }}>{inq.message}</td>
                  <td>{inq.status}</td>
                  <td>
                    <select
                      value={inq.status}
                      onChange={async (e) => {
                        try {
                          await adminService.updateInquiry(inq.id, {
                            status: e.target.value as InquiryStatus,
                          });
                          queryClient.invalidateQueries({ queryKey: ['admin-inquiries'] });
                          onFeedback({ type: 'success', text: 'Inquiry status updated.' });
                        } catch (err) {
                          onFeedback({ type: 'error', text: extractApiError(err) });
                        }
                      }}
                      style={{
                        background: 'rgba(5, 11, 24, 0.7)',
                        border: '1px solid var(--glass-border)',
                        color: 'var(--text-main)',
                        padding: '0.4rem 0.6rem',
                        borderRadius: 6,
                      }}
                    >
                      <option value="NEW">NEW</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                      <option value="SPAM">SPAM</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AdminReviewsPanel({
  onFeedback,
}: {
  onFeedback: (msg: { type: 'success' | 'error'; text: string }) => void;
}) {
  const queryClient = useQueryClient();
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: () => adminService.getReviews(),
  });

  return (
    <div className="ct-glass">
      <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Review Moderation</h2>
      {isLoading ? (
        <p>Loading reviews…</p>
      ) : (
        <div className="ct-table-wrap">
          <table className="ct-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Package</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Status</th>
                <th>Moderate</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td>{r.customer?.fullName}</td>
                  <td>{r.package?.title}</td>
                  <td style={{ color: 'var(--accent)' }}>{'★'.repeat(r.rating)}</td>
                  <td style={{ maxWidth: 300 }}>{r.comment}</td>
                  <td>{r.status}</td>
                  <td style={{ display: 'flex', gap: '0.4rem' }}>
                    {(['APPROVED', 'REJECTED'] as ReviewStatus[]).map((status) => (
                      <button
                        key={status}
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={async () => {
                          try {
                            await adminService.moderateReview(r.id, { status });
                            queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
                            queryClient.invalidateQueries({ queryKey: ['reviews-public'] });
                            onFeedback({ type: 'success', text: `Review marked ${status}.` });
                          } catch (err) {
                            onFeedback({ type: 'error', text: extractApiError(err) });
                          }
                        }}
                      >
                        {status === 'APPROVED' ? 'Approve' : 'Reject'}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
