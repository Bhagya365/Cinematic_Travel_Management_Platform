'use client';

import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { ScrollProgressAndVideo } from '@/components/ScrollProgressAndVideo';
import { useAuth } from '@/hooks/useAuth';
import { extractApiError, resolveMediaUrl } from '@/lib/api';
import { bookingService, travelService } from '@/services/travel.service';
import type { Booking } from '@/types';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface TravellerFormItem {
  fullName: string;
  email: string;
  phone: string;
  age: string;
  passportNumber: string;
  nationality: string;
  specialRequests: string;
}

export default function PackageDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const router = useRouter();
  const { user } = useAuth();

  const { data: pkg, isLoading, error } = useQuery({
    queryKey: ['package', slug],
    queryFn: () => travelService.getPackage(slug),
    enabled: Boolean(slug),
  });

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedDate, setSelectedDate] = useState('');
  const [travellerCount, setTravellerCount] = useState(1);
  const [travellers, setTravellers] = useState<TravellerFormItem[]>([
    { fullName: '', email: '', phone: '', age: '', passportNumber: '', nationality: '', specialRequests: '' },
  ]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (pkg?.availabilities && pkg.availabilities.length > 0 && !selectedDate) {
      const firstOpen = pkg.availabilities.find(
        (a) => a.isAvailable && a.totalCapacity - a.bookedCount > 0,
      );
      if (firstOpen) {
        setSelectedDate(firstOpen.travelDate.slice(0, 10));
      }
    }
  }, [pkg, selectedDate]);

  useEffect(() => {
    setTravellers((prev) => {
      const next: TravellerFormItem[] = [];
      for (let i = 0; i < travellerCount; i += 1) {
        next.push(
          prev[i] || {
            fullName: i === 0 && user ? user.fullName : '',
            email: i === 0 && user ? user.email : '',
            phone: i === 0 && user?.phone ? user.phone : '',
            age: '',
            passportNumber: '',
            nationality: '',
            specialRequests: '',
          },
        );
      }
      return next;
    });
  }, [travellerCount, user]);

  function updateTraveller(index: number, field: keyof TravellerFormItem, value: string) {
    setTravellers((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)),
    );
  }

  const selectedAvailability = pkg?.availabilities?.find(
    (a) => a.travelDate.slice(0, 10) === selectedDate,
  );
  const remainingSpots = selectedAvailability
    ? selectedAvailability.totalCapacity - selectedAvailability.bookedCount
    : pkg?.maxTravellers || 0;
  const totalAmount = pkg ? Number(pkg.price) * travellerCount : 0;

  async function submitBooking() {
    if (!pkg) return;
    setBookingError(null);
    if (!user) {
      router.push('/login');
      return;
    }
    if (!selectedDate) {
      setBookingError('Please select a travel date.');
      return;
    }
    for (let i = 0; i < travellers.length; i += 1) {
      if (travellers[i].fullName.trim().length < 2) {
        setBookingError(`Please enter full name for Traveller ${i + 1}.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const booking = await bookingService.createBooking({
        packageId: pkg.id,
        travelDate: selectedDate,
        travellerCount,
        travellers: travellers.map((t) => ({
          fullName: t.fullName.trim(),
          email: t.email.trim() || undefined,
          phone: t.phone.trim() || undefined,
          age: t.age ? Number(t.age) : undefined,
          passportNumber: t.passportNumber.trim() || undefined,
          nationality: t.nationality.trim() || undefined,
          specialRequests: t.specialRequests.trim() || undefined,
        })),
        notes: notes.trim() || undefined,
      });
      setCreatedBooking(booking);
    } catch (err) {
      setBookingError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <ScrollProgressAndVideo />
      <Navbar />
      <main className="ct-page">
        <div className="ct-container">
          <div style={{ marginBottom: '1.5rem' }}>
            <Link href="/packages" className="btn btn-outline btn-sm">
              <i className="fas fa-arrow-left" aria-hidden="true" /> Back to Packages
            </Link>
          </div>

          {isLoading && <div className="ct-glass">Loading travel package…</div>}
          {error && <div className="ct-alert ct-alert-error">{extractApiError(error)}</div>}

          {pkg && (
            <div className="ct-grid-2" style={{ alignItems: 'start' }}>
              <div>
                <div className="ct-glass" style={{ marginBottom: '1.5rem' }}>
                  <div
                    style={{
                      height: 300,
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      marginBottom: '1.4rem',
                      border: '1px solid var(--glass-border)',
                    }}
                  >
                    <img
                      src={resolveMediaUrl(
                        pkg.images?.[0]?.url || pkg.destination?.mainImage,
                      )}
                      alt={pkg.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.8rem' }}>
                    <span className="ct-badge">{pkg.destination?.name}</span>
                    <span className="ct-badge">{pkg.durationLabel}</span>
                    <span className="ct-badge">Max {pkg.maxTravellers} Travellers</span>
                  </div>
                  <h1 className="section-heading" style={{ fontSize: '1.9rem' }}>
                    {pkg.title}
                  </h1>
                  <p style={{ color: 'var(--highlight)', fontSize: '1.3rem', fontWeight: 700, marginBottom: '1rem' }}>
                    ${Number(pkg.price).toLocaleString()} <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--text-secondary)' }}>per traveller</span>
                  </p>
                  <p className="section-desc" style={{ marginBottom: '1.4rem' }}>
                    {pkg.fullDescription}
                  </p>

                  <div className="ct-grid-2">
                    <div>
                      <h3 style={{ color: 'var(--accent)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '0.6rem' }}>
                        Included Services
                      </h3>
                      <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        {pkg.includedServices.map((s) => (
                          <li key={s} style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                            <i className="fas fa-check" style={{ color: '#6ee7b7', marginRight: '0.5rem' }} />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 style={{ color: 'var(--accent)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '0.6rem' }}>
                        Excluded Services
                      </h3>
                      <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        {pkg.excludedServices.map((s) => (
                          <li key={s} style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                            <i className="fas fa-times" style={{ color: '#fca5a5', marginRight: '0.5rem' }} />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {pkg.reviews && pkg.reviews.length > 0 && (
                  <div className="ct-glass">
                    <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>
                      Verified Guest Reviews ({pkg.reviews.length})
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {pkg.reviews.map((r) => (
                        <div
                          key={r.id}
                          style={{
                            padding: '1rem',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(5, 11, 24, 0.45)',
                            border: '1px solid var(--glass-border)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                            <strong>{r.customer?.fullName || 'Traveller'}</strong>
                            <span style={{ color: 'var(--accent)' }}>{'★'.repeat(r.rating)}</span>
                          </div>
                          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{r.comment}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="ct-glass">
                <div className="section-label">Reserve Your Journey</div>
                <h2 className="section-heading" style={{ fontSize: '1.45rem', marginBottom: '1rem' }}>
                  BOOK THIS PACKAGE
                </h2>

                {createdBooking ? (
                  <div>
                    <div className="ct-alert ct-alert-success">
                      Booking <strong>{createdBooking.bookingReference}</strong> submitted! Status:{' '}
                      <strong>{createdBooking.status}</strong> (Payment: {createdBooking.paymentStatus}).
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.2rem' }}>
                      Total Amount: <strong style={{ color: 'var(--highlight)' }}>${Number(createdBooking.totalAmount).toLocaleString()}</strong> for {createdBooking.travellerCount} traveller(s).
                    </p>
                    <Link href="/profile" className="btn btn-primary">
                      Go to My Bookings &amp; Payment
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="ct-step-pills">
                      <span className={`ct-step-pill${step === 1 ? ' active' : ''}`}>1. Date &amp; Travellers</span>
                      <span className={`ct-step-pill${step === 2 ? ' active' : ''}`}>2. Traveller Details</span>
                      <span className={`ct-step-pill${step === 3 ? ' active' : ''}`}>3. Review &amp; Submit</span>
                    </div>

                    {!user && (
                      <div className="ct-alert ct-alert-info">
                        Please <Link href="/login" style={{ textDecoration: 'underline', fontWeight: 700 }}>sign in</Link> or{' '}
                        <Link href="/register" style={{ textDecoration: 'underline', fontWeight: 700 }}>create an account</Link> to submit your reservation.
                      </div>
                    )}

                    {bookingError && (
                      <div className="ct-alert ct-alert-error" role="alert">
                        {bookingError}
                      </div>
                    )}

                    {step === 1 && (
                      <div>
                        <div className="form-group">
                          <label htmlFor="book-date">Available Travel Date</label>
                          {pkg.availabilities && pkg.availabilities.length > 0 ? (
                            <select
                              id="book-date"
                              value={selectedDate}
                              onChange={(e) => setSelectedDate(e.target.value)}
                            >
                              {pkg.availabilities.map((a) => {
                                const rem = a.totalCapacity - a.bookedCount;
                                const dateStr = a.travelDate.slice(0, 10);
                                return (
                                  <option key={a.id} value={dateStr} disabled={!a.isAvailable || rem <= 0}>
                                    {dateStr} — {rem > 0 ? `${rem} spots left` : 'Sold out'}
                                  </option>
                                );
                              })}
                            </select>
                          ) : (
                            <input
                              id="book-date"
                              type="date"
                              value={selectedDate}
                              onChange={(e) => setSelectedDate(e.target.value)}
                            />
                          )}
                        </div>

                        <div className="form-group">
                          <label htmlFor="book-count">Number of Travellers (Max {Math.min(pkg.maxTravellers, remainingSpots || pkg.maxTravellers)})</label>
                          <input
                            id="book-count"
                            type="number"
                            min={1}
                            max={Math.max(1, Math.min(pkg.maxTravellers, remainingSpots || pkg.maxTravellers))}
                            value={travellerCount}
                            onChange={(e) => setTravellerCount(Math.max(1, Number(e.target.value) || 1))}
                          />
                        </div>

                        <div
                          style={{
                            padding: '1rem',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(5, 11, 24, 0.45)',
                            border: '1px solid var(--glass-border)',
                            marginBottom: '1.2rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span>Estimated Total</span>
                          <strong style={{ color: 'var(--highlight)', fontSize: '1.15rem' }}>
                            ${totalAmount.toLocaleString()}
                          </strong>
                        </div>

                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => {
                            if (!selectedDate) {
                              setBookingError('Please select a travel date.');
                              return;
                            }
                            setBookingError(null);
                            setStep(2);
                          }}
                        >
                          Continue to Traveller Details
                        </button>
                      </div>
                    )}

                    {step === 2 && (
                      <div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.2rem' }}>
                          {travellers.map((t, idx) => (
                            <div
                              key={idx}
                              style={{
                                padding: '1rem',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px solid var(--glass-border)',
                                background: 'rgba(5, 11, 24, 0.4)',
                              }}
                            >
                              <h4 style={{ fontSize: '0.85rem', color: 'var(--accent)', marginBottom: '0.7rem' }}>
                                Traveller {idx + 1}
                              </h4>
                              <div className="form-row">
                                <div className="form-group">
                                  <label>Full Name *</label>
                                  <input
                                    type="text"
                                    value={t.fullName}
                                    onChange={(e) => updateTraveller(idx, 'fullName', e.target.value)}
                                    placeholder="Full legal name"
                                  />
                                </div>
                                <div className="form-group">
                                  <label>Email</label>
                                  <input
                                    type="email"
                                    value={t.email}
                                    onChange={(e) => updateTraveller(idx, 'email', e.target.value)}
                                    placeholder="Optional"
                                  />
                                </div>
                              </div>
                              <div className="form-row">
                                <div className="form-group">
                                  <label>Age</label>
                                  <input
                                    type="number"
                                    min={0}
                                    value={t.age}
                                    onChange={(e) => updateTraveller(idx, 'age', e.target.value)}
                                    placeholder="Age"
                                  />
                                </div>
                                <div className="form-group">
                                  <label>Nationality</label>
                                  <input
                                    type="text"
                                    value={t.nationality}
                                    onChange={(e) => updateTraveller(idx, 'nationality', e.target.value)}
                                    placeholder="Optional"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="form-group">
                          <label htmlFor="book-notes">Special Requests / Notes</label>
                          <textarea
                            id="book-notes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Dietary requirements, room preferences, airport pickup notes…"
                          />
                        </div>

                        <div style={{ display: 'flex', gap: '0.8rem' }}>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setStep(1)}>
                            Back
                          </button>
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => setStep(3)}>
                            Review Booking
                          </button>
                        </div>
                      </div>
                    )}

                    {step === 3 && (
                      <div>
                        <div
                          style={{
                            padding: '1.1rem',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(5, 11, 24, 0.5)',
                            border: '1px solid var(--glass-border)',
                            marginBottom: '1.2rem',
                            fontSize: '0.9rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.5rem',
                          }}
                        >
                          <div><strong>Package:</strong> {pkg.title}</div>
                          <div><strong>Travel Date:</strong> {selectedDate}</div>
                          <div><strong>Travellers:</strong> {travellerCount} ({travellers.map((t) => t.fullName || 'Unnamed').join(', ')})</div>
                          <div><strong>Total Amount:</strong> <span style={{ color: 'var(--highlight)', fontWeight: 700 }}>${totalAmount.toLocaleString()}</span></div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.8rem' }}>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setStep(2)}>
                            Back
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary"
                            disabled={submitting}
                            onClick={submitBooking}
                          >
                            {submitting ? 'Submitting Booking…' : 'Confirm & Submit Booking'}
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
