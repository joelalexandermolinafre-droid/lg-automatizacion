# Vídeos estilo foco
- `node render.cjs salida.mp4 [voz.mp3]` renderiza (requiere Playwright y ffmpeg).
- Sin `tiempos1.js` los tiempos son estimados. Para sincronizar con una voz: `window.TIEMPOS=[[inicio,fin],...]`, un par por palabra del guion, en segundos.
