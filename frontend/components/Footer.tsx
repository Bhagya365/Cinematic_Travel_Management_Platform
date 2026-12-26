'use client';

import { smoothScrollToAnchor } from '@/lib/scroll';

export function Footer() {
  return (
    <footer role="contentinfo">
      <div className="footer-grid">
        <div className="footer-brand">
          <div className="logo-wrap">
            <div className="logo-icon" aria-hidden="true">
              CT
            </div>
            <span className="brand-name">Cinematic Travels</span>
          </div>
          <p>
            Turning travel dreams into extraordinary realities. Experience the world with premium,
            personalized journeys crafted just for you.
          </p>
          <div className="social-links" aria-label="Footer social media links">
            <a href="#" className="social-link" aria-label="Facebook" id="footer-fb">
              <i className="fab fa-facebook-f" />
            </a>
            <a href="#" className="social-link" aria-label="Instagram" id="footer-ig">
              <i className="fab fa-instagram" />
            </a>
            <a href="#" className="social-link" aria-label="Twitter" id="footer-tw">
              <i className="fab fa-twitter" />
            </a>
            <a href="#" className="social-link" aria-label="YouTube" id="footer-yt">
              <i className="fab fa-youtube" />
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          <ul>
            <li>
              <a href="#hero" onClick={(e) => smoothScrollToAnchor(e, '#hero')}>
                Home
              </a>
            </li>
            <li>
              <a href="#about" onClick={(e) => smoothScrollToAnchor(e, '#about')}>
                About Us
              </a>
            </li>
            <li>
              <a href="#destinations" onClick={(e) => smoothScrollToAnchor(e, '#destinations')}>
                Destinations
              </a>
            </li>
            <li>
              <a href="#services" onClick={(e) => smoothScrollToAnchor(e, '#services')}>
                Our Services
              </a>
            </li>
            <li>
              <a href="#contact" onClick={(e) => smoothScrollToAnchor(e, '#contact')}>
                Contact Us
              </a>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Destinations</h4>
          <ul>
            <li>
              <a href="#destinations" onClick={(e) => smoothScrollToAnchor(e, '#destinations')}>
                Sri Lanka
              </a>
            </li>
            <li>
              <a href="#destinations" onClick={(e) => smoothScrollToAnchor(e, '#destinations')}>
                Maldives
              </a>
            </li>
            <li>
              <a href="#destinations" onClick={(e) => smoothScrollToAnchor(e, '#destinations')}>
                Bali
              </a>
            </li>
            <li>
              <a href="#destinations" onClick={(e) => smoothScrollToAnchor(e, '#destinations')}>
                Switzerland
              </a>
            </li>
            <li>
              <a href="#destinations" onClick={(e) => smoothScrollToAnchor(e, '#destinations')}>
                Dubai
              </a>
            </li>
            <li>
              <a href="#destinations" onClick={(e) => smoothScrollToAnchor(e, '#destinations')}>
                Paris
              </a>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Our Services</h4>
          <ul>
            <li>
              <a href="#services" onClick={(e) => smoothScrollToAnchor(e, '#services')}>
                Tour Packages
              </a>
            </li>
            <li>
              <a href="#services" onClick={(e) => smoothScrollToAnchor(e, '#services')}>
                Flight Reservations
              </a>
            </li>
            <li>
              <a href="#services" onClick={(e) => smoothScrollToAnchor(e, '#services')}>
                Hotel Bookings
              </a>
            </li>
            <li>
              <a href="#services" onClick={(e) => smoothScrollToAnchor(e, '#services')}>
                Adventure Tours
              </a>
            </li>
            <li>
              <a href="#services" onClick={(e) => smoothScrollToAnchor(e, '#services')}>
                Transportation
              </a>
            </li>
            <li>
              <a href="#services" onClick={(e) => smoothScrollToAnchor(e, '#services')}>
                Travel Planning
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          &copy; 2026 Cinematic Travels. All Rights Reserved. Crafted with{' '}
          <i className="fas fa-heart" style={{ color: '#6CA6D9' }} aria-hidden="true" /> in Sri
          Lanka.
        </p>
        <div className="footer-bottom-links">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
          <a href="#">Cookie Policy</a>
        </div>
      </div>
    </footer>
  );
}
