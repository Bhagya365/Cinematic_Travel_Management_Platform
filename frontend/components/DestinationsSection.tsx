'use client';

import { resolveMediaUrl } from '@/lib/api';
import Link from 'next/link';
import { useMemo, useState } from 'react';

export interface DestinationCardItem {
  id: string;
  slug: string;
  name: string;
  country: string;
  description: string;
  mainImage: string;
}

export const DEFAULT_DESTINATIONS: DestinationCardItem[] = [
  {
    id: '1',
    slug: 'sri-lanka',
    name: 'Sri Lanka',
    country: 'Sri Lanka',
    description:
      'Beautiful beaches, wildlife, mountains, and rich cultural heritage await you on this island paradise.',
    mainImage: '/assets/images/destinations/sri-lanka.jpg',
  },
  {
    id: '2',
    slug: 'maldives',
    name: 'Maldives',
    country: 'Maldives',
    description:
      'Crystal-clear lagoons, overwater bungalows, and pristine white sand tropical island escapes.',
    mainImage: '/assets/images/destinations/maldives.jpg',
  },
  {
    id: '3',
    slug: 'bali',
    name: 'Bali',
    country: 'Indonesia',
    description:
      'Stunning beaches, ancient temples, terraced rice paddies, and vibrant natural beauty.',
    mainImage: '/assets/images/destinations/bali.jpg',
  },
  {
    id: '4',
    slug: 'switzerland',
    name: 'Switzerland',
    country: 'Switzerland',
    description:
      'Spectacular Alpine mountains, pristine lakes, and charming picturesque villages to explore.',
    mainImage: '/assets/images/destinations/switzerland.jpg',
  },
  {
    id: '5',
    slug: 'dubai',
    name: 'Dubai',
    country: 'United Arab Emirates',
    description:
      'Modern architecture, luxury experiences, golden deserts, and world-class shopping and dining.',
    mainImage: '/assets/images/destinations/dubai.jpg',
  },
  {
    id: '6',
    slug: 'paris',
    name: 'Paris',
    country: 'France',
    description:
      'Iconic landmarks, beautiful boulevards, world-class cuisine, and the most romantic city on earth.',
    mainImage: '/assets/images/destinations/paris.jpg',
  },
];

export function DestinationsSection({
  destinations = DEFAULT_DESTINATIONS,
}: {
  destinations?: DestinationCardItem[];
}) {
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('');

  const countries = useMemo(() => {
    const set = new Set<string>();
    destinations.forEach((d) => {
      if (d.country) set.add(d.country);
    });
    return Array.from(set).sort();
  }, [destinations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return destinations.filter((d) => {
      const matchesCountry = !countryFilter || d.country === countryFilter;
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q);
      return matchesCountry && matchesQuery;
    });
  }, [destinations, search, countryFilter]);

  return (
    <section id="destinations" className="section" aria-label="Destinations section">
      <div className="section-inner">
        <div className="destinations-header">
          <div className="reveal">
            <div className="section-label" aria-hidden="true">
              03 — Destinations
            </div>
            <h2 className="section-heading">EXPLORE THE WORLD</h2>
            <p className="section-subheading">Find Your Next Dream Destination.</p>
            <p className="section-desc">
              Discover incredible destinations, breathtaking landscapes, and unforgettable
              experiences. Wherever your dreams take you, we are here to help you explore.
            </p>
          </div>
        </div>

        <div className="ct-dest-filter" role="search" aria-label="Filter destinations">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search destinations or experiences..."
            aria-label="Search destinations"
          />
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            aria-label="Filter by country"
          >
            <option value="">All Countries</option>
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="ct-glass" style={{ textAlign: 'center', maxWidth: 520, margin: '0 auto' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              No destinations matched your current search filter.
            </p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSearch('');
                setCountryFilter('');
              }}
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="destinations-grid" role="list">
            {filtered.map((dest, idx) => (
              <article
                key={dest.id}
                className={`dest-card reveal visible delay-${(idx % 6) + 1}`}
                role="listitem"
                aria-label={`${dest.name} destination`}
              >
                <img
                  src={resolveMediaUrl(dest.mainImage)}
                  alt={`${dest.name} — ${dest.description}`}
                  loading="lazy"
                />
                <div className="dest-overlay" aria-hidden="true" />
                <div className="dest-info">
                  <div className="dest-num" aria-hidden="true">
                    {String(idx + 1).padStart(2, '0')} · {dest.country}
                  </div>
                  <h3 className="dest-name">{dest.name}</h3>
                  <p className="dest-desc">{dest.description}</p>
                  <Link
                    href={`/destinations/${dest.slug}`}
                    className="dest-btn"
                    aria-label={`Explore ${dest.name}`}
                  >
                    Explore More
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
