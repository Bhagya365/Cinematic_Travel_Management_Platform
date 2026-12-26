'use client';

import { useEffect, useRef, useState } from 'react';
import { smoothScrollToAnchor } from '@/lib/scroll';

export interface HeroStatItem {
  count: number;
  suffix: string;
  label: string;
}

interface Particle {
  left: string;
  bottom: string;
  size: string;
  dur: string;
  delay: string;
}

const DEFAULT_STATS: HeroStatItem[] = [
  { count: 150, suffix: '+', label: 'Destinations' },
  { count: 12000, suffix: '+', label: 'Happy Travellers' },
  { count: 98, suffix: '%', label: 'Satisfaction Rate' },
  { count: 15, suffix: 'yr', label: 'Years of Excellence' },
];

export function HeroSection({
  stats = DEFAULT_STATS,
  eyebrow = 'Premium Cinematic Travel',
  subtitle = 'Discover Extraordinary Places. Experience Unforgettable Journeys.',
  description = 'From breathtaking destinations to unforgettable adventures, discover the beauty of the world with us. Your next great journey starts here.',
}: {
  stats?: HeroStatItem[];
  eyebrow?: string;
  subtitle?: string;
  description?: string;
}) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const generated: Particle[] = Array.from({ length: 20 }, () => {
      const size = `${Math.random() * 3 + 2}px`;
      return {
        left: `${Math.random() * 100}%`,
        bottom: `${Math.random() * 30}%`,
        size,
        dur: `${6 + Math.random() * 8}s`,
        delay: `${Math.random() * 6}s`,
      };
    });
    setParticles(generated);
  }, []);

  useEffect(() => {
    const statsEl = statsRef.current;
    if (!statsEl) return;

    const timers: ReturnType<typeof setInterval>[] = [];

    function animateCounter(el: HTMLElement, target: number, suffix = '') {
      let current = 0;
      const step = target / 60;
      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        el.textContent = `${Math.floor(current)}${suffix}`;
      }, 25);
      timers.push(timer);
    }

    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll<HTMLElement>('[data-count]').forEach((counter) => {
              const target = parseInt(counter.dataset.count || '0', 10);
              const suffix = counter.dataset.suffix || '';
              animateCounter(counter, target, suffix);
            });
            statsObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 },
    );

    statsObserver.observe(statsEl);

    return () => {
      statsObserver.disconnect();
      timers.forEach((t) => clearInterval(t));
    };
  }, [stats]);

  return (
    <section id="hero" aria-label="Hero section">
      <div id="hero-particles" className="hero-particles" aria-hidden="true">
        {particles.map((p, idx) => (
          <div
            key={idx}
            className="particle"
            style={
              {
                left: p.left,
                bottom: p.bottom,
                width: p.size,
                height: p.size,
                '--dur': p.dur,
                '--delay': p.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="hero-content">
        <div className="hero-eyebrow" aria-hidden="true">
          {eyebrow}
        </div>

        <h1 className="hero-title">
          THE WORLD IS
          <br />
          <span>WAITING FOR YOU</span>
        </h1>

        <p className="hero-subtitle">{subtitle}</p>

        <p className="hero-desc">{description}</p>

        <div className="hero-buttons">
          <a
            href="#destinations"
            className="btn btn-primary"
            id="hero-explore-btn"
            onClick={(e) => smoothScrollToAnchor(e, '#destinations')}
          >
            <i className="fas fa-compass" aria-hidden="true" />
            Explore Destinations
          </a>
          <a
            href="#contact"
            className="btn btn-outline"
            id="hero-plan-btn"
            onClick={(e) => smoothScrollToAnchor(e, '#contact')}
          >
            <i className="fas fa-map-marked-alt" aria-hidden="true" />
            Plan Your Journey
          </a>
        </div>
      </div>

      <div className="hero-stats" ref={statsRef} aria-label="Travel statistics">
        {stats.map((item) => (
          <div className="hero-stat" key={item.label}>
            <span className="num" data-count={item.count} data-suffix={item.suffix}>
              0{item.suffix}
            </span>
            <span className="label">{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
