# Hilos: video animado estilo títere

- `guion.json`: frases y segundo en que empieza cada una. La animación y el sonido se acomodan a esos tiempos.
- `motor.js`: personaje, escenas (teatro y escalera), cámara y efectos.
- `render.mjs`: `node render.mjs foto 1 5 12` saca fotogramas sueltos; `node render.mjs video` crea el video sin sonido.
- `sonido.py`: `python3 sonido.py ambiente.wav` crea la música y los efectos.

Necesita Node con Playwright, FFmpeg y Python con NumPy. 

- `alinear.py`: `python3 alinear.py voz.mp3 voz.wav` toma una narración ya grabada (ElevenLabs u otra), añade aire entre párrafos (salvo con `--sin-aire`) y ajusta los tiempos de `guion.json`.
- `voz.py`: alternativa con una voz masculina libre (Kokoro).
- `mezclar.sh`: une video, voz y música en el archivo final.

Orden: `alinear.py` (o `voz.py`), `sonido.py`, `render.mjs video`, `mezclar.sh`.
