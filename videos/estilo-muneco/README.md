# Vídeos estilo muñeco
Vídeo del fuego: `HTML=fuego.html node render.cjs salida.mp4 voz.mp3`.

Vídeo de 2027: `HTML=2027.html node render.cjs salida.mp4 voz.mp3`.

Vídeo de disciplina: `HTML=disciplina.html node render.cjs salida.mp4 voz.mp3`.

`node render.cjs salida.mp4 [voz.mp3]`. El texto está en `guion.js`, las escenas en `escenas.js`. Para sincronizar con una voz, crear `tiempos.js` con `window.TIEMPOS=[[inicio,fin],...]`, un par por palabra.
