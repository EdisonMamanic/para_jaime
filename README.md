# Cumpleaños Jaime 🤍

Experiencia web interactiva de cumpleaños, 100% estática, lista para GitHub Pages.

---

## Tesis visual

Una carta nocturna íntima. No una celebración ruidosa: una conversación privada que sucede a las 3 de la mañana. El fondo es el cielo de una habitación oscura donde caen, muy despacio, palabras y corazones. Las escenas son páginas de un cuaderno, no slides de presentación.

---

## Hero — Pantalla del Contador

**Concepto:** El tiempo que falta, presentado como algo poético, no como un marcador deportivo.
**Jerarquía:** 1. Los números del countdown (lo que se lee de lejos). 2. El titular "Su día especial está por llegar". 3. El subtítulo emocional. 4. El botón inactivo como promesa.
**Composición:** Columna central estrecha, vacío amplio a los lados, fondo oscuro. Las tarjetas del contador se organizan en fila horizontal centrada.
**Profundidad:** Canvas 3D fijo en background (aprobado por 3d-web-experience, ver sección 3D abajo). Las escenas viven sobre él.
**Tipografía y color:** Titles en Cormorant Garamond (--font-serif). Párrafos en Inter (--font-sans). Colores de --color-cream, --color-ivory, --color-rose, --color-gold.
**Medio:** Canvas con lluvia de corazones y frases. Sin foto en el hero.
**CTA:** "Abrir su regalo" — aparece cuando el countdown llega a cero, o manualmente con el modo demostración.
**Relación con la marca:** Lo romántico doméstico: una carta escrita a mano, una caja de regalo, una polaroid inclinada.
**Movimiento:** Al cargar, el título y las tarjetas entran con un fade + translateY de --dur-enter. El canvas cae en bucle suave. El resto de la UI queda quieto.

---

## Decisión 3D (3d-web-experience)

**¿El usuario entiende mejor el producto viendo su forma, interior o entorno?** No aplica; el producto es una carta emocional. El canvas es ambiental, no explicativo.
**¿La marca se reconoce en un material, un objeto o un espacio?** El espacio nocturno y los elementos flotantes (corazones, palabras) son el ambiente del proyecto.
**¿El mensaje principal sigue legible sin el canvas?** Sí. Todas las escenas son HTML puro sobre el canvas.
**¿En móvil lento, una imagen fija cuenta la misma idea?** Sí. Con prefers-reduced-motion se muestra un fondo estrellado estático.

**Decisión: Canvas 2D (no Three.js).** El brief pide una "ilusión de perspectiva 3D" con elementos simples (corazones, textos, miniaturas). Esto se resuelve con Canvas 2D con escala por profundidad (eje Z simulado), que pesa ~0 KB de dependencias, en lugar de cargar Three.js (~130 KB gzip) para dibujar corazones. Se usa Canvas API nativa con perspectiva simulada por tamaño y opacidad. Resultado: más ligero, más controlable, mismo efecto visual.

---

## Tailwind

No se usa Tailwind. Toda la estética vive en tokens.css y components.css.

---

## Cómo personalizar

### Cambiar textos
Edita directamente `index.html`. Los textos de la carta están en la sección `#scene-4`.

### Añadir fotos
Coloca imágenes en `assets/img/` y actualiza los `src` de los elementos `.polaroid` en `index.html`.
Dimensión recomendada: 400×500 px, formato JPEG o WebP.

### Música de fondo
Coloca tu archivo de audio en `assets/audio/musica.mp3`.
Formatos soportados: MP3, OGG, AAC.

### Video especial
Coloca tu video en `assets/video/mensaje.mp4`.
Formato recomendado: MP4 H.264, máximo 50 MB.

### Fecha del cumpleaños
En `js/countdown.js`, línea 3, cambia la fecha objetivo:
```js
const TARGET = new Date('2027-01-02T00:00:00');
```

---

## Despliegue en GitHub Pages

1. Sube el repositorio a GitHub.
2. Ve a Settings → Pages → Source: Deploy from a branch.
3. Selecciona la rama `main` y la carpeta `/` (o el subdirectorio si corresponde).
4. La URL será: `https://tuusuario.github.io/repo/sites/cumpleanos-jaime/`

---

## Afirmaciones pendientes de verificar (marcadas en el HTML)

- El texto de la carta en `#scene-4` es un borrador. Debe personalizarse con recuerdos y anécdotas reales.
- Los placeholders de las polaroids (`assets/img/`) deben reemplazarse con fotos reales de la pareja.
- La canción en `assets/audio/musica.mp3` no está incluida; debe añadirse manualmente.
- El video en `assets/video/mensaje.mp4` no está incluido; debe grabarse y añadirse.

---

## Tokens de movimiento (motion-language)

Los tokens de duración, easing y desplazamiento viven exclusivamente en `css/tokens.css`. No se redefinieron en ningún otro archivo.
