/**
 * audio.js — Reproductor de música de fondo
 *
 * Estrategia de autoplay:
 *   1. Al cargar la página se intenta audio.play() directamente.
 *   2. Si el navegador bloquea el autoplay (política de interacción),
 *      se adjunta un listener pasivo al documento para disparar
 *      la reproducción en el primerísimo toque o clic del usuario,
 *      sin que tenga que buscar el botón.
 *   3. El botón flotante siempre muestra el estado real y permite
 *      silenciar o reanudar en cualquier momento.
 *
 * No usa innerHTML. No expone secretos. No llama a terceros.
 */

const audio = document.getElementById('bg-audio');
const btn   = document.getElementById('btn-audio');
const svgEl = btn?.querySelector('svg');

if (!audio || !btn) {
  throw new Error('audio o btn-audio no encontrado');
}

// ——— Estado ———
let isPlaying  = false;
let hasStarted = false; // true en cuanto el audio arranca la primera vez

// ——— Iconos SVG inline (sin innerHTML — atributo por atributo) ———
// Icono "pausa": dos barras verticales.
// Icono "música": nota musical (path de Material Symbols).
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
  btn.setAttribute('aria-label',   playing ? 'Pausar música de fondo'    : 'Reproducir música de fondo');
  btn.setAttribute('aria-pressed', String(playing));
}

function setPlaying(state) {
  isPlaying = state;
  btn.classList.toggle('is-playing', state);
  setIcon(state);
  setLabel(state);
}

// ——— Reproductor ———
async function play() {
  try {
    audio.volume = 0.7;
    await audio.play();
    setPlaying(true);
    hasStarted = true;
  } catch {
    setPlaying(false);
  }
}

function pause() {
  audio.pause();
  setPlaying(false);
}

// ——— Autoplay inmediato al cargar ———
// Se ejecuta en DOMContentLoaded (el módulo ya se carga diferido,
// pero el documento puede estar listo; play() falla silenciosamente
// si el navegador bloquea y el fallback táctil toma el relevo).
document.addEventListener('DOMContentLoaded', () => {
  play();
}, { once: true });

// ——— Fallback: primer toque / clic en cualquier parte del documento ———
// Se activa solo si el autoplay fue bloqueado.
function attachFirstInteraction() {
  const handler = async (e) => {
    // No capturar el clic en el propio botón de audio (ya lo maneja su listener).
    if (e.target === btn || btn.contains(e.target)) return;
    if (hasStarted) {
      document.removeEventListener('pointerdown', handler);
      return;
    }
    document.removeEventListener('pointerdown', handler);
    await play();
  };
  document.addEventListener('pointerdown', handler, { passive: true });
}

// Solo adjuntamos el fallback táctil cuando sabemos que el archivo existe.
audio.addEventListener('canplay', () => {
  if (!hasStarted) attachFirstInteraction();
}, { once: true });

// ——— Botón flotante: alterna reproducción / pausa ———
btn.addEventListener('click', async () => {
  if (isPlaying) {
    pause();
  } else {
    await play();
  }
});

// ——— Audio no disponible ———
audio.addEventListener('error', () => {
  btn.setAttribute('aria-label',    'Música no disponible');
  btn.setAttribute('aria-disabled', 'true');
  btn.style.opacity = '0.35';
  btn.style.cursor  = 'default';
}, { once: true });

// ——— Visibilidad de pestaña ———
document.addEventListener('visibilitychange', () => {
  if (document.hidden && isPlaying) {
    audio.pause();
    // isPlaying permanece true para retomar al volver
  } else if (!document.hidden && isPlaying) {
    audio.play().catch(() => {/* silencioso */});
  }
});

// Estado visual inicial: encendido (el play() real lo confirmará o no)
setIcon(true);
// Cuando el video suena, pausar la música; al pausar/terminar, reanudar.
(function syncVideoAudio() {
  const video = document.getElementById('video-message');
  if (!video) return;

  video.addEventListener('play', () => {
    if (isPlaying) {
      audio.pause();
      // Guardamos que estaba sonando para reanudar al pausar el video
      video._pausedAudio = true;
    }
  });

  const resume = () => {
    if (video._pausedAudio) {
      video._pausedAudio = false;
      audio.volume = 0.7;
      audio.play().catch(() => {/* silencioso si la política lo bloquea */});
      setPlaying(true);
    }
  };

  video.addEventListener('pause',  resume);
  video.addEventListener('ended',  resume);
})();

// ——— Limpieza ———
window.addEventListener('pagehide', () => {
  audio.pause();
});
setLabel(true);
btn.classList.add('is-playing');
