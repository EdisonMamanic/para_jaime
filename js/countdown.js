/**
 * countdown.js — Reloj regresivo hasta el 2 de enero de 2027
 * Actualiza los 4 dígitos cada segundo con animación de tick.
 *
 * NOTA: El botón principal "ABRIR TU REGALO 🎁" está SIEMPRE ACTIVO,
 * sin importar si el contador llegó a cero o no.
 * El contador es decorativo: muestra el tiempo restante pero nunca
 * bloquea el flujo de la experiencia.
 */

// Fecha objetivo: 2 de enero de 2027 a las 00:00:00 hora local
const TARGET = new Date('2027-01-02T00:00:00');

const elDays    = document.getElementById('cd-days');
const elHours   = document.getElementById('cd-hours');
const elMinutes = document.getElementById('cd-minutes');
const elSeconds = document.getElementById('cd-seconds');
const btnGift   = document.getElementById('btn-open-gift');

let tickInterval = null;

/** Formatea un número a dos dígitos como mínimo. */
const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

/**
 * Actualiza el contenido de un nodo si el valor cambió.
 * Añade la clase js-ticked para triggear el keyframe digit-tick.
 */
function updateDigit(el, newVal) {
  if (!el) return;
  if (el.textContent === newVal) return;
  el.textContent = newVal;
  el.classList.remove('js-ticked');
  void el.offsetWidth; // reflow para reiniciar keyframe
  el.classList.add('js-ticked');
}

/** Calcula la diferencia entre ahora y TARGET. */
function getTimeLeft() {
  const diff = TARGET.getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };

  const totalSeconds = Math.floor(diff / 1000);
  const days    = Math.floor(totalSeconds / 86400);
  const hours   = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, done: false };
}

/** Tick principal: actualiza dígitos cada segundo. */
function tick() {
  const { days, hours, minutes, seconds } = getTimeLeft();
  updateDigit(elDays,    pad(days));
  updateDigit(elHours,   pad(hours));
  updateDigit(elMinutes, pad(minutes));
  updateDigit(elSeconds, pad(seconds));
}

/** Arranca el contador. El botón siempre queda activo. */
function startCountdown() {
  // Asegurar que el botón esté siempre habilitado — sin bloqueos
  if (btnGift) {
    btnGift.disabled = false;
    btnGift.removeAttribute('aria-disabled');
  }

  tick(); // primer render inmediato
  tickInterval = setInterval(tick, 1000);
}

// Pausar cuando la pestaña está oculta
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearInterval(tickInterval);
  } else {
    tick();
    const { done } = getTimeLeft();
    if (!done) tickInterval = setInterval(tick, 1000);
  }
});

// Limpiar al descargar la página
window.addEventListener('pagehide', () => {
  clearInterval(tickInterval);
});

startCountdown();
