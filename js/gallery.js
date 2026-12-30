/**
 * gallery.js — Tarjetas de recuerdos + abanico de portada
 *
 * Flujo collage (Escena 5):
 *   1. Tarjeta cerrada (sobre 💌) → hover levita.
 *   2. Primer tap → fade-out del sobre, fade-in de la foto. Layout inmóvil.
 *   3. Segundo tap → lightbox a pantalla completa.
 *
 * Abanico portada (Escena 3):
 *   - Cualquier fan-photo abre el lightbox directamente.
 */

const HEARTS = ['♥', '❤', '♡', '🤍', '✦'];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ——— Lightbox ———
const lightbox  = document.getElementById('lightbox');
const lbImg     = document.getElementById('lightbox-img');
const lbCaption = document.getElementById('lightbox-caption');
const lbClose   = lightbox?.querySelector('.lightbox__close');

let lastFocused = null;

function openLightbox(src, alt) {
  if (!lightbox || !lbImg) return;
  lbImg.src = src;
  lbImg.alt = alt;
  // Sin caption numérico — la foto habla por sí sola
  if (lbCaption) lbCaption.textContent = '';
  lastFocused = document.activeElement;
  lightbox.removeAttribute('hidden');
  requestAnimationFrame(() => lightbox.classList.add('is-open'));
  lbClose?.focus();
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('is-open');
  setTimeout(() => {
    lightbox.setAttribute('hidden', '');
    lbImg.src = '';
    lbImg.alt = '';
    document.body.style.overflow = '';
    lastFocused?.focus();
  }, 280);
}

lbClose?.addEventListener('click', closeLightbox);

lightbox?.addEventListener('click', (e) => {
  if (e.target === lightbox || e.target === lightbox.querySelector('.lightbox__content')) {
    closeLightbox();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !lightbox?.hasAttribute('hidden')) {
    closeLightbox();
  }
});

// ——— Explosión de microcorazones desde el centro de la tarjeta ———
function spawnHearts(originRect) {
  if (reduced) return;

  const count = 14;
  const cx = originRect.left + originRect.width  / 2;
  const cy = originRect.top  + originRect.height / 2;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'heart-particle';
    p.setAttribute('aria-hidden', 'true');
    p.textContent = HEARTS[i % HEARTS.length];

    const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
    const dist  = 50 + Math.random() * 70;
    const hx    = `${Math.cos(angle) * dist}px`;
    const hy    = `${Math.sin(angle) * dist - 20}px`;
    const hr    = `${(Math.random() - 0.5) * 60}deg`;
    const delay = `${i * 30}ms`;

    p.style.cssText = `left:${cx}px;top:${cy}px;--hx:${hx};--hy:${hy};--hr:${hr};--hd:${delay};`;

    document.body.appendChild(p);
    p.addEventListener('animationend', () => p.remove(), { once: true });
  }
}

// ——— Abanico de portada (Escena 3): clic abre lightbox directamente ———
document.querySelectorAll('.fan-photo').forEach((btn) => {
  btn.addEventListener('click', () => {
    openLightbox(
      btn.dataset.fanSrc  ?? btn.querySelector('img')?.src ?? '',
      btn.dataset.fanAlt  ?? ''
    );
  });
});

// ——— Tarjetas de recuerdos (Escena 5) ———
const cards = document.querySelectorAll('.memory-card');

cards.forEach((card, idx) => {
  // Stagger del sello por índice
  const seal = card.querySelector('.memory-card__seal');
  if (seal) seal.style.setProperty('--index', idx);

  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  // Label accesible sin "Recuerdo N" — usa el alt de la imagen
  const img = card.querySelector('.memory-card__back img');
  const label = img?.alt || `Foto ${idx + 1}`;
  card.setAttribute('aria-label', `${label} — toca para revelar`);

  card.addEventListener('click', handleCardClick);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCardClick.call(card, e);
    }
  });
});

function handleCardClick(e) {
  const card = e.currentTarget ?? this;

  if (!card.classList.contains('is-open')) {
    // — Primera interacción: revelar la foto —
    // Capturar el rectángulo ANTES de añadir is-open (el frente aún es visible)
    const rect = card.getBoundingClientRect();

    card.classList.add('is-open');
    const img = card.querySelector('.memory-card__back img');
    card.setAttribute('aria-label', `${img?.alt ?? 'Foto'} — toca para ver en grande`);

    // Explosión de corazones desde el centro del sobre
    spawnHearts(rect);

    return;
  }

  // — Segunda interacción: abrir lightbox —
  const imgEl = card.querySelector('.memory-card__back img');
  if (imgEl) {
    openLightbox(imgEl.src, imgEl.alt);
  }
}
