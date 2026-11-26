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

/* Keep direct-listen previews focused on one song at a time. */
document.querySelectorAll('audio').forEach(player => {
  player.addEventListener('play', () => {
    document.querySelectorAll('audio').forEach(other => {
      if (other !== player) other.pause();
    });
  });
});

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

/* ─── LIGHTBOX ───────────────────────────────────────────── */
const lightbox     = document.getElementById('lightbox');
const lightboxImg  = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const galleryItems = Array.from(document.querySelectorAll('[data-lightbox]'));
let currentIndex = 0;

function openLightbox(index) {
  currentIndex = index;
  const item = galleryItems[index];
  lightboxImg.src = item.href;
  lightboxImg.alt = item.querySelector('img').alt;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  setTimeout(() => { lightboxImg.src = ''; }, 300);
}
function showNext() { openLightbox((currentIndex + 1) % galleryItems.length); }
function showPrev() { openLightbox((currentIndex - 1 + galleryItems.length) % galleryItems.length); }

if (lightbox) {
  galleryItems.forEach((item, i) => {
    item.addEventListener('click', (e) => { e.preventDefault(); openLightbox(i); });
  });
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', showPrev);
  lightboxNext.addEventListener('click', showNext);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')    closeLightbox();
    if (e.key === 'ArrowRight') showNext();
    if (e.key === 'ArrowLeft')  showPrev();
  });
}

/* ─── CONTACT FORM ────────────────────────────────────────
   Set the <form action="https://formspree.io/f/YOUR_ID"> in index.html
   once a Formspree endpoint exists. Until then this submits nowhere,
   so we tell visitors to email directly instead of faking a success. */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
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

    const endpoint = contactForm.getAttribute('action');
    if (!endpoint) {
      showFormMessage('This form isn\'t connected yet — please email wbrenegade420@gmail.com directly.', 'error');
      return;
    }

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(contactForm)
      });

      if (response.ok) {
        btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
        showFormMessage('Message received. I\'ll get back to you ASAP.', 'success');
        contactForm.reset();
      } else {
        throw new Error('Form submission failed');
      }
    } catch (err) {
      btn.innerHTML = originalText;
      showFormMessage('Something went wrong — please email wbrenegade420@gmail.com directly.', 'error');
    } finally {
      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalText;
        removeFormMessage();
      }, 4000);
    }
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
