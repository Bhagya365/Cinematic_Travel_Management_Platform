/* =========================================================
   CINEMATIC TRAVEL WEBSITE — JAVASCRIPT
   Scroll-Controlled Video Playback Engine
   ========================================================= */

'use strict';

/* =========================================================
   1. SCROLL PROGRESS BAR
   ========================================================= */
const scrollProgressBar = document.getElementById('scroll-progress');

function updateScrollProgress() {
  const scrollTop    = window.scrollY;
  const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
  const pct          = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  scrollProgressBar.style.width = pct + '%';
}

/* =========================================================
   2. NAVBAR — Transparent → Glass on scroll
   ========================================================= */
const navbar = document.getElementById('navbar');

function updateNavbar() {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}

/* =========================================================
   3. ACTIVE NAV LINK (Intersection Observer)
   ========================================================= */
const sections   = document.querySelectorAll('section[id]');
const navLinks   = document.querySelectorAll('.nav-links a[href^="#"]');
const mobileLinks = document.querySelectorAll('.mobile-nav a[href^="#"]');

function setActiveLink(id) {
  [...navLinks, ...mobileLinks].forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + id);
  });
}

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) setActiveLink(entry.target.id);
  });
}, { rootMargin: '-40% 0px -40% 0px', threshold: 0 });

sections.forEach(sec => sectionObserver.observe(sec));

/* =========================================================
   4. SCROLL-TRIGGERED REVEAL ANIMATIONS
   ========================================================= */
const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { rootMargin: '0px 0px -80px 0px', threshold: 0.1 });

revealEls.forEach(el => revealObserver.observe(el));

/* =========================================================
   5. HAMBURGER MOBILE MENU
   ========================================================= */
const hamburger  = document.getElementById('hamburger');
const mobileNav  = document.getElementById('mobile-nav');
const navOverlay = document.getElementById('nav-overlay');

function openMobileNav() {
  hamburger.classList.add('open');
  mobileNav.classList.add('open');
  navOverlay.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeMobileNav() {
  hamburger.classList.remove('open');
  mobileNav.classList.remove('open');
  navOverlay.classList.remove('show');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  mobileNav.classList.contains('open') ? closeMobileNav() : openMobileNav();
});

navOverlay.addEventListener('click', closeMobileNav);
mobileLinks.forEach(link => link.addEventListener('click', closeMobileNav));

/* =========================================================
   6. SMOOTH SCROLL FOR ALL ANCHOR LINKS
   ========================================================= */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      const navH = navbar.offsetHeight;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - navH, behavior: 'smooth' });
    }
  });
});

/* =========================================================
   7. SCROLL DOWN INDICATOR
   ========================================================= */
const scrollIndicator = document.getElementById('scroll-indicator');
if (scrollIndicator) {
  scrollIndicator.addEventListener('click', () => {
    const aboutSec = document.getElementById('about');
    if (aboutSec) window.scrollTo({ top: aboutSec.offsetTop - navbar.offsetHeight, behavior: 'smooth' });
  });
}

/* =========================================================
   8. FLOATING PARTICLES — Hero Section
   ========================================================= */
function createParticles() {
  const container = document.getElementById('hero-particles');
  if (!container) return;
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    const size = Math.random() * 3 + 2;
    p.style.cssText = `
      left:${Math.random() * 100}%;
      bottom:${Math.random() * 30}%;
      width:${size}px;
      height:${size}px;
      --dur:${6 + Math.random() * 8}s;
      --delay:${Math.random() * 6}s;
    `;
    container.appendChild(p);
  }
}
createParticles();

/* =========================================================
   9. SCROLL-CONTROLLED CINEMATIC VIDEO ENGINE
   =========================================================
   Architecture:
   • The video's currentTime is the ONLY source of truth.
   • On every scroll event we calculate a "targetTime"
     based on scrollProgress × video.duration.
   • A requestAnimationFrame loop smoothly lerps
     video.currentTime toward targetTime.
   • When currentTime ≈ targetTime, the RAF loop idles.
   • No autoplay. No loop. Scroll = film reel.
   ========================================================= */

const bgVideo = document.getElementById('bg-video');

if (bgVideo) {

  /* ---- State ---- */
  let videoDuration   = 0;      // set after metadata loads
  let targetTime      = 0;      // desired video position (seconds)
  let currentTime     = 0;      // smoothed video position
  let rafId           = null;   // requestAnimationFrame handle
  let isReady         = false;  // metadata loaded?
  let scrollIdleTimer = null;   // debounce for pausing RAF

  /* ---- Lerp factor
         Higher = snappier (less smooth), Lower = smoother (more lag)
         0.12 gives a premium cinematic feel without noticeable lag     ---- */
  const LERP_FACTOR   = 0.12;
  const SEEK_EPSILON  = 0.001;  // seconds — stop lerping when this close

  /* ---- Respect prefers-reduced-motion ---- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EFFECTIVE_LERP = prefersReducedMotion ? 1.0 : LERP_FACTOR;

  /* ----------------------------------------------------------------
     getScrollProgress()
     Returns 0 (top) → 1 (bottom) based on window.scrollY
     ---------------------------------------------------------------- */
  function getScrollProgress() {
    const scrollTop  = window.scrollY;
    const maxScroll  = document.documentElement.scrollHeight - window.innerHeight;
    return maxScroll > 0 ? Math.min(Math.max(scrollTop / maxScroll, 0), 1) : 0;
  }

  /* ----------------------------------------------------------------
     seekToProgress(progress)
     Maps a 0–1 scroll progress value to a video time and sets
     targetTime.
     ---------------------------------------------------------------- */
  function seekToProgress(progress) {
    if (!isReady) return;
    targetTime = progress * videoDuration;
  }

  /* ----------------------------------------------------------------
     rafLoop()
     Called on every animation frame while there is work to do.
     Lerps currentTime toward targetTime and updates video.currentTime.
     ---------------------------------------------------------------- */
  function rafLoop() {
    const diff = targetTime - currentTime;

    if (Math.abs(diff) < SEEK_EPSILON) {
      // Close enough — snap exactly and stop RAF
      if (bgVideo.currentTime !== targetTime) {
        bgVideo.currentTime = targetTime;
      }
      currentTime = targetTime;
      rafId = null;
      return;
    }

    // Smooth lerp step
    currentTime += diff * EFFECTIVE_LERP;

    // Clamp within video duration
    currentTime = Math.min(Math.max(currentTime, 0), videoDuration);

    // Write to video element
    bgVideo.currentTime = currentTime;

    // Schedule next frame
    rafId = requestAnimationFrame(rafLoop);
  }

  /* ----------------------------------------------------------------
     startRAF()
     Kicks off the animation loop if not already running.
     ---------------------------------------------------------------- */
  function startRAF() {
    if (!rafId) {
      rafId = requestAnimationFrame(rafLoop);
    }
  }

  /* ----------------------------------------------------------------
     onScrollVideo()
     Called on every scroll event.
     ---------------------------------------------------------------- */
  function onScrollVideo() {
    if (!isReady) return;

    const progress = getScrollProgress();
    seekToProgress(progress);
    startRAF();
  }

  /* ----------------------------------------------------------------
     Metadata loaded — video duration is now known
     ---------------------------------------------------------------- */
  function onMetadataLoaded() {
    videoDuration = bgVideo.duration;
    isReady       = true;

    // Show first frame
    bgVideo.currentTime = 0;
    currentTime         = 0;
    targetTime          = 0;

    // Sync to current scroll position in case page loaded mid-scroll
    const initialProgress = getScrollProgress();
    if (initialProgress > 0) seekToProgress(initialProgress);

    console.log(`%c🎬 Video ready — duration: ${videoDuration.toFixed(2)}s`, 'color:#6CA6D9;');
  }

  /* ----------------------------------------------------------------
     Fallback: if video fails to load, show static poster image
     ---------------------------------------------------------------- */
  function onVideoError() {
    const wrap = document.getElementById('bg-video-wrap');
    if (wrap) {
      bgVideo.style.display      = 'none';
      wrap.style.backgroundImage = "url('assets/images/about/about-1.jpg')";
      wrap.style.backgroundSize  = 'cover';
      wrap.style.backgroundPosition = 'center';
    }
    console.warn('Background video failed to load. Showing fallback image.');
  }

  /* ---- Attach video events ---- */
  bgVideo.addEventListener('loadedmetadata', onMetadataLoaded);
  bgVideo.addEventListener('error',          onVideoError);

  /* ---- Force load ---- */
  bgVideo.load();

  /* ---- Attach scroll event ---- */
  window.addEventListener('scroll', onScrollVideo, { passive: true });

  /* ---- Expose for debugging ---- */
  window._videoEngine = { getScrollProgress, bgVideo };
}

/* =========================================================
   10. CONTACT FORM — Connected to NestJS /api/inquiries
   ========================================================= */
const API_BASE = 'http://localhost:4000/api';

const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const btn = this.querySelector('.form-submit');
    const originalHtml = btn.innerHTML;
    const payload = {
      fullName: document.getElementById('full-name')?.value?.trim() || '',
      email: document.getElementById('email')?.value?.trim() || '',
      phone: document.getElementById('phone')?.value?.trim() || undefined,
      preferredDestination: document.getElementById('destination')?.value || undefined,
      message: document.getElementById('message')?.value?.trim() || '',
    };

    if (payload.fullName.length < 2 || !payload.email.includes('@') || payload.message.length < 5) {
      btn.textContent = 'Please complete all required fields';
      btn.style.background = 'linear-gradient(135deg, #e74c3c, #c0392b)';
      setTimeout(() => {
        btn.innerHTML = originalHtml;
        btn.style.background = '';
      }, 2500);
      return;
    }

    btn.textContent = 'Sending…';
    btn.disabled = true;

    try {
      const res = await fetch(`${API_BASE}/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(Array.isArray(err.message) ? err.message[0] : err.message || 'Submission failed');
      }
      btn.textContent = '✓ Message Sent!';
      btn.style.background = 'linear-gradient(135deg, #2ecc71, #27ae60)';
      this.reset();
    } catch (err) {
      btn.textContent = err.message === 'Failed to fetch' ? 'Start Backend (:4000) to Submit' : err.message;
      btn.style.background = 'linear-gradient(135deg, #e74c3c, #c0392b)';
    } finally {
      setTimeout(() => {
        btn.innerHTML = originalHtml;
        btn.style.background = '';
        btn.disabled = false;
      }, 3200);
    }
  });
}

/* =========================================================
   11. COUNTER ANIMATION — Hero stats
   ========================================================= */
function animateCounter(el, target, suffix = '') {
  let current = 0;
  const step = target / 60;
  const timer = setInterval(() => {
    current += step;
    if (current >= target) { current = target; clearInterval(timer); }
    el.textContent = Math.floor(current) + suffix;
  }, 25);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('[data-count]').forEach(counter => {
        animateCounter(counter, parseInt(counter.dataset.count, 10), counter.dataset.suffix || '');
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

/* =========================================================
   12. CONSOLIDATED SCROLL HANDLER
   ========================================================= */
function onScroll() {
  updateScrollProgress();
  updateNavbar();
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* =========================================================
   13. STANDALONE AUTH & ROLE DASHBOARD CONTROLLER
   Enables double-clicking index.html + live login/dashboards
   ========================================================= */
(function initStandalonePortal() {
  const navAuthBtn = document.getElementById('nav-auth-btn');
  const navDashBtn = document.getElementById('nav-dashboard-btn');
  const mobileAuthBtn = document.getElementById('mobile-auth-btn');
  const mobileDashBtn = document.getElementById('mobile-dashboard-btn');

  const authModal = document.getElementById('ct-auth-modal');
  const authClose = document.getElementById('ct-auth-close');
  const tabLogin = document.getElementById('ct-tab-login');
  const tabRegister = document.getElementById('ct-tab-register');
  const loginForm = document.getElementById('ct-login-form');
  const registerForm = document.getElementById('ct-register-form');
  const authStatus = document.getElementById('ct-auth-status');

  const dashModal = document.getElementById('ct-dashboard-modal');
  const dashClose = document.getElementById('ct-dash-close');
  const dashLogout = document.getElementById('ct-dash-logout');
  const dashTabs = document.getElementById('ct-dash-tabs');
  const dashBody = document.getElementById('ct-dash-body');
  const dashStatus = document.getElementById('ct-dash-status');
  const dashTitle = document.getElementById('ct-dash-title');
  const dashRoleLabel = document.getElementById('ct-dash-role-label');
  const nextjsLink = document.getElementById('ct-open-nextjs-link');

  if (!authModal || !dashModal) return;

  function getToken() { return localStorage.getItem('ct_token') || ''; }
  function getUser() {
    try { return JSON.parse(localStorage.getItem('ct_user') || 'null'); }
    catch { return null; }
  }
  function saveSession(token, user) {
    localStorage.setItem('ct_token', token);
    localStorage.setItem('ct_user', JSON.stringify(user));
    syncNavState();
  }
  function clearSession() {
    localStorage.removeItem('ct_token');
    localStorage.removeItem('ct_user');
    syncNavState();
  }

  function escapeHtml(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showStatus(el, msg, kind = 'info') {
    el.textContent = msg;
    el.className = `ct-status-msg ${kind}`;
    el.style.display = 'block';
  }
  function hideStatus(el) { el.style.display = 'none'; }

  async function apiFetch(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = Array.isArray(data.message) ? data.message[0] : data.message;
      throw new Error(msg || `Request failed (${res.status})`);
    }
    return data;
  }

  function syncNavState() {
    const user = getUser();
    if (user && getToken()) {
      const dashLabel = user.role === 'ADMIN' ? 'Admin Dashboard' : 'My Dashboard';
      if (navAuthBtn) { navAuthBtn.textContent = 'Sign Out'; }
      if (navDashBtn) { navDashBtn.textContent = dashLabel; navDashBtn.style.display = 'inline-block'; }
      if (mobileAuthBtn) { mobileAuthBtn.textContent = 'Sign Out'; }
      if (mobileDashBtn) { mobileDashBtn.textContent = dashLabel; mobileDashBtn.style.display = 'block'; }
    } else {
      if (navAuthBtn) { navAuthBtn.textContent = 'Sign In'; }
      if (navDashBtn) { navDashBtn.style.display = 'none'; }
      if (mobileAuthBtn) { mobileAuthBtn.textContent = 'Sign In'; }
      if (mobileDashBtn) { mobileDashBtn.style.display = 'none'; }
    }
  }

  function openAuthModal() {
    hideStatus(authStatus);
    authModal.classList.add('open');
  }
  function closeAuthModal() { authModal.classList.remove('open'); }
  function closeDashModal() { dashModal.classList.remove('open'); }

  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    hideStatus(authStatus);
  });

  tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    registerForm.style.display = 'block';
    loginForm.style.display = 'none';
    hideStatus(authStatus);
  });

  function onAuthTrigger(e) {
    if (e) e.preventDefault();
    closeMobileNav();
    const user = getUser();
    if (user && getToken()) {
      clearSession();
      closeDashModal();
    } else {
      openAuthModal();
    }
  }

  navAuthBtn?.addEventListener('click', onAuthTrigger);
  mobileAuthBtn?.addEventListener('click', onAuthTrigger);
  navDashBtn?.addEventListener('click', () => { closeMobileNav(); openDashboard(); });
  mobileDashBtn?.addEventListener('click', (e) => { e.preventDefault(); closeMobileNav(); openDashboard(); });

  authClose.addEventListener('click', closeAuthModal);
  dashClose.addEventListener('click', closeDashModal);
  dashLogout.addEventListener('click', () => { clearSession(); closeDashModal(); });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideStatus(authStatus);
    try {
      const email = document.getElementById('ct-login-email').value.trim();
      const password = document.getElementById('ct-login-password').value;
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      saveSession(res.accessToken, res.user);
      closeAuthModal();
      openDashboard();
    } catch (err) {
      const msg = err.message === 'Failed to fetch'
        ? 'Backend API is not running on http://localhost:4000. Run start-local.bat or backend npm run start:dev first.'
        : err.message;
      showStatus(authStatus, msg, 'error');
    }
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideStatus(authStatus);
    try {
      const fullName = document.getElementById('ct-reg-name').value.trim();
      const email = document.getElementById('ct-reg-email').value.trim();
      const phone = document.getElementById('ct-reg-phone').value.trim();
      const password = document.getElementById('ct-reg-pass').value;
      const confirmPassword = document.getElementById('ct-reg-confirm').value;
      const res = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, phone: phone || undefined, password, confirmPassword }),
      });
      saveSession(res.accessToken, res.user);
      closeAuthModal();
      openDashboard();
    } catch (err) {
      const msg = err.message === 'Failed to fetch'
        ? 'Backend API is not running on http://localhost:4000. Run start-local.bat or backend npm run start:dev first.'
        : err.message;
      showStatus(authStatus, msg, 'error');
    }
  });

  async function openDashboard() {
    const user = getUser();
    if (!user || !getToken()) { openAuthModal(); return; }

    hideStatus(dashStatus);
    dashModal.classList.add('open');
    dashRoleLabel.textContent = user.role === 'ADMIN' ? 'Administrator Console' : 'Customer Portal';
    dashTitle.textContent = user.fullName.toUpperCase();
    nextjsLink.href = user.role === 'ADMIN' ? 'http://localhost:3000/admin' : 'http://localhost:3000/profile';
    nextjsLink.style.display = 'none';

    // Only show Full-Page View button when the Next.js app on :3000 is running
    fetch('http://localhost:3000/', { mode: 'no-cors' })
      .then(() => { nextjsLink.style.display = 'inline-flex'; })
      .catch(() => { nextjsLink.style.display = 'none'; });

    if (user.role === 'ADMIN') {
      renderAdminDashboard();
    } else {
      renderCustomerDashboard();
    }
  }

  function renderAdminDashboard() {
    const tabs = [
      { id: 'overview', label: 'Overview' },
      { id: 'destinations', label: 'Destinations' },
      { id: 'packages', label: 'Packages' },
      { id: 'bookings', label: 'Bookings' },
      { id: 'inquiries', label: 'Inquiries' },
      { id: 'reviews', label: 'Reviews' },
      { id: 'users', label: 'Customers' },
      { id: 'payments', label: 'Payments' },
      { id: 'content', label: 'Website Content' },
    ];
    let active = 'overview';

    function drawTabs() {
      dashTabs.innerHTML = tabs.map((t) =>
        `<button type="button" class="ct-dash-tab ${t.id === active ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`
      ).join('');
      dashTabs.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          active = btn.dataset.tab;
          drawTabs();
          loadAdminTab(active);
        });
      });
    }

    async function loadAdminTab(tab) {
      dashBody.innerHTML = '<div class="ct-dash-box">Loading…</div>';
      try {
        if (tab === 'overview') {
          const d = await apiFetch('/admin/dashboard');
          dashBody.innerHTML = `
            <div class="ct-dash-stats">
              <div class="ct-dash-stat"><div class="lbl">Customers</div><div class="val">${d.totalCustomers}</div></div>
              <div class="ct-dash-stat"><div class="lbl">Destinations</div><div class="val">${d.totalDestinations}</div></div>
              <div class="ct-dash-stat"><div class="lbl">Packages</div><div class="val">${d.totalPackages}</div></div>
              <div class="ct-dash-stat"><div class="lbl">Bookings</div><div class="val">${d.totalBookings}</div></div>
              <div class="ct-dash-stat"><div class="lbl">Pending</div><div class="val">${d.pendingBookings}</div></div>
              <div class="ct-dash-stat"><div class="lbl">Confirmed</div><div class="val">${d.confirmedBookings}</div></div>
              <div class="ct-dash-stat"><div class="lbl">Payments ($)</div><div class="val">$${Number(d.totalSuccessfulPaymentsAmount).toLocaleString()}</div></div>
            </div>
            <div class="ct-dash-box">
              <h3 style="margin-bottom:0.7rem;">Recent Bookings</h3>
              <div class="ct-dash-table-wrap"><table class="ct-dash-table">
                <thead><tr><th>Ref</th><th>Customer</th><th>Package</th><th>Status</th></tr></thead>
                <tbody>${d.recentBookings.map((b) => `<tr><td>${escapeHtml(b.bookingReference)}</td><td>${escapeHtml(b.customer?.fullName)}</td><td>${escapeHtml(b.package?.title)}</td><td>${escapeHtml(b.status)}</td></tr>`).join('') || '<tr><td colspan="4">No bookings yet.</td></tr>'}</tbody>
              </table></div>
            </div>`;
        } else if (tab === 'destinations') {
          const items = await apiFetch('/destinations/admin/all');
          dashBody.innerHTML = `
            <form id="ct-adm-dest-form" class="ct-dash-box">
              <h3 style="margin-bottom:0.8rem;">Add Destination</h3>
              <div class="form-row">
                <div class="form-group"><label>Name</label><input id="adm-d-name" required /></div>
                <div class="form-group"><label>Country</label><input id="adm-d-country" required /></div>
              </div>
              <div class="form-group"><label>Image Path</label><input id="adm-d-img" value="/assets/images/destinations/sri-lanka.jpg" required /></div>
              <div class="form-group"><label>Description</label><textarea id="adm-d-desc" required></textarea></div>
              <button type="submit" class="btn btn-primary btn-sm">Create Destination</button>
            </form>
            <div class="ct-dash-box ct-dash-table-wrap"><table class="ct-dash-table">
              <thead><tr><th>Name</th><th>Country</th><th>Active</th><th>Action</th></tr></thead>
              <tbody>${items.map((x) => `<tr><td>${escapeHtml(x.name)}</td><td>${escapeHtml(x.country)}</td><td>${x.isActive ? 'Yes' : 'No'}</td><td><button type="button" class="btn btn-outline btn-sm" data-del-dest="${x.id}">Delete</button></td></tr>`).join('')}</tbody>
            </table></div>`;
          document.getElementById('ct-adm-dest-form').addEventListener('submit', async (ev) => {
            ev.preventDefault();
            await apiFetch('/destinations', {
              method: 'POST',
              body: JSON.stringify({
                name: document.getElementById('adm-d-name').value,
                country: document.getElementById('adm-d-country').value,
                mainImage: document.getElementById('adm-d-img').value,
                description: document.getElementById('adm-d-desc').value,
              }),
            });
            showStatus(dashStatus, 'Destination created.', 'success');
            loadAdminTab('destinations');
          });
          dashBody.querySelectorAll('[data-del-dest]').forEach((b) => {
            b.addEventListener('click', async () => {
              await apiFetch(`/destinations/${b.dataset.delDest}`, { method: 'DELETE' });
              showStatus(dashStatus, 'Destination removed/deactivated.', 'success');
              loadAdminTab('destinations');
            });
          });
        } else if (tab === 'packages') {
          const items = await apiFetch('/packages/admin/all');
          dashBody.innerHTML = `<div class="ct-dash-box ct-dash-table-wrap"><table class="ct-dash-table">
            <thead><tr><th>Title</th><th>Destination</th><th>Price</th><th>Status</th><th>Toggle</th></tr></thead>
            <tbody>${items.map((p) => `<tr><td>${escapeHtml(p.title)}</td><td>${escapeHtml(p.destination?.name)}</td><td>$${Number(p.price).toLocaleString()}</td><td>${p.isPublished ? 'Published' : 'Draft'}</td><td><button type="button" class="btn btn-outline btn-sm" data-tog-pkg="${p.id}" data-pub="${p.isPublished}">${p.isPublished ? 'Unpublish' : 'Publish'}</button></td></tr>`).join('')}</tbody>
          </table></div>`;
          dashBody.querySelectorAll('[data-tog-pkg]').forEach((b) => {
            b.addEventListener('click', async () => {
              await apiFetch(`/packages/${b.dataset.togPkg}`, {
                method: 'PATCH',
                body: JSON.stringify({ isPublished: b.dataset.pub !== 'true' }),
              });
              loadAdminTab('packages');
            });
          });
        } else if (tab === 'bookings') {
          const items = await apiFetch('/admin/bookings');
          dashBody.innerHTML = `<div class="ct-dash-box ct-dash-table-wrap"><table class="ct-dash-table">
            <thead><tr><th>Ref</th><th>Customer</th><th>Package</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>${items.map((b) => `<tr><td>${escapeHtml(b.bookingReference)}</td><td>${escapeHtml(b.customer?.fullName)}</td><td>${escapeHtml(b.package?.title)}</td><td>$${Number(b.totalAmount).toLocaleString()}</td><td><select class="ct-inline-select" data-book-id="${b.id}">${['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((s) => `<option value="${s}" ${b.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody>
          </table></div>`;
          dashBody.querySelectorAll('[data-book-id]').forEach((sel) => {
            sel.addEventListener('change', async () => {
              await apiFetch(`/admin/bookings/${sel.dataset.bookId}`, {
                method: 'PATCH',
                body: JSON.stringify({ status: sel.value }),
              });
              showStatus(dashStatus, 'Booking status updated.', 'success');
            });
          });
        } else if (tab === 'inquiries') {
          const items = await apiFetch('/admin/inquiries');
          dashBody.innerHTML = `<div class="ct-dash-box ct-dash-table-wrap"><table class="ct-dash-table">
            <thead><tr><th>Name</th><th>Email</th><th>Message</th><th>Status</th></tr></thead>
            <tbody>${items.map((i) => `<tr><td>${escapeHtml(i.fullName)}</td><td>${escapeHtml(i.email)}</td><td>${escapeHtml(i.message)}</td><td><select class="ct-inline-select" data-inq-id="${i.id}">${['NEW', 'IN_PROGRESS', 'RESOLVED', 'SPAM'].map((s) => `<option value="${s}" ${i.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('') || '<tr><td colspan="4">No inquiries yet.</td></tr>'}</tbody>
          </table></div>`;
          dashBody.querySelectorAll('[data-inq-id]').forEach((sel) => {
            sel.addEventListener('change', async () => {
              await apiFetch(`/admin/inquiries/${sel.dataset.inqId}`, {
                method: 'PATCH',
                body: JSON.stringify({ status: sel.value }),
              });
              showStatus(dashStatus, 'Inquiry status updated.', 'success');
            });
          });
        } else if (tab === 'reviews') {
          const items = await apiFetch('/admin/reviews');
          dashBody.innerHTML = `<div class="ct-dash-box ct-dash-table-wrap"><table class="ct-dash-table">
            <thead><tr><th>Customer</th><th>Package</th><th>Rating</th><th>Comment</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>${items.map((r) => `<tr><td>${escapeHtml(r.customer?.fullName)}</td><td>${escapeHtml(r.package?.title)}</td><td>${r.rating}★</td><td>${escapeHtml(r.comment)}</td><td>${escapeHtml(r.status)}</td><td><button type="button" class="btn btn-outline btn-sm" data-rev-id="${r.id}" data-rev-st="APPROVED">Approve</button> <button type="button" class="btn btn-outline btn-sm" data-rev-id="${r.id}" data-rev-st="REJECTED">Reject</button></td></tr>`).join('')}</tbody>
          </table></div>`;
          dashBody.querySelectorAll('[data-rev-id]').forEach((b) => {
            b.addEventListener('click', async () => {
              await apiFetch(`/admin/reviews/${b.dataset.revId}`, {
                method: 'PATCH',
                body: JSON.stringify({ status: b.dataset.revSt }),
              });
              loadAdminTab('reviews');
            });
          });
        } else if (tab === 'users') {
          const items = await apiFetch('/admin/users');
          dashBody.innerHTML = `<div class="ct-dash-box ct-dash-table-wrap"><table class="ct-dash-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th><th>Action</th></tr></thead>
            <tbody>${items.map((u) => `<tr><td>${escapeHtml(u.fullName)}</td><td>${escapeHtml(u.email)}</td><td>${escapeHtml(u.role)}</td><td>${u.isActive ? 'Active' : 'Disabled'}</td><td><button type="button" class="btn btn-outline btn-sm" data-usr-id="${u.id}" data-usr-act="${u.isActive}">${u.isActive ? 'Disable' : 'Enable'}</button></td></tr>`).join('')}</tbody>
          </table></div>`;
          dashBody.querySelectorAll('[data-usr-id]').forEach((b) => {
            b.addEventListener('click', async () => {
              await apiFetch(`/admin/users/${b.dataset.usrId}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ isActive: b.dataset.usrAct !== 'true' }),
              });
              loadAdminTab('users');
            });
          });
        } else if (tab === 'payments') {
          const items = await apiFetch('/admin/payments');
          dashBody.innerHTML = `<div class="ct-dash-box ct-dash-table-wrap"><table class="ct-dash-table">
            <thead><tr><th>Ref</th><th>Customer</th><th>Provider</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>${items.map((p) => `<tr><td>${escapeHtml(p.transactionRef || p.id)}</td><td>${escapeHtml(p.customer?.fullName)}</td><td>${escapeHtml(p.provider)}</td><td>$${Number(p.amount).toLocaleString()}</td><td>${escapeHtml(p.status)}</td></tr>`).join('')}</tbody>
          </table></div>`;
        } else if (tab === 'content') {
          const c = await apiFetch('/content');
          dashBody.innerHTML = `
            <form id="ct-adm-content-form" class="ct-dash-box">
              <h3 style="margin-bottom:0.8rem;">Update Title &amp; Contact Information</h3>
              <div class="form-group"><label>Title</label><input id="cms-eyebrow" value="${escapeHtml(c.hero?.eyebrow || '')}" /></div>
              <div class="form-group"><label>Subtitle</label><input id="cms-subtitle" value="${escapeHtml(c.hero?.subtitle || '')}" /></div>
              <div class="form-row">
                <div class="form-group"><label>Contact Email</label><input id="cms-email" value="${escapeHtml(c.contact_info?.email || '')}" /></div>
                <div class="form-group"><label>Contact Phone</label><input id="cms-phone" value="${escapeHtml(c.contact_info?.phone || '')}" /></div>
              </div>
              <button type="submit" class="btn btn-primary btn-sm">Save Website Content</button>
            </form>`;
          document.getElementById('ct-adm-content-form').addEventListener('submit', async (ev) => {
            ev.preventDefault();
            await apiFetch('/admin/content/hero', {
              method: 'PATCH',
              body: JSON.stringify({
                title: 'Hero Section',
                content: {
                  ...c.hero,
                  eyebrow: document.getElementById('cms-eyebrow').value.trim(),
                  subtitle: document.getElementById('cms-subtitle').value.trim(),
                },
              }),
            });
            await apiFetch('/admin/content/contact_info', {
              method: 'PATCH',
              body: JSON.stringify({
                title: 'Contact Information',
                content: {
                  ...c.contact_info,
                  email: document.getElementById('cms-email').value.trim(),
                  phone: document.getElementById('cms-phone').value.trim(),
                },
              }),
            });
            showStatus(dashStatus, 'Website content saved.', 'success');
          });
        }
      } catch (err) {
        showStatus(dashStatus, err.message, 'error');
      }
    }

    drawTabs();
    loadAdminTab(active);
  }

  function renderCustomerDashboard() {
    const tabs = [
      { id: 'book', label: 'Book a Package' },
      { id: 'bookings', label: 'My Bookings' },
      { id: 'payments', label: 'Payments' },
      { id: 'notifications', label: 'Notifications' },
      { id: 'profile', label: 'My Profile' },
    ];
    let active = 'bookings';

    function drawTabs() {
      dashTabs.innerHTML = tabs.map((t) =>
        `<button type="button" class="ct-dash-tab ${t.id === active ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`
      ).join('');
      dashTabs.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          active = btn.dataset.tab;
          drawTabs();
          loadCustomerTab(active);
        });
      });
    }

    async function loadCustomerTab(tab) {
      dashBody.innerHTML = '<div class="ct-dash-box">Loading…</div>';
      try {
        if (tab === 'book') {
          const data = await apiFetch('/packages?limit=20');
          const pkgs = data.items || [];
          dashBody.innerHTML = `
            <form id="ct-cust-book-form" class="ct-dash-box">
              <h3 style="margin-bottom:0.8rem;">Reserve a Travel Package</h3>
              <div class="form-row">
                <div class="form-group"><label>Travel Package</label>
                  <select id="cb-pkg">${pkgs.map((p) => `<option value="${p.id}">${escapeHtml(p.title)} ($${Number(p.price).toLocaleString()})</option>`).join('')}</select>
                </div>
                <div class="form-group"><label>Travel Date</label><input type="date" id="cb-date" required /></div>
              </div>
              <div class="form-row">
                <div class="form-group"><label>Travellers</label><input type="number" id="cb-count" min="1" max="10" value="1" required /></div>
                <div class="form-group"><label>Lead Traveller Name</label><input type="text" id="cb-name" value="${escapeHtml(getUser()?.fullName || '')}" required /></div>
              </div>
              <button type="submit" class="btn btn-primary btn-sm">Submit Booking</button>
            </form>`;
          const defaultDate = pkgs[0]?.availabilities?.[0]?.travelDate?.slice(0, 10);
          if (defaultDate) document.getElementById('cb-date').value = defaultDate;
          document.getElementById('ct-cust-book-form').addEventListener('submit', async (ev) => {
            ev.preventDefault();
            const count = Number(document.getElementById('cb-count').value) || 1;
            const lead = document.getElementById('cb-name').value.trim();
            const travellers = Array.from({ length: count }, (_, idx) => ({
              fullName: idx === 0 ? lead : `${lead} Guest ${idx + 1}`,
            }));
            const b = await apiFetch('/bookings', {
              method: 'POST',
              body: JSON.stringify({
                packageId: document.getElementById('cb-pkg').value,
                travelDate: document.getElementById('cb-date').value,
                travellerCount: count,
                travellers,
              }),
            });
            showStatus(dashStatus, `Booking ${b.bookingReference} created!`, 'success');
            active = 'bookings';
            drawTabs();
            loadCustomerTab('bookings');
          });
        } else if (tab === 'bookings') {
          const items = await apiFetch('/bookings/my-bookings');
          dashBody.innerHTML = items.length === 0
            ? '<div class="ct-dash-box">No bookings yet. Switch to "Book a Package" to reserve your first trip.</div>'
            : `<div class="ct-dash-box ct-dash-table-wrap"><table class="ct-dash-table">
              <thead><tr><th>Ref</th><th>Package</th><th>Date</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>${items.map((b) => `<tr>
                <td>${escapeHtml(b.bookingReference)}</td>
                <td>${escapeHtml(b.package?.title)}</td>
                <td>${b.travelDate.slice(0, 10)}</td>
                <td>$${Number(b.totalAmount).toLocaleString()}</td>
                <td>${escapeHtml(b.status)} / Pay: ${escapeHtml(b.paymentStatus)}</td>
                <td>
                  ${b.paymentStatus !== 'SUCCESS' && b.status !== 'CANCELLED' ? `<button type="button" class="btn btn-primary btn-sm" data-pay-book="${b.id}">Pay</button>` : ''}
                  ${b.status !== 'CANCELLED' && b.status !== 'COMPLETED' ? `<button type="button" class="btn btn-outline btn-sm" data-cancel-book="${b.id}">Cancel</button>` : ''}
                </td>
              </tr>`).join('')}</tbody>
            </table></div>`;
          dashBody.querySelectorAll('[data-pay-book]').forEach((b) => {
            b.addEventListener('click', async () => {
              const res = await apiFetch('/payments/checkout', {
                method: 'POST',
                body: JSON.stringify({ bookingId: b.dataset.payBook, provider: 'STRIPE' }),
              });
              if (res.checkoutUrl) window.open(res.checkoutUrl, '_blank');
              else showStatus(dashStatus, res.message || `Payment ${res.payment.transactionRef} created (PENDING).`, 'info');
            });
          });
          dashBody.querySelectorAll('[data-cancel-book]').forEach((b) => {
            b.addEventListener('click', async () => {
              await apiFetch(`/bookings/${b.dataset.cancelBook}/cancel`, {
                method: 'PATCH',
                body: JSON.stringify({ reason: 'Cancelled by customer' }),
              });
              showStatus(dashStatus, 'Booking cancellation updated.', 'success');
              loadCustomerTab('bookings');
            });
          });
        } else if (tab === 'payments') {
          const items = await apiFetch('/payments/my-payments');
          dashBody.innerHTML = `<div class="ct-dash-box ct-dash-table-wrap"><table class="ct-dash-table">
            <thead><tr><th>Reference</th><th>Booking</th><th>Provider</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>${items.map((p) => `<tr><td>${escapeHtml(p.transactionRef || p.id)}</td><td>${escapeHtml(p.booking?.bookingReference)}</td><td>${escapeHtml(p.provider)}</td><td>$${Number(p.amount).toLocaleString()}</td><td>${escapeHtml(p.status)}</td></tr>`).join('') || '<tr><td colspan="5">No payment records yet.</td></tr>'}</tbody>
          </table></div>`;
        } else if (tab === 'notifications') {
          const items = await apiFetch('/notifications');
          dashBody.innerHTML = items.length === 0
            ? '<div class="ct-dash-box">No notifications yet.</div>'
            : items.map((n) => `<div class="ct-dash-box"><strong>${escapeHtml(n.title)}</strong><p style="font-size:0.86rem; color:var(--text-secondary); margin-top:0.25rem;">${escapeHtml(n.message)}</p></div>`).join('');
        } else if (tab === 'profile') {
          const u = await apiFetch('/users/profile');
          dashBody.innerHTML = `
            <form id="ct-cust-prof-form" class="ct-dash-box">
              <div class="form-group"><label>Full Name</label><input id="cp-name" value="${escapeHtml(u.fullName)}" required /></div>
              <div class="form-group"><label>Email</label><input value="${escapeHtml(u.email)}" disabled /></div>
              <div class="form-group"><label>Phone</label><input id="cp-phone" value="${escapeHtml(u.phone || '')}" /></div>
              <button type="submit" class="btn btn-primary btn-sm">Update Profile</button>
            </form>`;
          document.getElementById('ct-cust-prof-form').addEventListener('submit', async (ev) => {
            ev.preventDefault();
            const updated = await apiFetch('/users/profile', {
              method: 'PATCH',
              body: JSON.stringify({
                fullName: document.getElementById('cp-name').value.trim(),
                phone: document.getElementById('cp-phone').value.trim(),
              }),
            });
            saveSession(getToken(), updated);
            showStatus(dashStatus, 'Profile saved.', 'success');
          });
        }
      } catch (err) {
        showStatus(dashStatus, err.message, 'error');
      }
    }

    drawTabs();
    loadCustomerTab(active);
  }

  syncNavState();
})();

console.log('%c🌍 Cinematic Travel Website', 'color:#6CA6D9; font-size:1.2em; font-weight:bold;');
console.log('%c🎬 Video controlled by scroll position.', 'color:#A9C9E8;');
