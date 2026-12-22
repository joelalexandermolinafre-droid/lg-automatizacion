# LG Automatización

Web para crear videos verticales desde el celular: subes tus videos, pegas el guion y la web crea la voz con Google AI Studio (Gemini), acelera los clips al 150%, los recorta, pone algunos en reversa y agrega subtítulos.

- Los videos se editan en el propio celular; no se suben a ningún servidor.
- La clave de Google la escribe cada persona en la web. No guardes claves en este repositorio.

`index.html` se genera a partir de `src/` y `lib/` con `node build.mjs`.

Incluye [Mediabunny](https://mediabunny.dev) y su codificador AAC (MPL 2.0, con código de FFmpeg bajo LGPL 2.1) y la fuente Baloo 2 (OFL).
