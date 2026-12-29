# Video

Coloca aquí el video de mensaje personal con el nombre exacto:

```
mensaje.mp4
```

## Formato recomendado

- Contenedor: MP4
- Códec de video: H.264 (AVC)
- Códec de audio: AAC
- Resolución: 1280×720 (720p) o 1920×1080 (1080p)
- Tamaño máximo recomendado: 50 MB (para GitHub Pages)
- Orientación: horizontal (16:9) o vertical (9:16, para grabaciones desde móvil)

## Comprimir el video

Si el archivo es demasiado grande, puedes comprimirlo con HandBrake (gratuito):
1. Descarga HandBrake: https://handbrake.fr
2. Abre tu video y selecciona el preset "Web > Gmail Large 3 Minutes"
3. Ajusta la calidad RF a 28-32 para reducir el tamaño.

## Comportamiento en la web

- Si el archivo `mensaje.mp4` no existe, se muestra un fallback visual elegante.
- El video no hace autoplay para respetar las preferencias del usuario.
- El usuario controla la reproducción con los controles nativos del navegador.
