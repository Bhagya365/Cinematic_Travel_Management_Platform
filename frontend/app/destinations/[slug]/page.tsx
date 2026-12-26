'use client';

import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { ScrollProgressAndVideo } from '@/components/ScrollProgressAndVideo';
import { extractApiError, resolveMediaUrl } from '@/lib/api';
import { travelService } from '@/services/travel.service';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function DestinationDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';

  const {
    data: destination,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['destination', slug],
    queryFn: () => travelService.getDestination(slug),
    enabled: Boolean(slug),
  });

  return (
    <>
      <ScrollProgressAndVideo />
      <Navbar />
      <main className="ct-page">
        <div className="ct-container">
          <div style={{ marginBottom: '1.5rem' }}>
            <Link href="/#destinations" className="btn btn-outline btn-sm">
              <i className="fas fa-arrow-left" aria-hidden="true" /> Back to Destinations
            </Link>
          </div>

          {isLoading && <div className="ct-glass">Loading destination details…</div>}

          {error && (
            <div className="ct-alert ct-alert-error">
              {extractApiError(error)}
            </div>
          )}

          {destination && (
            <>
              <div className="ct-glass" style={{ marginBottom: '2rem' }}>
                <div className="ct-grid-2" style={{ alignItems: 'center' }}>
                  <div
                    style={{
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      height: 360,
                      border: '1px solid var(--glass-border)',
                    }}
                  >
                    <img
                      src={resolveMediaUrl(destination.mainImage)}
                      alt={destination.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div>
                    <div className="section-label">{destination.country}</div>
                    <h1 className="section-heading" style={{ fontSize: '2.2rem' }}>
                      {destination.name}
                    </h1>
                    {destination.locationInfo && (
                      <p style={{ color: 'var(--highlight)', marginBottom: '1rem', fontSize: '0.95rem' }}>
                        <i className="fas fa-map-marker-alt" style={{ marginRight: '0.5rem' }} />
                        {destination.locationInfo}
                      </p>
                    )}
                    <p className="section-desc" style={{ marginBottom: '1.5rem' }}>
                      {destination.description}
                    </p>
                    <Link
                      href={`/packages?destinationSlug=${destination.slug}`}
                      className="btn btn-primary"
                    >
                      <i className="fas fa-suitcase-rolling" aria-hidden="true" />
                      Browse {destination.name} Packages
                    </Link>
                  </div>
                </div>

                {destination.additionalImages && destination.additionalImages.length > 0 && (
                  <div className="ct-grid-3" style={{ marginTop: '1.5rem' }}>
                    {destination.additionalImages.map((imgUrl, i) => (
                      <div
                        key={i}
                        style={{
                          height: 170,
                          borderRadius: 'var(--radius-sm)',
                          overflow: 'hidden',
                          border: '1px solid var(--glass-border)',
                        }}
                      >
                        <img
                          src={resolveMediaUrl(imgUrl)}
                          alt={`${destination.name} gallery ${i + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="section-label">Curated Packages</div>
              <h2 className="section-heading" style={{ marginBottom: '1.5rem' }}>
                PACKAGES IN {destination.name.toUpperCase()}
              </h2>

              {!destination.packages || destination.packages.length === 0 ? (
                <div className="ct-glass">
                  No travel packages are currently published for {destination.name}.{' '}
                  <Link href="/#contact" style={{ color: 'var(--highlight)' }}>
                    Contact us for a custom itinerary.
                  </Link>
                </div>
              ) : (
                <div className="ct-grid-3">
                  {destination.packages.map((pkg) => {
                    const cover = pkg.images?.[0]?.url || destination.mainImage;
                    return (
                      <article className="ct-card" key={pkg.id}>
                        <div style={{ height: 200, overflow: 'hidden' }}>
                          <img
                            src={resolveMediaUrl(cover)}
                            alt={pkg.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </div>
                        <div style={{ padding: '1.4rem' }}>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: '0.6rem',
                            }}
                          >
                            <span className="ct-badge">{pkg.durationLabel}</span>
                            <strong style={{ color: 'var(--highlight)', fontSize: '1.15rem' }}>
                              ${Number(pkg.price).toLocaleString()}
                            </strong>
                          </div>
                          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{pkg.title}</h3>
                          <p
                            style={{
                              color: 'var(--text-secondary)',
                              fontSize: '0.88rem',
                              marginBottom: '1.1rem',
                            }}
                          >
                            {pkg.shortDescription}
                          </p>
                          <Link href={`/packages/${pkg.slug}`} className="btn btn-primary btn-sm">
                            View Details &amp; Book
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
