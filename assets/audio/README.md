# Audio

Coloca aquí el archivo de música de fondo con el nombre exacto:

```
musica.mp3
```

## Formatos soportados

| Formato | Extensión | Compatibilidad |
|---------|-----------|----------------|
| MP3     | .mp3      | Todos los navegadores modernos |
| AAC     | .m4a      | Safari, Chrome, Firefox |
| OGG     | .ogg      | Chrome, Firefox (no Safari) |

Si usas OGG, añade también el elemento `<source>` en `index.html`:
```html
<source src="./assets/audio/musica.ogg" type="audio/ogg">
```

## Recomendaciones

- Duración: entre 2 y 4 minutos, en bucle (loop).
- Bitrate: 128 kbps es suficiente para música de fondo.
- Géneros que funcionan bien: piano suave, ambient, acoustic.
- El volumen de inicio es 0.3 (30%). Ajústalo en `js/audio.js`, línea `audio.volume = 0.3`.
