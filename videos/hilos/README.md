# Hilos: video animado estilo títere

- `guion.json`: frases y segundo en que empieza cada una. La animación y el sonido se acomodan a esos tiempos.
- `motor.js`: personaje, escenas (teatro y escalera), cámara y efectos.
- `render.mjs`: `node render.mjs foto 1 5 12` saca fotogramas sueltos; `node render.mjs video` crea el video sin sonido.
- `sonido.py`: `python3 sonido.py ambiente.wav` crea la música y los efectos.

Necesita Node con Playwright, FFmpeg y Python con NumPy. Falta integrar la voz.
