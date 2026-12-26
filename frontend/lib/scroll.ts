import type { MouseEvent } from 'react';

export function smoothScrollToAnchor(e: MouseEvent<HTMLAnchorElement>, href: string) {
  if (!href.startsWith('#') || href === '#') return;
  const target = document.querySelector(href);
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
