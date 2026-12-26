'use client';

import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { ScrollProgressAndVideo } from '@/components/ScrollProgressAndVideo';
import { extractApiError, resolveMediaUrl } from '@/lib/api';
import { travelService } from '@/services/travel.service';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';

function PackagesContent() {
  const searchParams = useSearchParams();
  const initialDestSlug = searchParams.get('destinationSlug') || '';

  const [search, setSearch] = useState('');
  const [destinationSlug, setDestinationSlug] = useState(initialDestSlug);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [maxDays, setMaxDays] = useState('');

  const { data: destinations } = useQuery({
    queryKey: ['destinations-public'],
    queryFn: () => travelService.getDestinations(),
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['packages', search, destinationSlug, minPrice, maxPrice, maxDays],
    queryFn: () =>
      travelService.getPackages({
        search: search || undefined,
        destinationSlug: destinationSlug || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        maxDays: maxDays ? Number(maxDays) : undefined,
        limit: 24,
      }),
  });

  const packages = data?.items || [];

  return (
    <div className="ct-container">
      <div className="section-label">Curated Journeys</div>
      <h1 className="section-heading" style={{ fontSize: '2.2rem' }}>
        EXPLORE TRAVEL PACKAGES
      </h1>
      <p className="section-desc" style={{ marginBottom: '2rem' }}>
        Search by destination, price range, or trip duration and reserve your departure online.
      </p>

      <div className="ct-glass" style={{ marginBottom: '2rem', padding: '1.4rem' }}>
        <div className="ct-filter-bar" style={{ marginBottom: 0 }}>
          <div className="form-group">
            <label htmlFor="pkg-search">Search</label>
            <input
              id="pkg-search"
              type="search"
              placeholder="Destination or package title…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="pkg-dest">Destination</label>
            <select
              id="pkg-dest"
              value={destinationSlug}
              onChange={(e) => setDestinationSlug(e.target.value)}
            >
              <option value="">All Destinations</option>
              {(destinations || []).map((d) => (
                <option key={d.id} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="pkg-min-price">Min Price ($)</label>
            <input
              id="pkg-min-price"
              type="number"
              min={0}
              placeholder="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="pkg-max-price">Max Price ($)</label>
            <input
              id="pkg-max-price"
              type="number"
              min={0}
              placeholder="5000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="pkg-max-days">Max Days</label>
            <input
              id="pkg-max-days"
              type="number"
              min={1}
              placeholder="14"
              value={maxDays}
              onChange={(e) => setMaxDays(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setSearch('');
              setDestinationSlug('');
              setMinPrice('');
              setMaxPrice('');
              setMaxDays('');
            }}
          >
            Reset
          </button>
        </div>
      </div>

      {isLoading && <div className="ct-glass">Loading travel packages…</div>}

      {error && <div className="ct-alert ct-alert-error">{extractApiError(error)}</div>}

      {!isLoading && !error && packages.length === 0 && (
        <div className="ct-glass" style={{ textAlign: 'center' }}>
          No travel packages matched your filter criteria.
        </div>
      )}

      <div className="ct-grid-3">
        {packages.map((pkg) => {
          const cover = pkg.images?.[0]?.url || '/assets/images/about/about-1.jpg';
          return (
            <article className="ct-card" key={pkg.id}>
              <div style={{ height: 210, overflow: 'hidden', position: 'relative' }}>
                <img
                  src={resolveMediaUrl(cover)}
                  alt={pkg.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                {pkg.isFeatured && (
                  <span
                    className="ct-badge"
                    style={{ position: 'absolute', top: '0.9rem', left: '0.9rem' }}
                  >
                    Featured
                  </span>
                )}
              </div>
              <div style={{ padding: '1.4rem' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.5rem',
                  }}
                >
                  <span style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 600 }}>
                    {pkg.destination?.name} · {pkg.durationLabel}
                  </span>
                  <strong style={{ color: 'var(--highlight)', fontSize: '1.15rem' }}>
                    ${Number(pkg.price).toLocaleString()}
                  </strong>
                </div>
                <h2 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{pkg.title}</h2>
                <p
                  style={{
                    color: 'var(--text-secondary)',
                    fontSize: '0.88rem',
                    marginBottom: '1.1rem',
                  }}
                >
                  {pkg.shortDescription}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Max {pkg.maxTravellers} travellers
                  </span>
                  <Link href={`/packages/${pkg.slug}`} className="btn btn-primary btn-sm">
                    View &amp; Book
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default function PackagesPage() {
  return (
    <>
      <ScrollProgressAndVideo />
      <Navbar />
      <main className="ct-page">
        <Suspense fallback={<div className="ct-container ct-glass">Loading packages…</div>}>
          <PackagesContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
