'use client';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type MouseEvent } from 'react';

const SECTION_ITEMS = [
  { id: 'nav-home', hash: '#hero', label: 'Home', sectionId: 'hero' },
  { id: 'nav-about', hash: '#about', label: 'About', sectionId: 'about' },
  { id: 'nav-destinations', hash: '#destinations', label: 'Destinations', sectionId: 'destinations' },
  { id: 'nav-services', hash: '#services', label: 'Services', sectionId: 'services' },
  { id: 'nav-contact', hash: '#contact', label: 'Contact', sectionId: 'contact' },
];

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const { user } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');

  useEffect(() => {
    function updateNavbar() {
      setScrolled(window.scrollY > 60 || !isHome);
    }

    window.addEventListener('scroll', updateNavbar, { passive: true });
    updateNavbar();

    return () => window.removeEventListener('scroll', updateNavbar);
  }, [isHome]);

  useEffect(() => {
    if (!isHome) {
      setActiveSection('');
      return;
    }

    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0 },
    );

    sections.forEach((sec) => sectionObserver.observe(sec));
    return () => sectionObserver.disconnect();
  }, [isHome]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  function handleSectionClick(e: MouseEvent<HTMLAnchorElement>, hash: string) {
    setMobileOpen(false);
    if (!isHome) return;
    const target = document.querySelector(hash);
    if (target) {
      e.preventDefault();
      const navbarEl = document.getElementById('navbar');
      const navH = navbarEl ? navbarEl.offsetHeight : 0;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - navH,
        behavior: 'smooth',
      });
    }
  }

  return (
    <>
      <div
        id="nav-overlay"
        className={`nav-overlay${mobileOpen ? ' show' : ''}`}
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
      />

      <nav
        id="mobile-nav"
        className={`mobile-nav${mobileOpen ? ' open' : ''}`}
        aria-label="Mobile navigation"
      >
        {SECTION_ITEMS.map((item) => (
          <Link
            key={item.hash}
            href={isHome ? item.hash : `/${item.hash}`}
            className={isHome && activeSection === item.sectionId ? 'active' : undefined}
            onClick={(e) => handleSectionClick(e, item.hash)}
          >
            {item.label}
          </Link>
        ))}
        <Link
          href="/packages"
          className={pathname.startsWith('/packages') ? 'active' : undefined}
          onClick={() => setMobileOpen(false)}
        >
          Packages
        </Link>
        {user ? (
          <>
            <Link
              href="/profile"
              className={pathname.startsWith('/profile') ? 'active' : undefined}
              onClick={() => setMobileOpen(false)}
            >
              My Account
            </Link>
            {user.role === 'ADMIN' && (
              <Link
                href="/admin"
                className={pathname.startsWith('/admin') ? 'active' : undefined}
                onClick={() => setMobileOpen(false)}
              >
                Admin
              </Link>
            )}
          </>
        ) : (
          <Link
            href="/login"
            className={pathname === '/login' ? 'active' : undefined}
            onClick={() => setMobileOpen(false)}
          >
            Sign In
          </Link>
        )}
        <Link
          href={isHome ? '#contact' : '/packages'}
          className="mobile-cta"
          onClick={(e) => handleSectionClick(e, '#contact')}
        >
          Plan Your Journey
        </Link>
      </nav>

      <header id="navbar" role="banner" className={scrolled ? 'scrolled' : undefined}>
        <Link
          href={isHome ? '#hero' : '/'}
          className="nav-logo"
          aria-label="Cinematic Travels Home"
          onClick={(e) => handleSectionClick(e, '#hero')}
        >
          <div className="logo-icon" aria-hidden="true">
            CT
          </div>
          <div>
            <span className="logo-text">Cinematic Travels</span>
            <span className="logo-sub">Luxury · Discovery · Adventure</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {SECTION_ITEMS.map((item) => (
            <Link
              key={item.id}
              href={isHome ? item.hash : `/${item.hash}`}
              id={item.id}
              className={isHome && activeSection === item.sectionId ? 'active' : undefined}
              onClick={(e) => handleSectionClick(e, item.hash)}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/packages"
            id="nav-packages"
            className={pathname.startsWith('/packages') ? 'active' : undefined}
          >
            Packages
          </Link>
          {user ? (
            <>
              <Link
                href="/profile"
                id="nav-profile"
                className={pathname.startsWith('/profile') ? 'active' : undefined}
              >
                Account
              </Link>
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  id="nav-admin"
                  className={pathname.startsWith('/admin') ? 'active' : undefined}
                >
                  Admin
                </Link>
              )}
            </>
          ) : (
            <Link
              href="/login"
              id="nav-login"
              className={pathname === '/login' || pathname === '/register' ? 'active' : undefined}
            >
              Sign In
            </Link>
          )}
          <Link
            href={isHome ? '#contact' : '/packages'}
            className="nav-cta"
            onClick={(e) => handleSectionClick(e, '#contact')}
          >
            Plan Your Journey
          </Link>
        </nav>

        <button
          id="hamburger"
          className={`hamburger${mobileOpen ? ' open' : ''}`}
          aria-label="Toggle mobile menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>
    </>
  );
}
