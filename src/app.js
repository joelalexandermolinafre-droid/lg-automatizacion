{
const $ = id => document.getElementById(id), MB = window.Mediabunny, FPS = 30;
const COLORS = ['#ffd60a', '#7ee0ff', '#ff9d7a', '#b9f27c', '#e3b7ff', '#ffffff'];
const VOICES = 'Kore firme,Puck animada,Charon informativa,Fenrir enérgica,Orus firme,Zephyr brillante,Leda juvenil,Aoede ligera,Callirrhoe relajada,Autonoe brillante,Enceladus susurrada,Iapetus clara,Umbriel relajada,Algieba suave,Despina suave,Erinome clara,Algenib grave,Rasalgethi informativa,Laomedeia animada,Achernar delicada,Alnilam firme,Schedar pareja,Gacrux madura,Pulcherrima directa,Achird amistosa,Zubenelgenubi casual,Vindemiatrix gentil,Sadachbia vivaz,Sadaltager experta,Sulafat cálida'.split(',').map(v => v.split(' '));
const API = 'https://generativelanguage.googleapis.com/v1beta/';
let clips = [], seed = 0, busy = false, cancelled = false, outUrl = null, outFile = null;
let voiceCache = { key: '', buf: null }, wake = null, audUrl = null;

/* ---------- ajustes guardados ---------- */
const store = { get(k) { try { return localStorage.getItem('lg-' + k) } catch { return null } }, set(k, v) { try { v == null ? localStorage.removeItem('lg-' + k) : localStorage.setItem('lg-' + k, v) } catch {} } };
for (const [n, d] of VOICES) $('voice').add(new Option(`${n}, ${d}`, n));
const FIELDS = ['src', 'script', 'voice', 'style', 'speed', 'cut', 'rev', 'order', 'subs', 'res'];
for (const f of FIELDS) { const v = store.get(f), e = $(f); if (v != null) e.type === 'checkbox' ? e.checked = v === '1' : e.value = v; }
if (store.get('key')) { $('gkey').value = store.get('key'); $('keep').checked = true; }
const saveKey = () => store.set('key', $('keep').checked && $('gkey').value.trim() ? $('gkey').value.trim() : null);
$('gkey').oninput = $('keep').onchange = saveKey;

function refresh() {
  $('speedO').textContent = `${$('speed').value}%`;
  $('cutO').textContent = `${$('cut').value} s`;
  $('gem').hidden = $('src').value !== 'gemini'; $('own').hidden = !$('gem').hidden;
  const w = words($('script').value).length;
  $('count').textContent = w ? `${w} palabras, unos ${Math.round(w / 2.6)} segundos` : '';
  const real = clips.length > 0, T = estimate();
  const segs = plan(real ? clips.map(c => c.dur) : [12, 9, 14], T);
  $('strip').replaceChildren(...segs.slice(0, 60).map(s => { const i = document.createElement('i'); i.style.cssText = `flex:${s.frames};background:${COLORS[s.clip % 6]}`; i.textContent = segs.length > 24 ? '' : s.rev ? '◀' : '▶'; return i; }));
  $('stripTxt').textContent = `${real ? 'Así quedará' : 'Ejemplo'}: ${segs.length} cortes, ${segs.filter(s => s.rev).length} en reversa, a ${$('speed').value}%`;
}
for (const f of FIELDS) $(f).addEventListener('input', () => { const e = $(f); store.set(f, e.type === 'checkbox' ? +e.checked : e.value); refresh(); });

/* ---------- aviso si se abre donde no se puede editar ---------- */
let framed = false; try { framed = window.top !== window; } catch { framed = true; }
const cannot = !window.VideoDecoder || !window.VideoEncoder;
if (framed || cannot) {
  $('warn').textContent = framed ? 'Esto es solo una vista previa y puede que no te deje subir videos. Abre el enlace de la web en Chrome.'
    : !window.isSecureContext ? 'Abierta como archivo, la web no puede editar videos. Ábrela en Chrome con su enlace https.'
    : 'Este navegador no puede editar videos. Abre este enlace en Chrome actualizado (Android) o Safari reciente (iPhone).';
  $('warn').hidden = false;
}

/* ---------- clips ---------- */
$('files').onchange = async e => {
  const list = [...e.target.files]; e.target.value = ''; const bad = [];
  for (const file of list) {
    $('clipNote').textContent = `Leyendo ${file.name}…`;
    try {
      const input = new MB.Input({ source: new MB.BlobSource(file), formats: MB.ALL_FORMATS });
      const track = await input.getPrimaryVideoTrack();
      if (!track) throw Error('no tiene video');
      if (cannot) throw Error('este navegador no puede editar videos, abre la web en Chrome');
      if (!await track.canDecode()) throw Error('tu navegador no puede leer este formato');
      const first = await track.getFirstTimestamp(), dur = await track.computeDuration() - first;
      if (!(dur > 0.2)) throw Error('dura muy poco');
      const thumb = document.createElement('canvas'); thumb.width = 96; thumb.height = 144;
      const f = await new MB.CanvasSink(track, { width: 96, height: 144, fit: 'cover' }).getCanvas(first + Math.min(dur / 3, 1));
      if (f) thumb.getContext('2d').drawImage(f.canvas, 0, 0);
      clips.push({ name: file.name, track, first, dur, thumb });
    } catch (err) { bad.push(`${file.name}: ${err.message}`); }
  }
  drawClips();
  if (bad.length) $('clipNote').textContent = 'No se pudo agregar: ' + bad.join('; ');
};
function drawClips() {
  $('clips').replaceChildren(...clips.map((c, i) => {
    const li = document.createElement('li'), d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small'), sp = document.createElement('span');
    b.textContent = c.name; s.textContent = `${c.dur.toFixed(1)} s`; d.append(b, s);
    const mk = (t, l, fn, off) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.setAttribute('aria-label', `${l} ${c.name}`); x.disabled = !!off; x.onclick = () => { if (!busy) { fn(); drawClips(); } }; return x; };
    sp.append(mk('↑', 'Subir', () => clips.splice(i - 1, 0, ...clips.splice(i, 1)), !i), mk('✕', 'Quitar', () => clips.splice(i, 1)));
    li.append(c.thumb, d, sp); return li;
  }));
  const tot = clips.reduce((a, c) => a + c.dur, 0);
  $('clipNote').textContent = clips.length ? `${clips.length} videos, ${tot.toFixed(0)} s en total` : 'Agrega uno o varios, en el orden del guion. No se suben a internet: se editan en tu celular.';
  refresh();
}

/* ---------- plan de cortes ---------- */
const words = t => t.trim().split(/\s+/).filter(Boolean);
const estimate = () => voiceCache.buf && voiceCache.key === voiceKey() ? voiceCache.buf.duration : Math.max(4, words($('script').value).length / 2.6 || 20);
const rnd = n => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
// Reparte la duración total en cortes. Cada corte: clip, cuadros, inicio en el clip (s) y si va en reversa.
function plan(durs, T) {
  const total = Math.max(1, Math.ceil(T * FPS)), cut = +$('cut').value * FPS, speed = $('speed').value / 100, every = +$('rev').value, n = durs.length, list = [];
  if ($('order').value === 'seq') {
    const m = Math.max(1, Math.round(total / n / cut));
    for (let c = 0; c < n; c++) for (let j = 0; j < m; j++) list.push({ clip: c, j, m });
  } else {
    const k = Math.max(n, Math.round(total / cut));
    for (let i = 0; i < k; i++) list.push({ clip: i % n, j: Math.floor(i / n), m: Math.ceil((k - i % n) / n) });
  }
  const used = list.slice(0, total), off = every > 1 ? seed % every : 0;
  return used.map((s, i) => {
    const a = Math.round(i * total / used.length), b = Math.round((i + 1) * total / used.length), D = durs[s.clip], need = (b - a) / FPS * speed;
    const room = Math.max(0, D - need), step = s.m > 1 ? room / (s.m - 1) : room;
    let start = s.m > 1 ? step * s.j : 0;
    if (seed) start = Math.min(room, Math.max(0, start + (rnd(i + 1) - .5) * step));
    return { clip: s.clip, at: a, frames: b - a, start, speed, dur: D, rev: every > 0 && (i + off) % every === every - 1 };
  });
}
// Tiempo del clip para cada cuadro; si el clip es corto va y vuelve (nunca se congela).
function times(s) {
  const D = Math.max(0.05, s.dur - 1 / FPS), out = [];
  for (let k = 0; k < s.frames; k++) {
    let t = (s.start + (s.rev ? s.frames - 1 - k : k) / FPS * s.speed) % (2 * D);
    out.push(t > D ? 2 * D - t : t);
  }
  return out;
}

/* ---------- voz ---------- */
class Friendly extends Error {}
const check = () => { if (cancelled) throw new Friendly('Cancelado.'); };
async function call(path, key, body) {
  let r;
  for (let i = 0; ; i++) {
    try { r = await fetch(API + path, { method: body ? 'POST' : 'GET', headers: { 'x-goog-api-key': key, ...(body && { 'content-type': 'application/json' }) }, body: body && JSON.stringify(body) }); }
    catch { throw new Friendly('No pude conectar con Google. Revisa tu internet y vuelve a intentar.'); }
    if (r.status < 500 || i === 2) break;
    await new Promise(f => setTimeout(f, 1500 * (i + 1)));
  }
  const j = await r.json().catch(() => ({}));
  if (r.ok) return j;
  const m = j.error?.message || `Error ${r.status}`;
  if (/API key|API_KEY/i.test(m + JSON.stringify(j.error?.details || ''))) throw new Friendly('Google rechazó la clave. Revisa que esté completa o crea otra en AI Studio.');
  if (r.status === 429) throw new Friendly('Llegaste al límite de voz de tu cuenta de Google. Espera un poco (o hasta mañana si es el límite diario) y vuelve a intentar.\nDetalle: ' + m.slice(0, 200));
  const e = new Friendly('Google respondió con un error: ' + m.slice(0, 250)); e.status = r.status; throw e;
}
let model = null;
async function findModel(key) {
  if (model?.key === key) return model.name;
  const j = await call('models?pageSize=1000', key), names = (j.models || []).map(m => m.name.replace('models/', '')).filter(n => /tts/.test(n));
  const best = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview'].find(n => names.includes(n)) || names[0];
  if (!best) throw new Friendly('Tu clave no tiene acceso a ningún modelo de voz de Gemini.');
  model = { key, name: best }; return best;
}
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function decode(bytes) { const c = new OfflineAudioContext(1, 1, 48000); return c.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)); }
async function toBuffer(data, mime) {
  const by = b64(data);
  if (!/L16|pcm/i.test(mime) || String.fromCharCode(...by.slice(0, 4)) === 'RIFF') return decode(by);
  const rate = +(/rate=(\d+)/.exec(mime)?.[1] || 24000), n = by.length >> 1, dv = new DataView(by.buffer), buf = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: rate }), ch = buf.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = dv.getInt16(i * 2, true) / 32768;
  return buf;
}
// Guiones largos: partes de hasta 3000 letras, cortadas al final de una frase.
function parts(t) {
  const out = []; let cur = '';
  for (const s of t.match(/[^.!?…\n]+[.!?…\n]*/g) || [t]) { if (cur && (cur + s).length > 3000) { out.push(cur.trim()); cur = ''; } cur += s; }
  if (cur.trim()) out.push(cur.trim()); return out;
}
async function speak(text, key) {
  const name = await findModel(key), tone = $('style').value, v = $('voice').value;
  const body = cfg => ({ contents: [{ parts: [{ text: (tone ? `Lee en español latino, con tono ${tone}: ` : 'Lee en español latino: ') + '\n' + text }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: cfg } } });
  let j;
  try { j = await call(`models/${name}:generateContent`, key, body({ prebuiltVoiceConfig: { voiceName: v } })); }
  catch (e) { if (e.status !== 400) throw e; j = await call(`models/${name}:generateContent`, key, body({ voice: v })); }
  const ps = (j.candidates?.[0]?.content?.parts || []).filter(p => p.inlineData?.data);
  if (!ps.length) throw new Friendly('Google no devolvió audio para este guion' + (j.promptFeedback?.blockReason || j.candidates?.[0]?.finishReason ? ` (${j.promptFeedback?.blockReason || j.candidates[0].finishReason})` : '') + '. Cambia un poco el texto y vuelve a intentar.');
  return Promise.all(ps.map(p => toBuffer(p.inlineData.data, p.inlineData.mimeType || 'audio/L16;rate=24000')));
}
async function join(bufs) {
  const gap = .25, T = bufs.reduce((a, b) => a + b.duration, 0) + gap * (bufs.length - 1), c = new OfflineAudioContext(2, Math.ceil(T * 48000), 48000); let t = 0;
  for (const b of bufs) { const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(t); t += b.duration + gap; }
  const r = await c.startRendering(); let pk = 0;
  for (let k = 0; k < 2; k++) for (const x of r.getChannelData(k)) pk = Math.max(pk, Math.abs(x));
  if (pk > .001) for (let k = 0; k < 2; k++) { const d = r.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] *= .9 / pk; }
  return r;
}
const voiceKey = () => { const f = $('afile').files[0]; return $('src').value === 'file' ? `f|${f?.name}|${f?.size}|${f?.lastModified}` : ['g', $('voice').value, $('style').value, $('script').value.trim()].join('|'); };
async function getVoice() {
  const k = voiceKey(); if (voiceCache.buf && voiceCache.key === k) return voiceCache.buf;
  let bufs;
  if ($('src').value === 'file') {
    const f = $('afile').files[0]; if (!f) throw new Friendly('Falta el audio: elige un archivo.');
    try { bufs = [await decode(new Uint8Array(await f.arrayBuffer()))]; } catch { throw new Friendly('No pude leer ese audio. Prueba con MP3 o WAV.'); }
  } else {
    const t = $('script').value.trim(), key = $('gkey').value.trim();
    if (!t) throw new Friendly('Falta el guion.'); if (!key) throw new Friendly('Falta tu clave de Google AI Studio.');
    bufs = []; const ps = parts(t);
    for (let i = 0; i < ps.length; i++) { check(); say(`Creando la voz${ps.length > 1 ? ` (parte ${i + 1} de ${ps.length})` : ''}…`); bufs.push(...await speak(ps[i], key)); }
  }
  const buf = await join(bufs); voiceCache = { key: k, buf };
  if (audUrl) URL.revokeObjectURL(audUrl);
  audUrl = URL.createObjectURL(wav(buf)); $('aud').src = audUrl; $('aud').hidden = false; refresh(); return buf;
}
function wav(b) {
  const d = b.getChannelData(0), v = new DataView(new ArrayBuffer(44 + d.length * 2)), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  s(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, b.sampleRate, true); v.setUint32(28, b.sampleRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, d.length * 2, true);
  for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
  return new Blob([v.buffer], { type: 'audio/wav' });
}

/* ---------- subtítulos: reparte las palabras solo donde hay voz ---------- */
function captions(text, buf) {
  const ws = words(text); if (!ws.length) return [];
  const d = buf.getChannelData(0), H = Math.round(buf.sampleRate / 100), N = Math.floor(d.length / H), lv = new Float32Array(N);
  for (let i = 0; i < N; i++) { let s = 0; for (let k = 0; k < H; k++) s += d[i * H + k] ** 2; lv[i] = Math.sqrt(s / H); }
  const th = Math.max(...lv) * .04, on = Array.from(lv, x => x > th);
  for (let i = 0; i < N;) { if (on[i]) { i++; continue; } let j = i; while (j < N && !on[j]) j++; if (j - i < 12) on.fill(true, i, j); i = j; }
  const voiced = []; on.forEach((o, i) => o && voiced.push(i / 100)); if (!voiced.length) return [];
  const wt = ws.map(w => { const digits = (w.match(/\d/g) || []).length; return 1.5 + w.replace(/[^\p{L}]/gu, '').length + digits * 4; }), sum = wt.reduce((a, b) => a + b, 0);
  let acc = 0; const at = f => voiced[Math.min(voiced.length - 1, Math.floor(f * voiced.length))];
  const tw = ws.map((w, i) => { const s = at(acc / sum); acc += wt[i]; return { w: w.replace(/^[«"“(]+|[.,;:»"”)]+$/g, '').toLocaleUpperCase('es'), s, stop: /[.,;:!?…]$/.test(w) }; });
  const groups = []; let g = [];
  tw.forEach((x, i) => { g.push(x); if (g.length === 3 || x.stop || i === tw.length - 1 || g.reduce((a, y) => a + y.w.length, 0) > 15) { groups.push(g); g = []; } });
  return groups;
}
function drawCaption(c, groups, t, W, H) {
  let g = null; for (const x of groups) { if (x[0].s <= t) g = x; else break; } if (!g) return;
  let a = 0; g.forEach((x, i) => { if (x.s <= t) a = i; });
  let fs = W * .078; const font = () => c.font = `900 ${fs}px system-ui,Roboto,Arial,sans-serif`; font();
  const max = W * .84, rows = []; let gap = fs * .32, row = [], rw = 0;
  const widest = Math.max(...g.map(x => c.measureText(x.w).width)); if (widest > max) { fs *= max / widest; font(); gap = fs * .32; }
  g.forEach((x, i) => { const w = c.measureText(x.w).width; if (row.length && rw + gap + w > max) { rows.push([row, rw]); row = []; rw = 0; } rw += (row.length ? gap : 0) + w; row.push([x.w, w, i]); }); rows.push([row, rw]);
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round'; let y = H * .66 - (rows.length - 1) * fs * .65;
  for (const [r, w] of rows) {
    let x = (W - w) / 2;
    for (const [s, sw, i] of r) {
      if (i === a) { c.fillStyle = '#ffd60a'; c.beginPath(); c.roundRect(x - fs * .16, y - fs * .62, sw + fs * .32, fs * 1.2, fs * .22); c.fill(); c.fillStyle = '#111'; }
      else { c.strokeStyle = '#000'; c.lineWidth = fs * .2; c.strokeText(s, x, y); c.fillStyle = '#fff'; }
      c.fillText(s, x, y); x += sw + gap;
    }
    y += fs * 1.3;
  }
}

/* ---------- exportar ---------- */
const say = (t, bad) => { $('msg').textContent = t; $('msg').className = bad ? 'bad' : ''; };
async function* frames(sink, clip, seg) {
  const ts = times(seg).map(t => clip.first + t), up = ts.every((t, i) => !i || t >= ts[i - 1]);
  if (up) { for await (const f of sink.canvasesAtTimestamps(ts)) yield f?.canvas; return; }
  // Reversa: por grupos de 10 cuadros, para no llenar la memoria del celular.
  for (let i = 0; i < ts.length; i += 10) {
    const idx = ts.slice(i, i + 10).map((t, k) => [t, k]).sort((a, b) => a[0] - b[0]), got = []; let q = 0;
    for await (const f of sink.canvasesAtTimestamps(idx.map(x => x[0]))) got[idx[q++][1]] = f?.canvas;
    for (let k = 0; k < idx.length; k++) yield got[k];
  }
}
async function render(buf) {
  const W = +$('res').value, H = W * 16 / 9, rate = W === 1080 ? 9e6 : 5e6;
  const codec = await MB.getFirstEncodableVideoCodec(['avc', 'vp9', 'av1'], { width: W, height: H });
  if (!codec) throw new Friendly('Este navegador no puede crear videos. Actualiza Chrome (Android) o el iPhone, o prueba la calidad 720.');
  if (!await MB.canEncodeAudio('aac')) MediabunnyAacEncoder.registerAacEncoder();
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d', { alpha: false });
  const out = new MB.Output({ format: new MB.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new MB.BufferTarget() });
  const vs = new MB.CanvasSource(cv, { codec, quality: new MB.Quality({ bitrate: rate }) }), as = new MB.AudioBufferSource({ codec: 'aac', quality: new MB.Quality({ bitrate: 192e3 }) });
  out.addVideoTrack(vs, { frameRate: FPS }); out.addAudioTrack(as);
  try {
    await out.start(); const sound = as.add(buf).then(() => as.close()); sound.catch(() => {});
    const segs = plan(clips.map(x => x.dur), buf.duration), total = segs.reduce((a, s) => a + s.frames, 0), caps = $('subs').checked ? captions($('script').value, buf) : [], t0 = performance.now(); let n = 0;
    for (const s of segs) {
      const clip = clips[s.clip], sink = new MB.CanvasSink(clip.track, { width: W, height: H, fit: 'cover', poolSize: 12 });
      for await (const img of frames(sink, clip, s)) {
        check(); if (img) c.drawImage(img, 0, 0);
        drawCaption(c, caps, n / FPS, W, H); await vs.add(n / FPS, 1 / FPS); n++;
        if (n % 10 === 0) { $('bar').value = n / total; const left = (performance.now() - t0) / n * (total - n) / 1000; say(`Editando: ${Math.round(n / total * 100)}%` + (n > 60 ? `, faltan unos ${left > 90 ? Math.round(left / 60) + ' min' : Math.ceil(left) + ' s'}` : '') + '\nDeja esta pantalla abierta.'); await new Promise(f => setTimeout(f)); }
      }
    }
    vs.close(); await sound; say('Guardando el video…'); await out.finalize();
  } catch (e) { await out.cancel().catch(() => {}); throw e; }
  return { blob: new Blob([out.target.buffer], { type: 'video/mp4' }), codec };
}
async function run(job) {
  if (busy) return; busy = true; cancelled = false; for (const b of ['go', 'again', 'tryVoice']) $(b).disabled = true;
  $('stop').hidden = false; $('bar').hidden = false; $('bar').removeAttribute('value'); say('Preparando…');
  try { wake = await navigator.wakeLock?.request('screen'); } catch {}
  try { await job(); } catch (e) { console.error(e); say(e instanceof Friendly ? e.message : 'Algo falló al crear el video: ' + (e?.message || e) + '\nPrueba con la calidad 720 o con menos videos.', !(e instanceof Friendly && cancelled)); }
  finally { wake?.release().catch(() => {}); wake = null; busy = false; for (const b of ['go', 'again', 'tryVoice']) $(b).disabled = false; $('stop').hidden = $('bar').hidden = true; }
}
const make = () => run(async () => {
  if (!window.VideoEncoder) throw new Friendly('Este navegador no puede editar video. Abre la web en Chrome actualizado (Android) o Safari reciente (iPhone), desde un enlace https.');
  if (!clips.length) throw new Friendly('Faltan los videos: agrega al menos uno.');
  $('out').hidden = true; const buf = await getVoice(); check(); const r = await render(buf);
  if (outUrl) URL.revokeObjectURL(outUrl);
  const d = new Date(), p = x => String(x).padStart(2, '0'), name = `LG-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.mp4`;
  outFile = new File([r.blob], name, { type: 'video/mp4' }); outUrl = URL.createObjectURL(outFile);
  $('vid').src = outUrl; $('dl').href = outUrl; $('dl').download = name; $('share').hidden = !navigator.canShare?.({ files: [outFile] });
  $('out').hidden = false; say(`Listo: ${buf.duration.toFixed(0)} segundos, ${(r.blob.size / 1e6).toFixed(1)} MB.` + (r.codec !== 'avc' ? '\nTu navegador no ofrece H.264, así que algunas apps podrían no aceptar este archivo.' : '')); $('out').scrollIntoView({ behavior: 'smooth' });
});
$('go').onclick = () => { seed = 0; make(); };
$('again').onclick = () => { seed++; make(); };
$('tryVoice').onclick = () => run(async () => { await getVoice(); say('Voz lista. Escúchala en la sección de guion.'); });
$('stop').onclick = () => { cancelled = true; say('Cancelando…'); };
$('share').onclick = () => navigator.share({ files: [outFile] }).catch(() => {});
$('afile').onchange = refresh;
window.__lg = { plan, times, captions }; // para las pruebas
refresh();
}
