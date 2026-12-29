# Imágenes

Coloca aquí las fotos para las polaroids. Las escenas 3 y 5 usan placeholders SVG inline hasta que añadas imágenes reales.

## Escena 3 — Portada (4 polaroids pequeñas alrededor del título)

Los `src` de estas imágenes están en `index.html`, sección `#scene-3`.
Dimensión recomendada: **200×200 px** (cuadrada), formato JPEG o WebP.

## Escena 5 — Mosaico de recuerdos (8 polaroids)

Los `src` están en `index.html`, sección `#scene-5`.
Dimensión recomendada: **400×400 px** (cuadrada), formato JPEG o WebP.

## Cómo sustituir un placeholder

Encuentra el elemento en `index.html`:
```html
<img class="polaroid__photo"
  src="data:image/svg+xml,..."
  alt="Foto 1 — añade tu descripción"
  width="130" height="130"
  loading="lazy">
```

Reemplaza el `src` con la ruta relativa a tu foto:
```html
<img class="polaroid__photo"
  src="./assets/img/foto-playa.jpg"
  alt="Nosotros en la playa, verano 2024"
  width="130" height="130"
  loading="lazy">
```

Recuerda actualizar también el `alt` con una descripción real de la foto.

## Formatos recomendados

| Uso | Formato | Por qué |
|-----|---------|---------|
| Fotos | JPEG (.jpg) | Mejor compresión para fotografía |
| Fotos con transparencia | WebP (.webp) | Más ligero que PNG |
| Logos o iconos | SVG (.svg) | Escalable sin pérdida |

## Optimización

Comprime las fotos antes de subirlas:
- **Squoosh** (online, gratuito): https://squoosh.app
- **TinyJPG** (online, gratuito): https://tinyjpg.com
- Objetivo: cada foto por debajo de 150 KB.
