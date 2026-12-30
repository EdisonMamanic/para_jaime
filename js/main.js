/**
 * main.js — Controlador de estados y cambio de escenas
 * Gestiona la navegación entre las 8 escenas sin recargar la página.
 * Usa clases CSS (is-active, is-leaving) para triggear transiciones en base.css.
 */

const TOTAL_SCENES = 8;
let currentScene = 1;
let isTransitioning = false;

/** Devuelve el nodo de una escena por su número (1-based). */
const getScene = (n) => document.getElementById(`scene-${n}`);

/**
 * Navega a la escena destino con transición de salida/entrada.
 * @param {number} next — número de escena destino (1-8)
 */
export function goToScene(next) {
  if (isTransitioning || next === currentScene) return;
  if (next < 1 || next > TOTAL_SCENES) return;

  isTransitioning = true;

  const leaving = getScene(currentScene);
  const entering = getScene(next);

  // Fase salida
  leaving.classList.add('is-leaving');
  leaving.classList.remove('is-active');

  // Limpiar la salida cuando termina la transición CSS
  const durationOut = 230; // ~80% de --dur-ui (280ms)
  setTimeout(() => {
    leaving.classList.remove('is-leaving');

    // Fase entrada
    entering.classList.add('is-active');
    currentScene = next;

    // Stagger de items de la escena entrante
    triggerStagger(entering);

    // Escena 8: arrancar crossfade
    if (next === 8) startCrossfade();

    // Escena 2: preparar la caja
    if (next === 2) resetGiftBox();

    isTransitioning = false;
  }, durationOut);
}

/** Activa la animación stagger de los .stagger-item de una escena. */
function triggerStagger(sceneEl) {
  const items = sceneEl.querySelectorAll('.stagger-item');
  // Resetear para volver a animar si se re-visita la escena
  items.forEach((el) => el.classList.remove('is-entered'));
  // forzar reflow
  void sceneEl.offsetHeight;
  items.forEach((el) => el.classList.add('is-entered'));
}

/** Stagger inicial de la escena 1 ya activa al cargar */
function initScene1() {
  const scene = getScene(1);
  triggerStagger(scene);
}

// ——— Delegación de eventos en botones de navegación ———
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-next]');
  if (!btn) return;

  // Botón desactivado
  if (btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;

  const nextScene = parseInt(btn.dataset.next, 10);
  if (Number.isNaN(nextScene)) return;

  goToScene(nextScene);
});

// ——— Caja de regalo ———
function resetGiftBox() {
  const lid = document.querySelector('.gift-lid');
  if (lid) lid.classList.remove('is-open');
}

document.addEventListener('click', (e) => {
  const giftBtn = e.target.closest('#gift-box-btn');
  if (!giftBtn) return;

  // Si ya está abierta, no repetir
  const lid = giftBtn.querySelector('.gift-lid');
  if (lid?.classList.contains('is-open')) return;

  // Abrir tapa
  if (lid) lid.classList.add('is-open');

  // Lluvia de partículas doradas
  spawnGiftParticles(giftBtn);

  // Ir a la escena 3 tras la animación
  setTimeout(() => goToScene(3), 680);
});

/** Crea partículas de confetti alrededor de la caja. */
function spawnGiftParticles(container) {
  const symbols = ['✦', '✨', '💛', '🌟', '💫', '✦'];
  const rect = container.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 3;

  for (let i = 0; i < 18; i++) {
    const p = document.createElement('span');
    p.className = 'gift-particle';
    p.setAttribute('aria-hidden', 'true');
    p.textContent = symbols[i % symbols.length];

    const angle = (Math.PI * 2 * i) / 18;
    const dist = 60 + Math.random() * 80;
    const tx = `${Math.cos(angle) * dist}px`;
    const ty = `${Math.sin(angle) * dist - 40}px`;

    p.style.cssText = `
      left: ${originX}px;
      top: ${originY}px;
      --tx: ${tx};
      --ty: ${ty};
      animation-delay: ${i * 18}ms;
      position: fixed;
    `;

    document.body.appendChild(p);

    // Limpiar nodo al terminar animación
    p.addEventListener('animationend', () => p.remove(), { once: true });
  }
}

// ——— Modal del vale de regalo ———
const wishTicket  = document.getElementById('wish-ticket');
const valeModal   = document.getElementById('vale-modal');
const valeClose   = document.getElementById('vale-modal-close');
let valeLastFocus = null;

function openVale() {
  if (!valeModal) return;
  valeLastFocus = document.activeElement;
  valeModal.removeAttribute('hidden');
  requestAnimationFrame(() => valeModal.classList.add('is-open'));
  valeClose?.focus();
  document.body.style.overflow = 'hidden';
}

function closeVale() {
  if (!valeModal) return;
  valeModal.classList.remove('is-open');
  setTimeout(() => {
    valeModal.setAttribute('hidden', '');
    document.body.style.overflow = '';
    valeLastFocus?.focus();
  }, 280);
}

if (wishTicket) {
  wishTicket.addEventListener('click', openVale);
}

valeClose?.addEventListener('click', closeVale);

valeModal?.addEventListener('click', (e) => {
  if (e.target === valeModal) closeVale();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !valeModal?.hasAttribute('hidden')) closeVale();
});

// ——— Crossfade de frases en la escena 8 ———
let crossfadeInterval = null;
let cfIndex = 0;

function startCrossfade() {
  const spans = document.querySelectorAll('#crossfade-container span');
  if (!spans.length) return;

  // Resetear
  spans.forEach((s, i) => {
    s.classList.toggle('is-visible', i === 0);
  });
  cfIndex = 0;

  // Limpiar intervalo previo
  if (crossfadeInterval) clearInterval(crossfadeInterval);

  // No arrancar el bucle con reduced motion
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    // Mostrar las tres a la vez con opacidad escalonada
    spans.forEach((s, i) => {
      s.style.position = i === 0 ? 'static' : 'static';
      s.style.transform = 'none';
      s.style.opacity = i === 0 ? '1' : '0.4';
      s.style.display = 'block';
      s.style.marginBottom = '0.3em';
    });
    // Contenedor: resetear a flujo normal
    document.getElementById('crossfade-container').style.minHeight = 'auto';
    return;
  }

  crossfadeInterval = setInterval(() => {
    spans[cfIndex].classList.remove('is-visible');
    cfIndex = (cfIndex + 1) % spans.length;
    spans[cfIndex].classList.add('is-visible');
  }, 2600);
}

// Limpiar crossfade al salir de la escena 8
function stopCrossfade() {
  if (crossfadeInterval) {
    clearInterval(crossfadeInterval);
    crossfadeInterval = null;
  }
}

// Detener crossfade al navegar fuera de escena 8
const originalGoToScene = goToScene;
// (ya manejado con el setInterval limpiado en cada llamada a startCrossfade)

// ——— Botón de reinicio ———
document.getElementById('btn-restart')?.addEventListener('click', () => {
  stopCrossfade();
  goToScene(1);
});

// ——— Detector de visibilidad: pausar animaciones cuando la pestaña se oculta ———
document.addEventListener('visibilitychange', () => {
  if (document.hidden && crossfadeInterval) {
    stopCrossfade();
  } else if (!document.hidden && currentScene === 8) {
    startCrossfade();
  }
});

// ——— Detectar vídeo disponible ———
function checkVideo() {
  const video = document.getElementById('video-message');
  const fallback = document.getElementById('video-fallback');
  if (!video || !fallback) return;

  video.addEventListener('canplay', () => {
    fallback.style.display = 'none';
    video.style.display = 'block';
  }, { once: true });

  // Si el video no carga, el fallback ya está visible por CSS
  video.addEventListener('error', () => {
    fallback.style.display = 'flex';
    video.style.display = 'none';
  }, { once: true });
}

// ——— Init ———
initScene1();
checkVideo();
