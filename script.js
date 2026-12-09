/* ============================================================
   KAYLEE — Personal Website
   Shared behavior + configurable liquid mist interaction
   ============================================================ */

'use strict';

const LIQUID_SITE_CONFIG = {
  glass: {
    blurPx: 28,
    saturate: 1.55,
    highlightOpacity: 0.18,
  },
};

const root = document.documentElement;
const nav = document.getElementById('nav');
const sections = document.querySelectorAll('section[id]');
const menuBtn = document.getElementById('navMenuBtn');
const drawer = document.getElementById('navDrawer');
const overlay = document.getElementById('navOverlay');
const drawerClose = document.getElementById('drawerClose');
let lastFocusedElement = null;

root.style.setProperty('--glass-blur', `${LIQUID_SITE_CONFIG.glass.blurPx}px`);
root.style.setProperty('--glass-saturate', LIQUID_SITE_CONFIG.glass.saturate);
root.style.setProperty('--glass-highlight', `rgba(255, 255, 255, ${LIQUID_SITE_CONFIG.glass.highlightOpacity})`);

function updateActiveNav() {
  if (!sections.length) return;

  const midpoint = window.scrollY + window.innerHeight * 0.4;

  sections.forEach(section => {
    const id = section.getAttribute('id');
    const top = section.offsetTop;
    const bottom = top + section.offsetHeight;
    const link = document.querySelector(`.nav-links a[href="#${id}"]`);

    if (link) {
      link.classList.toggle('active', midpoint >= top && midpoint < bottom);
    }
  });
}

function onScroll() {
  if (nav) {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  }
  updateActiveNav();
}

function setDrawerState(isOpen) {
  if (!drawer || !overlay || !menuBtn) return;

  drawer.classList.toggle('open', isOpen);
  overlay.classList.toggle('visible', isOpen);
  menuBtn.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';

  if (isOpen) {
    lastFocusedElement = document.activeElement;
    drawerClose?.focus();
  } else if (lastFocusedElement instanceof HTMLElement) {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (menuBtn && drawer && overlay && drawerClose) {
  menuBtn.setAttribute('aria-controls', drawer.id);
  menuBtn.setAttribute('aria-expanded', 'false');

  menuBtn.addEventListener('click', () => setDrawerState(true));
  drawerClose.addEventListener('click', () => setDrawerState(false));
  overlay.addEventListener('click', () => setDrawerState(false));
  drawer.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setDrawerState(false)));

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && drawer.classList.contains('open')) {
      setDrawerState(false);
    }
  });
}

if ('IntersectionObserver' in window) {
  const fadeObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          fadeObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -60px 0px' }
  );

  document.querySelectorAll('.fade-in').forEach(element => fadeObserver.observe(element));
} else {
  document.querySelectorAll('.fade-in').forEach(element => element.classList.add('visible'));
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    const target = document.querySelector(href);
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* Site is light-only; drop any saved dark-mode preference. */
try { localStorage.removeItem('theme'); } catch (e) {}
