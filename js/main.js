/* Da Renegade — main.js */

/* ─── NAV: scroll state ─────────────────────────────────── */
const nav = document.getElementById('nav');
const scrollThreshold = 60;

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > scrollThreshold);
}, { passive: true });

/* ─── NAV: mobile toggle ─────────────────────────────────── */
const navToggle   = document.getElementById('navToggle');
const navLinks    = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.classList.toggle('open', isOpen);
  navToggle.setAttribute('aria-expanded', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

navLinks.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

/* Close mobile nav when clicking outside */
document.addEventListener('click', (e) => {
  if (navLinks.classList.contains('open') &&
      !nav.contains(e.target)) {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});

/* ─── SCROLL REVEAL ──────────────────────────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ─── SMOOTH SCROLL (fallback for older browsers) ───────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = nav.offsetHeight + 16;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ─── FOOTER YEAR ────────────────────────────────────────── */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ─── CONTACT FORM (placeholder handler) ────────────────── */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const btn = contactForm.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;

    /* Simple field validation */
    const name    = contactForm.querySelector('#name').value.trim();
    const email   = contactForm.querySelector('#email').value.trim();
    const message = contactForm.querySelector('#message').value.trim();

    if (!name || !email || !message) {
      showFormMessage('Please fill in all required fields.', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      showFormMessage('Please enter a valid email address.', 'error');
      return;
    }

    /* Simulate submission — replace with Formspree fetch or backend call */
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
      showFormMessage('Message received. I\'ll get back to you ASAP.', 'success');
      contactForm.reset();
      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalText;
        removeFormMessage();
      }, 4000);
    }, 1400);
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showFormMessage(text, type) {
  removeFormMessage();
  const msg = document.createElement('p');
  msg.className = 'form__feedback';
  msg.textContent = text;
  msg.style.cssText = `
    margin-top: 0.75rem;
    padding: 0.75rem 1rem;
    border-radius: 6px;
    font-size: 0.88rem;
    font-weight: 600;
    background-color: ${type === 'success' ? 'rgba(29,185,84,0.15)' : 'rgba(192,57,43,0.15)'};
    border: 1px solid ${type === 'success' ? '#1DB954' : '#c0392b'};
    color: ${type === 'success' ? '#1DB954' : '#e74c3c'};
  `;
  contactForm.appendChild(msg);
}

function removeFormMessage() {
  const existing = contactForm.querySelector('.form__feedback');
  if (existing) existing.remove();
}
