/**
 * background-3d.js — Lluvia romántica con profundidad Z real en Canvas 2D
 *
 * Decisión: Canvas 2D en lugar de Three.js (ver README, sección 3D).
 * La profundidad tridimensional se simula con tres capas Z:
 *
 *   Capa Lejana  (z 0.08–0.40): elementos pequeños, baja opacidad, blur suave, lenta.
 *   Capa Media   (z 0.40–0.72): escala e opacidad intermedias, velocidad media.
 *   Capa Cercana (z 0.72–1.00): elementos grandes, nítidos, alta opacidad, más ágiles.
 *
 * Elementos que llueven:
 *   - Corazones brillantes en tonos cálidos (♥ ❤ ♡)
 *   - Frases cortas flotantes en cursiva (Te amo, Mi vida, Feliz Cumpleaños…)
 *   - Miniaturas de fotos estilo polaroid flotantes con rotación suave
 *   - Estrellas decorativas
 *
 * Para fotos usa imágenes de Unsplash vía HTTPS como placeholders reales.
 * Respeta prefers-reduced-motion: fondo estático sin bucle.
 * Pausa cuando la pestaña está oculta o el canvas sale del viewport.
 */

const canvas = document.getElementById('bg-canvas');
if (!canvas) throw new Error('bg-canvas no encontrado');

const ctx = canvas.getContext('2d');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ——— Configuración ———
const CONFIG = {
  heartCount:    48,
  wordCount:     22,
  photoCount:    10,
  starCount:     40,
  baseSpeedY:   0.22,   // px/frame a z=1
  baseSpeedX:   0.05,
  pixelRatio:   Math.min(window.devicePixelRatio || 1, 1.5),
};

// ——— Paleta luminosa champán ———
const PALETTE = {
  rose:    '#C4848C',
  roseLight: '#E8B4BA',
  gold:    '#A3704C',
  goldLight: '#C9956C',
  champagne: '#F2E6D8',
  copper:  '#8C6050',
  cream:   '#FBF8F5',
};

const HEARTS = ['♥', '❤', '♡', '♥', '❤'];  // pesos hacia llenos
const WORDS  = [
  'Te amo',
  'Mi vida',
  'Feliz Cumpleaños, Jaime',
  'Siempre juntos',
  'Eres mi lugar favorito',
  'Mi amor bonito',
  'Para siempre',
  'Contigo',
  'Feliz día, mi cielo',
];

// Fotos de Unsplash como placeholders reales (parejas, flores, luces cálidas)
// Dimensiones pequeñas para no sobrecargar — Unsplash entrega bajo demanda.
const PHOTO_URLS = [
  'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=120&q=70&fm=jpg&fit=crop',
  'https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=120&q=70&fm=jpg&fit=crop',
  'https://images.unsplash.com/photo-1468164016595-6108e4c60c8b?w=120&q=70&fm=jpg&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&q=70&fm=jpg&fit=crop',
  'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=120&q=70&fm=jpg&fit=crop',
  'https://images.unsplash.com/photo-1612865547334-09cb8cb455da?w=120&q=70&fm=jpg&fit=crop',
  'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=120&q=70&fm=jpg&fit=crop',
  'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?w=120&q=70&fm=jpg&fit=crop',
];

// Precarga de imágenes para el canvas
const photoImages = PHOTO_URLS.map((url) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = url;
  return img;
});

// ——— Redimensionado ———
function resize() {
  const dpr = CONFIG.pixelRatio;
  canvas.width  = Math.round(window.innerWidth  * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', () => {
  resize();
  if (reduced) drawStaticBackground();
});

// ——— Helpers de profundidad ———
// Devuelve la capa según z: 'far' | 'mid' | 'near'
function depthLayer(z) {
  if (z < 0.40) return 'far';
  if (z < 0.72) return 'mid';
  return 'near';
}

// ——— Clase de partícula ———
class Particle {
  constructor(type) {
    this.type = type; // 'heart' | 'word' | 'photo' | 'star'
    this._photoImg = null;
    this.reset(true);
  }

  reset(randomY = false) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    this.z = 0.08 + Math.random() * 0.92;

    // Para fotos, forzar distribución uniforme entre las tres capas
    if (this.type === 'photo') {
      // 30% lejana, 40% media, 30% cercana
      const r = Math.random();
      if (r < 0.30)       this.z = 0.10 + Math.random() * 0.28;
      else if (r < 0.70)  this.z = 0.42 + Math.random() * 0.28;
      else                this.z = 0.74 + Math.random() * 0.24;
    }

    this.x = Math.random() * W;
    this.y = randomY ? Math.random() * H * 1.2 : -60;
    this.wobble = (Math.random() - 0.5) * 0.5;
    this.phase  = Math.random() * Math.PI * 2;
    this.rot    = (Math.random() - 0.5) * 0.4; // radianes
    this.rotSpd = (Math.random() - 0.5) * 0.008;

    const layer = depthLayer(this.z);

    if (this.type === 'heart') {
      this.char  = HEARTS[Math.floor(Math.random() * HEARTS.length)];
      // Tonalidades cálidas según capa
      const hues = [PALETTE.roseLight, PALETTE.rose, PALETTE.goldLight, PALETTE.gold, PALETTE.copper];
      this.color = hues[Math.floor(Math.random() * hues.length)];
      // Tamaño proporcional a z: lejana pequeña, cercana grande
      this.size  = this.z * 28 + 6;

    } else if (this.type === 'word') {
      this.text  = WORDS[Math.floor(Math.random() * WORDS.length)];
      this.color = Math.random() > 0.55 ? PALETTE.gold : PALETTE.champagne;
      this.size  = this.z * 13 + 7;

    } else if (this.type === 'photo') {
      // Elegir imagen al azar de las precargadas
      const idx = Math.floor(Math.random() * photoImages.length);
      this._photoImg = photoImages[idx];
      // Tamaño de la polaroid según capa
      if (layer === 'far')       this.photoSize = 28 + this.z * 20;
      else if (layer === 'mid')  this.photoSize = 42 + this.z * 24;
      else                       this.photoSize = 60 + this.z * 30;

    } else {
      // star
      this.char  = '✦';
      this.color = Math.random() > 0.5 ? PALETTE.goldLight : PALETTE.champagne;
      this.size  = this.z * 10 + 3;
    }

    // Opacidad: lejana tenue, cercana nítida
    if (layer === 'far')       this.opacity = 0.12 + this.z * 0.28;
    else if (layer === 'mid')  this.opacity = 0.38 + this.z * 0.30;
    else                       this.opacity = 0.72 + this.z * 0.22;
    this.opacity = Math.min(this.opacity, 0.95);

    // Velocidad proporcional a z
    this.speedY = CONFIG.baseSpeedY * (0.4 + this.z * 1.2);
    this.speedX = CONFIG.baseSpeedX * (Math.random() - 0.5) * 2 * this.z;
  }

  update(frame) {
    this.y += this.speedY;
    this.x += this.speedX + Math.sin(this.phase + frame * 0.010) * 0.15 * this.z;
    if (this.type === 'photo') this.rot += this.rotSpd;

    const W = window.innerWidth;
    const H = window.innerHeight;
    if (this.y > H + 80 || this.x < -120 || this.x > W + 120) {
      this.reset(false);
    }
  }

  draw() {
    const layer = depthLayer(this.z);
    ctx.save();
    ctx.globalAlpha = this.opacity;

    if (this.type === 'photo') {
      this._drawPhoto(layer);
    } else {
      this._drawText(layer);
    }

    ctx.restore();
  }

  _drawText(layer) {
    // Blur leve en capa lejana — solo si el navegador lo soporta con buen rendimiento
    if (layer === 'far') ctx.filter = 'blur(1px)';

    if (this.type === 'heart') {
      ctx.font = `normal ${this.size}px sans-serif`;
    } else if (this.type === 'word') {
      ctx.font = `italic 300 ${this.size}px 'Cormorant Garamond', serif`;
    } else {
      ctx.font = `normal ${this.size}px sans-serif`;
    }
    ctx.fillStyle = this.color;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(
      this.type === 'word' ? this.text : this.char,
      this.x,
      this.y
    );
    ctx.filter = 'none';
  }

  _drawPhoto(layer) {
    const s = this.photoSize;
    const border = Math.max(3, s * 0.08);
    const captionH = Math.max(10, s * 0.22);
    const totalW = s + border * 2;
    const totalH = s + border * 2 + captionH;

    // Blur en capa lejana
    if (layer === 'far') ctx.filter = 'blur(1.5px)';

    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);

    // Sombra de la polaroid
    ctx.shadowColor = 'rgba(80, 50, 40, 0.25)';
    ctx.shadowBlur  = layer === 'near' ? 12 : 5;
    ctx.shadowOffsetY = layer === 'near' ? 4 : 2;

    // Marco blanco (papel fotográfico)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.rect(-totalW / 2, -totalH / 2, totalW, totalH);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur  = 0;
    ctx.shadowOffsetY = 0;

    // Foto interior
    if (this._photoImg && this._photoImg.complete && this._photoImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-s / 2, -totalH / 2 + border, s, s);
      ctx.clip();
      ctx.drawImage(this._photoImg, -s / 2, -totalH / 2 + border, s, s);
      ctx.restore();
    } else {
      // Placeholder mientras la imagen carga
      ctx.fillStyle = '#E8DFD6';
      ctx.fillRect(-s / 2, -totalH / 2 + border, s, s);
      ctx.font = `${s * 0.35}px sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.rose;
      ctx.fillText('♥', 0, -totalH / 2 + border + s / 2);
    }

    // Caption cursiva en la parte blanca inferior
    ctx.font = `italic 300 ${Math.max(7, s * 0.12)}px 'Cormorant Garamond', serif`;
    ctx.fillStyle = PALETTE.gold;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText('nosotros', 0, totalH / 2 - captionH / 2);

    ctx.filter = 'none';
  }
}

// ——— Crear partículas ———
function buildParticles() {
  const list = [];
  for (let i = 0; i < CONFIG.heartCount; i++)  list.push(new Particle('heart'));
  for (let i = 0; i < CONFIG.wordCount; i++)   list.push(new Particle('word'));
  for (let i = 0; i < CONFIG.photoCount; i++)  list.push(new Particle('photo'));
  for (let i = 0; i < CONFIG.starCount; i++)   list.push(new Particle('star'));
  return list;
}

// ——— Fondo estático (prefers-reduced-motion) ———
function drawStaticBackground() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  ctx.clearRect(0, 0, W, H);

  // Algunas partículas estáticas distribuidas determinísticamente
  const seed = 42;
  const rng = (i) => ((Math.sin(i * seed) + 1) / 2);

  // Corazones estáticos
  const staticItems = [
    { char: '♥', color: PALETTE.rose,     size: 14, op: 0.22 },
    { char: '♡', color: PALETTE.roseLight,size: 10, op: 0.18 },
    { char: '✦', color: PALETTE.gold,     size:  8, op: 0.16 },
    { char: '♥', color: PALETTE.goldLight,size: 12, op: 0.20 },
  ];

  for (let i = 0; i < 60; i++) {
    const sx = rng(i * 7.3)  * W;
    const sy = rng(i * 13.1) * H;
    const item = staticItems[i % staticItems.length];
    ctx.save();
    ctx.globalAlpha = item.op;
    ctx.font = `${item.size}px sans-serif`;
    ctx.fillStyle = item.color;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(item.char, sx, sy);
    ctx.restore();
  }

  // Frases estáticas
  const staticWords = ['Te amo', 'Jaime 🤍', 'Siempre'];
  staticWords.forEach((w, i) => {
    const wx = rng(i * 31.7 + 5) * W * 0.8 + W * 0.1;
    const wy = rng(i * 17.3 + 9) * H * 0.8 + H * 0.1;
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.font = `italic 300 14px 'Cormorant Garamond', serif`;
    ctx.fillStyle = PALETTE.gold;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(w, wx, wy);
    ctx.restore();
  });
}

// ——— Bucle de animación ———
let raf = null;
let frame = 0;
let paused = false;
const particles = buildParticles();

function loop() {
  if (paused) return;

  const W = window.innerWidth;
  const H = window.innerHeight;
  ctx.clearRect(0, 0, W, H);

  // Ordenar por z: las partículas lejanas se dibujan primero (atrás)
  particles.sort((a, b) => a.z - b.z);

  particles.forEach((p) => {
    p.update(frame);
    p.draw();
  });

  frame++;
  raf = requestAnimationFrame(loop);
}

function startLoop() {
  if (raf) return;
  paused = false;
  loop();
}

function stopLoop() {
  if (raf) {
    cancelAnimationFrame(raf);
    raf = null;
  }
}

// ——— Visibilidad de pestaña ———
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopLoop();
  } else if (!reduced) {
    startLoop();
  }
});

// ——— IntersectionObserver: pausar si canvas sale del viewport ———
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (reduced) return;
      if (entry.isIntersecting) startLoop();
      else stopLoop();
    });
  },
  { threshold: 0 }
);
observer.observe(canvas);

// ——— Limpieza ———
window.addEventListener('pagehide', () => {
  stopLoop();
  observer.disconnect();
});

// ——— Arranque ———
resize();

if (reduced) {
  canvas.classList.add('is-static');
  drawStaticBackground();
} else {
  startLoop();
}
