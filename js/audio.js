/**
 * audio.js — Reproductor de música de fondo
 * Reglas de autoplay del navegador:
 *   - El audio no puede iniciar sin interacción del usuario.
 *   - Arrancamos en muted y esperamos el primer clic o toque en cualquier parte.
 *   - El botón flotante alterna reproducción / pausa.
 * No usa innerHTML. No expone secretos. No llama a terceros.
 */

const audio  = document.getElementById('bg-audio');
const btn    = document.getElementById('btn-audio');
const svgEl  = btn?.querySelector('svg');

if (!audio || !btn) {
  // Si los elementos no existen, el módulo no hace nada.
  throw new Error('audio o btn-audio no encontrado');
}

let isPlaying  = false;
let hasStarted = false; // primera interacción recibida

// ——— Iconos SVG (paths de nota musical / pausa) ———
// Usando textContent en SVG: seguro, sin innerHTML.
const PATH_MUSIC = 'M9 3v10.55A4 4 0 1 0 11 17V7h4V3H9z';
const PATH_PAUSE = 'M6 19h4V5H6v14zm8-14v14h4V5h-4z';

function setIcon(playing) {
  if (!svgEl) return;
  let path = svgEl.querySelector('path');
  if (!path) {
    path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svgEl.appendChild(path);
  }
  path.setAttribute('d', playing ? PATH_PAUSE : PATH_MUSIC);
}

function setLabel(playing) {
  btn.setAttribute('aria-label', playing ? 'Pausar música de fondo' : 'Reproducir música de fondo');
  btn.setAttribute('aria-pressed', String(playing));
}

function setPlaying(state) {
  isPlaying = state;
  btn.classList.toggle('is-playing', state);
  setIcon(state);
  setLabel(state);
}

// ——— Reproducción ———
async function play() {
  if (!audio.src && !audio.querySelector('source')?.src) return;
  try {
    audio.volume = 0.45;
    audio.muted  = false;
    await audio.play();
    setPlaying(true);
  } catch {
    // El navegador rechazó el play (política de autoplay)
    setPlaying(false);
  }
}

function pause() {
  audio.pause();
  setPlaying(false);
}

// ——— Botón principal ———
btn.addEventListener('click', async () => {
  hasStarted = true;
  if (isPlaying) {
    pause();
  } else {
    await play();
  }
});

// ——— Primera interacción: intentar arrancar música silenciosa ———
// Solo si el archivo existe (lo verificamos con un error de media)
let firstInteractionAttached = false;

function attachFirstInteraction() {
  if (firstInteractionAttached) return;
  firstInteractionAttached = true;

  const handler = async () => {
    if (hasStarted) return; // ya lo gestionó el botón
    hasStarted = true;
    document.removeEventListener('click',      handler);
    document.removeEventListener('touchstart', handler);
    document.removeEventListener('keydown',    handler);

    // Arrancar con volumen bajo para no sorprender
    audio.volume = 0.3;
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      // Silencioso si falla — el usuario puede usar el botón manualmente
    }
  };

  document.addEventListener('click',      handler, { once: false, passive: true });
  document.addEventListener('touchstart', handler, { once: false, passive: true });
  document.addEventListener('keydown',    handler, { once: false, passive: true });
}

// Solo adjuntar si el audio puede cargarse (el archivo existe)
audio.addEventListener('canplay', () => {
  attachFirstInteraction();
}, { once: true });

// Si el archivo no existe, no molestamos al usuario
audio.addEventListener('error', () => {
  // Sin archivo de audio — el botón queda visible pero inactivo
  btn.setAttribute('aria-label', 'Música no disponible');
  btn.setAttribute('aria-disabled', 'true');
  btn.style.opacity = '0.35';
  btn.style.cursor  = 'default';
}, { once: true });

// ——— Visibilidad de pestaña: pausar al minimizar ———
document.addEventListener('visibilitychange', () => {
  if (document.hidden && isPlaying) {
    audio.pause();
    // No cambiamos isPlaying para retomar al volver
  } else if (!document.hidden && isPlaying) {
    audio.play().catch(() => {/* silencioso */});
  }
});

// ——— Limpieza ———
window.addEventListener('pagehide', () => {
  audio.pause();
});

// Estado inicial del icono
setIcon(false);
setLabel(false);
