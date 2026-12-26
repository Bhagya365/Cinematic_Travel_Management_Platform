'use client';

import { smoothScrollToAnchor } from '@/lib/scroll';

export interface AboutFeatureItem {
  iconClass: string;
  title: string;
  description: string;
}

const DEFAULT_FEATURES: AboutFeatureItem[] = [
  {
    iconClass: 'fas fa-user-circle',
    title: 'Personalized Travel',
    description: 'Travel experiences designed around your interests, preferences, and dreams.',
  },
  {
    iconClass: 'fas fa-shield-alt',
    title: 'Trusted Services',
    description: 'Reliable, professional assistance throughout every step of your journey.',
  },
  {
    iconClass: 'fas fa-star',
    title: 'Unforgettable Experiences',
    description: 'Discover extraordinary destinations and create lasting memories with us.',
  },
];

export function AboutSection({
  subheading = 'Creating Journeys. Connecting Experiences.',
  description = 'We believe travelling is more than visiting new places. It is about discovering different cultures, experiencing new adventures, and creating memories that last a lifetime. Our team is dedicated to making every journey comfortable, exciting, and unforgettable.',
  badgeNumber = '15+',
  features = DEFAULT_FEATURES,
}: {
  subheading?: string;
  description?: string;
  badgeNumber?: string;
  features?: AboutFeatureItem[];
}) {
  return (
    <section id="about" className="section" aria-label="About us section">
      <div className="section-inner">
        <div className="about-grid">
          <div className="about-images reveal-left">
            <div className="about-img-card about-img-1">
              <img
                src="/assets/images/about/about-1.jpg"
                alt="Scenic travel destination with lush landscapes"
                loading="lazy"
              />
            </div>
            <div className="about-img-card about-img-2">
              <img
                src="/assets/images/about/about-2.jpg"
                alt="Beautiful travel scenery and adventure"
                loading="lazy"
              />
            </div>
            <div className="about-img-card about-img-3">
              <img
                src="/assets/images/about/about-5.jpg"
                alt="Memorable travel experience"
                loading="lazy"
              />
            </div>
            <div className="about-badge">
              <span className="badge-num">{badgeNumber}</span>
              <span className="badge-text">
                Years of
                <br />
                Excellence
              </span>
            </div>
          </div>

          <div className="about-text">
            <div className="reveal">
              <div className="section-label" aria-hidden="true">
                02 — About Us
              </div>
              <h2 className="section-heading">
                TRAVEL BEYOND
                <br />
                THE ORDINARY
              </h2>
              <p className="section-subheading">{subheading}</p>
              <p className="section-desc">{description}</p>
            </div>

            <div className="about-features">
              {features.map((feature, index) => (
                <div className={`feature-item reveal delay-${index + 1}`} key={feature.title}>
                  <div className="feature-icon" aria-hidden="true">
                    <i className={feature.iconClass} />
                  </div>
                  <div className="feature-info">
                    <h4>{feature.title}</h4>
                    <p>{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="reveal delay-4" style={{ marginTop: '1rem' }}>
              <a
                href="#contact"
                className="btn btn-primary"
                id="about-contact-btn"
                onClick={(e) => smoothScrollToAnchor(e, '#contact')}
              >
                <i className="fas fa-paper-plane" aria-hidden="true" />
                Start Your Journey
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
