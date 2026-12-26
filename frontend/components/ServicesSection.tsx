import type { Review } from '@/types';

export interface ServiceCardItem {
  id: string;
  title: string;
  description: string;
  iconClass: string;
  isVisible?: boolean;
}

export const DEFAULT_SERVICES: ServiceCardItem[] = [
  {
    id: '1',
    title: 'Tour Packages',
    description:
      'Customized holiday packages designed for individuals, couples, and families. Tailored to your budget and preferences.',
    iconClass: 'fas fa-suitcase-rolling',
    isVisible: true,
  },
  {
    id: '2',
    title: 'Flight Reservations',
    description:
      'Expert assistance with flight planning, booking, and reservations to get you there comfortably and affordably.',
    iconClass: 'fas fa-plane-departure',
    isVisible: true,
  },
  {
    id: '3',
    title: 'Hotel Bookings',
    description:
      'Comfortable accommodation options across every destination and budget, from boutique hotels to luxury resorts.',
    iconClass: 'fas fa-hotel',
    isVisible: true,
  },
  {
    id: '4',
    title: 'Adventure Tours',
    description:
      'Exciting activities, thrilling experiences, and unforgettable adventures for the bold and adventurous explorer.',
    iconClass: 'fas fa-mountain',
    isVisible: true,
  },
  {
    id: '5',
    title: 'Transportation',
    description:
      'Convenient, reliable transportation arrangements for all your travel needs — transfers, rentals, and more.',
    iconClass: 'fas fa-car-side',
    isVisible: true,
  },
  {
    id: '6',
    title: 'Travel Planning',
    description:
      'Personalized travel itineraries, expert guidance, and meticulous planning to ensure your perfect getaway.',
    iconClass: 'fas fa-map',
    isVisible: true,
  },
];

export function ServicesSection({
  services = DEFAULT_SERVICES,
  reviews = [],
}: {
  services?: ServiceCardItem[];
  reviews?: Review[];
}) {
  const visibleServices = services.filter((s) => s.isVisible !== false);

  return (
    <section id="services" className="section" aria-label="Our services section">
      <div className="section-inner">
        <div className="services-header">
          <div className="reveal">
            <div className="section-label" aria-hidden="true">
              04 — Services
            </div>
            <h2 className="section-heading">
              YOUR JOURNEY,
              <br />
              OUR PRIORITY
            </h2>
            <p className="section-subheading">Everything You Need for a Perfect Trip.</p>
            <p className="section-desc">
              We provide convenient travel solutions to make your journey smooth, comfortable, and
              stress-free from start to finish.
            </p>
          </div>
        </div>

        <div className="services-grid" role="list">
          {visibleServices.map((service, idx) => (
            <div
              className={`service-card reveal delay-${(idx % 6) + 1}`}
              role="listitem"
              key={service.id}
            >
              <div className="service-icon-wrap" aria-hidden="true">
                <i className={service.iconClass} />
              </div>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-desc">{service.description}</p>
              <span className="service-arrow" aria-hidden="true">
                <i className="fas fa-arrow-right" />
              </span>
            </div>
          ))}
        </div>

        {reviews.length > 0 && (
          <div className="ct-reviews-strip">
            <div className="services-header" style={{ marginBottom: '2rem' }}>
              <div className="section-label" aria-hidden="true">
                Traveller Stories
              </div>
              <h3 className="section-heading" style={{ fontSize: '1.4rem' }}>
                VERIFIED GUEST REVIEWS
              </h3>
            </div>
            <div className="services-grid" role="list">
              {reviews.slice(0, 3).map((rev) => (
                <div className="service-card" role="listitem" key={rev.id}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.8rem',
                      color: 'var(--accent)',
                    }}
                  >
                    <span aria-label={`${rev.rating} out of 5 stars`}>
                      {'★'.repeat(rev.rating)}
                      {'☆'.repeat(5 - rev.rating)}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--highlight)' }}>
                      {rev.package?.destination?.name || 'Cinematic Journey'}
                    </span>
                  </div>
                  <p className="service-desc" style={{ marginBottom: '1rem' }}>
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {rev.customer?.fullName || 'Verified Traveller'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {rev.package?.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
