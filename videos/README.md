# Videos animados estilo títere

- `comun/`: lo que comparten todos los videos. `personaje.js` (personaje, luces, etiquetas), `render.mjs`, `sintesis.py` (instrumentos y efectos), `alinear.py`, `mezclar.sh`.
- `hilos/`, `un-dia-mas/`, `quien-eres/`, `rendirte/`, `raices/`, `remontada/`, `perdonate/`, `por-ella/`, `la-llama/`, `te-vieron-caer/`, `nadie-vendra/`, `sus-caras/`, `la-orilla/`, `levantate/`, `mirate/`, `esperanza/`, `felicito/`, `manos-de-mama/`, `te-dejaron-solo/`, `el-lunes/`, `tu-2027/`, `en-silencio/`: un video por carpeta, con `guion.json` (frases y segundo en que empieza cada una), `motor.js` (escenas y cámara) y `sonido.py` (música y efectos). La animación y el sonido siguen los tiempos del guion.

Desde esta carpeta:

1. `node comun/render.mjs un-dia-mas foto 1 5 12` saca fotogramas de prueba.
2. `python3 un-dia-mas/sonido.py ambiente.wav` crea la música y los efectos.
3. `node comun/render.mjs un-dia-mas video` crea el video sin sonido (en `un-dia-mas/salida/` o en la carpeta de `SALIDA`).
4. `comun/mezclar.sh video.mp4 voz.wav ambiente.wav final.mp4` une todo.
5. `comun/mezclar_cancion.sh video.mp4 voz.wav cancion.mp4 19 77.5 final.mp4` usa una canción (desde el segundo 19) en lugar del ambiente.
6. `comun/mezclar_voz.sh video.mp4 voz.wav final.mp4` deja solo la voz. `comun/tiempos.py` pone los tiempos de los subtítulos en el guion y `comun/escena.js` trae la cámara y los subtítulos comunes.

En "Un día más" y "No olvides quién eres" la voz (Alexander 1) va entera, sin cortes ni pausas añadidas; empieza en el segundo que indica `inicio_voz`.
Para "Hilos": `PROYECTO=videos/hilos python3 comun/alinear.py voz.mp3 voz.wav`, o `hilos/voz.py` como voz alternativa.

Necesita Node con Playwright, FFmpeg y Python con NumPy.
