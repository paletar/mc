const IMG_VER = ((document.querySelector('script[src*="?v="]') || {}).src || '').split('?v=')[1] || '';
'use strict';
/* =====================================================================
   MOTOR: pantalla, imágenes, letras, joystick/teclado, sonido, música,
   guardado y cambio de escenas.
   ===================================================================== */
const W = 320, H = 180;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  const k = s >= 1 ? Math.floor(s) : s;
  cv.style.width = (W * k) + 'px'; cv.style.height = (H * k) + 'px';
}
addEventListener('resize', fit); fit();

// ---------- Imágenes ----------
const IMG = {};
function loadImg(name, src) {
  return new Promise(res => { const i = new Image(); i.onload = () => { IMG[name] = i; res(); }; i.onerror = () => { console.warn('falta', src); res(); }; i.src = src + (IMG_VER ? '?v=' + IMG_VER : ''); });
}
let FONT_CHARS = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~áéíóúñÁÉÍÓÚÑ¡¿üÜ";
function loadAll(list) {
  return Promise.all(list.map(([n, s]) => loadImg(n, s)));
}

// ---------- Letras pixeladas ----------
const tinted = {};
function fontIn(color) {
  if (tinted[color]) return tinted[color];
  const f = IMG.fuente, c = document.createElement('canvas');
  c.width = f.width; c.height = f.height;
  const x = c.getContext('2d');
  x.drawImage(f, 0, 0); x.globalCompositeOperation = 'source-in';
  x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  return (tinted[color] = c);
}
function textWidth(s, k = 1) { return s.length * 8 * k; }
function drawText(s, x, y, color = '#fff', k = 1, outline = null, shadow = null) {
  if (!IMG.fuente) return;
  const put = (col, dx, dy) => {
    const atlas = fontIn(col);
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '·') { ctx.fillStyle = col; ctx.fillRect(Math.round(x + (i * 8 + 3) * k + dx), Math.round(y + 3 * k + dy), 2 * k, 2 * k); continue; }   // el puntito del medio no está en la fuente
      const idx = FONT_CHARS.indexOf(s[i] === '→' ? '>' : s[i]);
      if (idx < 0) continue;
      ctx.drawImage(atlas, idx * 8, 0, 8, 8, Math.round(x + i * 8 * k + dx), Math.round(y + dy), 8 * k, 8 * k);
    }
  };
  if (shadow) put(shadow, k, k * 2);
  if (outline) for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]]) put(outline, dx * Math.max(1, k / 2), dy * Math.max(1, k / 2));
  put(color, 0, 0);
}
function drawTextCenter(s, cx, y, color, k = 1, outline, shadow) { drawText(s, cx - textWidth(s, k) / 2, y, color, k, outline, shadow); }
function wrapLines(s, maxChars) {
  const words = s.split(' '); const lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > maxChars) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}
function panel(x, y, w, h, fill = 'rgba(15,30,70,0.85)', border = '#ffd23f') {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = border; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
}
// globito de historieta; tail = {x,y} punto al que apunta la colita
function balloon(lines, x, y, w, tail, caption = false) {
  const h = lines.length * 11 + 10;
  const ink = '#28180f', paper = caption ? '#ffe68a' : '#fffaf0';
  if (tail && !caption) {
    const bx = Math.max(x + 8, Math.min(x + w - 16, tail.x - 4)), by = tail.y > y ? y + h - 1 : y;
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.moveTo(bx - 1, by); ctx.lineTo(bx + 11, by); ctx.lineTo(tail.x, tail.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = paper;
    ctx.beginPath(); ctx.moveTo(bx + 1, by); ctx.lineTo(bx + 9, by); ctx.lineTo(tail.x + (tail.x > bx ? -1 : 1), tail.y + (tail.y > by ? -2 : 2)); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = ink; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = paper; ctx.fillRect(x, y, w, h);
  if (!caption) { ctx.fillStyle = ink; [[x - 1, y - 1], [x + w - 1, y - 1], [x - 1, y + h - 1], [x + w - 1, y + h - 1]].forEach(([a, b]) => ctx.fillRect(a, b, 2, 2)); }
  if (tail && !caption) { // repintar la unión con la colita
    const bx = Math.max(x + 8, Math.min(x + w - 16, tail.x - 4)), by = tail.y > y ? y + h - 1 : y;
    ctx.fillStyle = paper; ctx.fillRect(bx + 1, by, 9, 1);
  }
  lines.forEach((l, i) => drawText(l, x + 6, y + 6 + i * 11, ink));
  return h;
}
function heart(x, y, full) {
  const P = ['.kk.kk.', 'krrkrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...'];
  for (let j = 0; j < P.length; j++) for (let i = 0; i < 7; i++) {
    const c = P[j][i]; if (c === '.') continue;
    ctx.fillStyle = c === 'k' ? '#2a1610' : (full ? '#e8303a' : '#6a4a48');
    ctx.fillRect(x + i, y + j, 1, 1);
  }
}

// ---------- Entrada ----------
const keys = {}, hits = {}; let clicked = false;
// en la tele (navegador Android) el joystick llega como teclas raras: las traducimos
const TV_KEYS = { 19: 'ArrowUp', 20: 'ArrowDown', 21: 'ArrowLeft', 22: 'ArrowRight', 23: 'Enter', 66: 'Enter',
  96: 'KeyZ', 99: 'KeyV', 97: 'KeyX', 100: 'KeyC', 108: 'KeyP', 109: 'KeyP', 102: 'KeyX', 103: 'KeyC' };
const TV_NAMES = { GamepadA: 'KeyZ', GamepadB: 'KeyX', GamepadX: 'KeyV', GamepadY: 'KeyC', GamepadStart: 'KeyP', GamepadSelect: 'KeyP',
  DPadUp: 'ArrowUp', DPadDown: 'ArrowDown', DPadLeft: 'ArrowLeft', DPadRight: 'ArrowRight' };
let ultimaTecla = '';
function codigoDe(e) {
  if (TV_NAMES[e.key]) return TV_NAMES[e.key];
  if (e.code && e.code !== 'Unidentified') return e.code;
  if (TV_KEYS[e.keyCode]) return TV_KEYS[e.keyCode];
  if (e.keyCode >= 37 && e.keyCode <= 40) return ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'][e.keyCode - 37];
  if (e.keyCode === 13) return 'Enter';
  return 'KeyZ'; // cualquier otro botón del joystick: saltar
}
addEventListener('keydown', e => { const c = codigoDe(e); ultimaTecla = (e.key || '?') + ' ' + (e.code || '-') + ' ' + e.keyCode; keys[c] = true; hits[c] = true; if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','KeyZ','KeyX'].includes(c)) e.preventDefault(); audioInit(); });
addEventListener('keyup', e => { keys[codigoDe(e)] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
addEventListener('pointerdown', () => { clicked = true; audioInit(); });
const KEYMAP = { up: ['ArrowUp','KeyW'], down: ['ArrowDown','KeyS'], left: ['ArrowLeft','KeyA'], right: ['ArrowRight','KeyD'],
                 a: ['Space','KeyZ','Enter'], b: ['KeyX','Backspace','Escape','KeyV'], y: ['KeyC','KeyY'], start: ['KeyP'],
                 x: ['KeyV'], bRojo: ['KeyX','Backspace','Escape'],
                 gas: ['KeyW'], freno: ['KeyS'], r1: ['KeyE'], l1: ['KeyQ'] };   // carreras: gatillos (gas/freno) y R1/L1 (corazones/burbujas)   // x y bRojo: para distinguir los 4 botones de colores (el X también vale como B)
const inp = { p: {} }, prev = {}, padHeld = {};
let padOn = false;
function readInput() {
  const cur = {};
  for (const n in KEYMAP) cur[n] = KEYMAP[n].some(c => keys[c] || hits[c]);
  cur.any = Object.keys(hits).length > 0 || Object.values(keys).some(v => v) || clicked;
  const pad = {};
  if (clicked) { cur.a = true; clicked = false; }
  padOn = false;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) {
    if (!p) continue; padOn = true;
    const bt = i => !!(p.buttons[i] && p.buttons[i].pressed);
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    if (ax < -0.4 || bt(14)) pad.left = true;  if (ax > 0.4 || bt(15)) pad.right = true;
    if (ay < -0.5 || bt(12)) pad.up = true;    if (ay > 0.5 || bt(13)) pad.down = true;
    if (p.mapping !== 'standard' && p.axes.length >= 8) {
      if (p.axes[6] < -0.5) pad.left = true; if (p.axes[6] > 0.5) pad.right = true;
      if (p.axes[7] < -0.5) pad.up = true;   if (p.axes[7] > 0.5) pad.down = true;
    }
    if (bt(0)) pad.a = true;
    if (bt(1) || bt(2)) pad.b = true;
    if (bt(1)) pad.bRojo = true;
    if (bt(2)) pad.x = true;
    if (bt(3)) pad.y = true;
    if (bt(9)) pad.start = true;
    const val = i => (p.buttons[i] ? (p.buttons[i].value || (p.buttons[i].pressed ? 1 : 0)) : 0);
    if (val(7) > 0.3) pad.gas = true; if (val(6) > 0.3) pad.freno = true;
    if (bt(5)) pad.r1 = true; if (bt(4)) pad.l1 = true;
    for (const x of p.buttons) if (x && x.pressed) pad.any = true;
  }
  for (const n in pad) if (pad[n]) cur[n] = true;
  for (const c in hits) delete hits[c];
  for (const n of ['up','down','left','right','a','b','y','start','x','bRojo','gas','freno','r1','l1','any']) {
    inp.p[n] = !!cur[n] && !prev[n];
    inp[n] = !!cur[n];
    const held = (n === 'any' ? Object.values(keys).some(v => v) : KEYMAP[n].some(c => keys[c])) || !!pad[n];
    prev[n] = !!cur[n] && held;
  }
  if (inp.p.any) audioInit();
}

// ---------- Sonido ----------
let AC = null, master = null, musicGain = null;
// la música se puede apagar desde el título (botón Y); queda guardado
function musicaPrendida() { try { return localStorage.getItem('mc2_musica') !== 'no'; } catch (e) { return true; } }
function cambiarMusica() {
  const on = !musicaPrendida(); try { localStorage.setItem('mc2_musica', on ? 'si' : 'no'); } catch (e) {}
  if (musicGain && AC) musicGain.gain.setTargetAtTime(on ? 0.22 : 0, AC.currentTime, 0.05);
  return on;
}
function audioInit() {
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = 0.9; master.connect(AC.destination);
      musicGain = AC.createGain(); musicGain.gain.value = musicaPrendida() ? 0.22 : 0; musicGain.connect(master);
    }
    if (AC.state === 'suspended') AC.resume();
  } catch (e) {}
}
function tone(freq, t, dur, type = 'square', vol = 0.1, dest = null, slideTo = null) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008);
  g.gain.setValueAtTime(vol, t + Math.max(0.01, dur - 0.03)); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.02);
}
let noiseBuf = null;
function noise(t, dur, vol, hp = 1000, dest = null) {
  if (!AC) return;
  if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest || master); s.start(t); s.stop(t + dur + 0.02);
}
const now = () => AC ? AC.currentTime : 0;
const SFX = {
  blip()    { tone(880 + Math.random() * 120, now(), 0.035, 'square', 0.04); },
  move()    { tone(660, now(), 0.05, 'square', 0.06); },
  ok()      { const t = now(); tone(784, t, 0.07, 'square', 0.07); tone(1175, t + 0.07, 0.12, 'square', 0.07); },
  back()    { const t = now(); tone(523, t, 0.07, 'square', 0.06); tone(392, t + 0.07, 0.1, 'square', 0.06); },
  jump()    { tone(330, now(), 0.16, 'square', 0.06, null, 700); },
  bombon()  { const t = now(); tone(1319, t, 0.06, 'square', 0.06); tone(1976, t + 0.06, 0.14, 'square', 0.06); },
  pelota()  { const t = now(); [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, t + i * 0.05, 0.08, 'square', 0.06)); },
  bump()    { tone(160, now(), 0.08, 'square', 0.1, null, 90); },
  romper()  { noise(now(), 0.25, 0.25, 300); tone(200, now(), 0.12, 'square', 0.06, null, 60); },
  sale()    { tone(400, now(), 0.35, 'square', 0.06, null, 900); },
  gorro()   { const t = now(); [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.06, 0.07, 'square', 0.07)); },
  pierdeGorro() { const t = now(); [784, 659, 523, 392].forEach((f, i) => tone(f, t + i * 0.08, 0.09, 'square', 0.07)); },
  pisar()   { tone(500, now(), 0.12, 'square', 0.08, null, 120); },
  dolor()   { tone(300, now(), 0.3, 'sawtooth', 0.06, null, 100); },
  caer()    { tone(700, now(), 0.6, 'triangle', 0.1, null, 80); },
  control() { const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.07, 0.1, 'triangle', 0.1)); },
  victoria(){ const t = now(); [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, t + i * 0.12, 0.14, 'square', 0.07)); tone(1047, t + 0.75, 0.6, 'triangle', 0.12); tone(523, t + 0.75, 0.6, 'square', 0.04); },
  bajar()   { tone(1200, now(), 0.9, 'square', 0.04, null, 300); },
  tiro()    { noise(now(), 0.08, 0.08, 2500); tone(900, now(), 0.06, 'square', 0.04, null, 500); },
  boom()    { noise(now(), 0.5, 0.35, 120); tone(120, now(), 0.35, 'square', 0.08, null, 40); },
  gol()     { const t = now(); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.07, 0.1, 'square', 0.07)); noise(t, 0.8, 0.06, 3000); },
  atajo()   { tone(220, now(), 0.25, 'square', 0.08, null, 110); noise(now(), 0.15, 0.1, 800); },
  patada()  { noise(now(), 0.06, 0.2, 400); tone(180, now(), 0.08, 'square', 0.08, null, 90); }
};

// ---------- Música ----------
const NOTE = n => { const m = n.match(/^([A-G])(#?)(\d)$/); const s = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 }[m[1]] + (m[2] ? 1 : 0); return 440 * Math.pow(2, (s + (+m[3] - 4) * 12 - 9) / 12); };
const SONGS = {
  titulo: { e: 0.19, lead: 'square', vol: 0.07,
    mel: ['G4:1 C5:1 C5:1 E5:1 G5:2 E5:2', 'F5:1 E5:1 D5:1 C5:1 D5:4', 'G4:1 B4:1 B4:1 D5:1 F5:2 D5:2', 'E5:1 D5:1 C5:1 B4:1 C5:4',
          'E5:2 E5:1 F5:1 G5:2 E5:2', 'A5:2 G5:1 F5:1 E5:4', 'D5:2 D5:1 E5:1 F5:2 D5:2', 'G5:2 F5:1 E5:1 D5:2 G4:2',
          'G4:1 C5:1 C5:1 E5:1 G5:2 E5:2', 'F5:1 E5:1 D5:1 C5:1 D5:4', 'G4:1 B4:1 D5:1 F5:1 E5:2 D5:2', 'C5:2 G4:2 C5:4'],
    ch: [['C3','G3'],['G2','D3'],['G2','D3'],['C3','G3'],['C3','G3'],['F2','C3'],['G2','D3'],['G2','D3'],['C3','G3'],['G2','D3'],['G2','D3'],['C3','G3']], drums: true },
  nivel: { e: 0.155, lead: 'square', vol: 0.065,
    mel: ['C5:1 A4:1 C5:1 F5:1 E5:2 C5:2', 'D5:1 C5:1 A4:1 G4:1 A4:4', 'C5:1 A4:1 C5:1 F5:1 G5:2 F5:2', 'E5:1 D5:1 C5:1 D5:1 C5:4',
          'A5:2 G5:1 F5:1 G5:2 E5:2', 'F5:2 E5:1 D5:1 C5:4', 'D5:1 E5:1 F5:1 D5:1 C5:2 A4:2', 'G4:2 A4:1 A#4:1 C5:4'],
    ch: [['F2','C3'],['C3','G3'],['F2','C3'],['C3','G3'],['C3','G3'],['F2','C3'],['A#2','F3'],['C3','G3']], drums: true },
  cueva: { e: 0.17, lead: 'square', vol: 0.05,
    mel: ['A4:1 C5:1 E5:1 A5:1 G5:2 E5:2', 'F5:1 E5:1 D5:1 C5:1 D5:2 B4:2', 'A4:1 C5:1 E5:1 A5:1 B5:2 G5:2', 'A5:4 E5:4',
          'C5:2 D5:1 E5:1 F5:2 E5:2', 'D5:2 C5:1 B4:1 C5:2 A4:2', 'B4:1 C5:1 D5:1 E5:1 F5:2 D5:2', 'E5:4 G#4:4'],
    ch: [['A2','E3'],['G2','D3'],['A2','E3'],['A2','E3'],['F2','C3'],['A2','E3'],['D3','A3'],['E2','B2']], drums: true },
  jefe: { e: 0.13, lead: 'square', vol: 0.06,
    mel: ['E4:1 E4:1 G4:1 E4:1 A4:1 E4:1 B4:2', 'E4:1 E4:1 G4:1 E4:1 C5:2 B4:2', 'E4:1 E4:1 G4:1 E4:1 A4:1 E4:1 B4:2', 'D5:2 C5:2 B4:2 A4:2'],
    ch: [['E2','B2'],['C3','G3'],['E2','B2'],['D3','A3']], drums: true },
  fiesta: { e: 0.16, lead: 'square', vol: 0.065,
    mel: ['C5:1 E5:1 G5:1 E5:1 C6:2 G5:2', 'A5:1 G5:1 F5:1 E5:1 D5:4', 'B4:1 D5:1 F5:1 D5:1 B5:2 G5:2', 'A5:1 G5:1 F5:1 D5:1 C5:4'],
    ch: [['C3','G3'],['F2','C3'],['G2','D3'],['C3','G3']], drums: true },
  helado: { e: 0.165, lead: 'square', vol: 0.06,
    mel: ['G5:2 E5:1 C5:1 E5:2 G5:2', 'A5:1 G5:1 F5:1 E5:1 D5:4', 'F5:2 D5:1 B4:1 D5:2 F5:2', 'G5:1 F5:1 E5:1 D5:1 E5:4',
          'C6:2 B5:1 A5:1 G5:2 E5:2', 'F5:1 E5:1 D5:1 E5:1 C5:4', 'D5:1 E5:1 F5:1 G5:1 A5:2 F5:2', 'G5:2 B4:2 C5:4'],
    ch: [['C3','G3'],['G2','D3'],['G2','D3'],['C3','G3'],['A2','E3'],['F2','C3'],['D3','A3'],['G2','D3']], drums: true },
  molino: { e: 0.15, lead: 'square', vol: 0.055,
    mel: ['D5:1 D5:1 F5:1 D5:1 A5:2 G5:2', 'F5:1 E5:1 D5:1 C#5:1 D5:4', 'D5:1 D5:1 F5:1 D5:1 A#5:2 A5:2', 'G5:1 F5:1 E5:1 F5:1 E5:4',
          'F5:2 G5:1 A5:1 A#5:2 A5:2', 'G5:2 F5:1 E5:1 F5:2 D5:2', 'E5:1 F5:1 G5:1 E5:1 C#5:2 A4:2', 'D5:4 D4:4'],
    ch: [['D3','A3'],['A2','E3'],['D3','A3'],['C3','G3'],['A#2','F3'],['D3','A3'],['A2','E3'],['D3','A3']], drums: true },
  penales: { e: 0.14, lead: 'square', vol: 0.06,
    mel: ['C5:1 C5:1 E5:1 G5:1 C6:2 G5:2', 'A5:1 A5:1 G5:1 E5:1 F5:2 D5:2', 'D5:1 D5:1 F5:1 A5:1 B5:2 A5:2', 'G5:1 E5:1 D5:1 B4:1 C5:4'],
    ch: [['C3','G3'],['F2','C3'],['G2','D3'],['C3','G3']], drums: true },
  arcoiris: { e: 0.16, lead: 'square', vol: 0.06,
    mel: ['E5:1 G5:1 C6:1 G5:1 E5:2 C5:2', 'D5:1 F5:1 A5:1 F5:1 D5:4', 'B4:1 D5:1 G5:1 D5:1 B4:2 G4:2', 'C5:1 E5:1 G5:1 B5:1 C6:4',
          'A5:2 G5:1 F5:1 E5:2 D5:2', 'G5:2 F5:1 E5:1 D5:2 C5:2', 'F5:1 E5:1 D5:1 E5:1 F5:2 A5:2', 'G5:4 G4:4'],
    ch: [['C3','G3'],['D3','A3'],['G2','D3'],['C3','G3'],['F2','C3'],['C3','G3'],['D3','A3'],['G2','D3']], drums: true },
  torre: { e: 0.2, lead: 'triangle', vol: 0.12,
    mel: ['A4:2 C5:2 E5:2 D5:2', 'C5:2 B4:2 A4:4', 'F4:2 A4:2 C5:2 B4:2', 'G#4:4 E4:4', 'A4:2 C5:2 E5:2 A5:2', 'G5:2 F5:2 E5:4', 'D5:2 C5:2 B4:2 C5:2', 'A4:8'],
    ch: [['A2','E3'],['A2','E3'],['F2','C3'],['E2','B2'],['A2','E3'],['C3','G3'],['D3','A3'],['A2','E3']], drums: false },
  selva: { e: 0.15, lead: 'square', vol: 0.06,
    mel: ['G4:1 A4:1 C5:1 D5:1 E5:2 D5:2', 'C5:1 D5:1 E5:1 G5:1 A5:4', 'G5:1 E5:1 D5:1 C5:1 D5:2 E5:2', 'D5:1 C5:1 A4:1 G4:1 A4:4',
          'C5:2 E5:1 G5:1 A5:2 G5:2', 'E5:2 D5:1 C5:1 D5:4', 'E5:1 G5:1 A5:1 C6:1 A5:2 G5:2', 'E5:2 D5:2 C5:4'],
    ch: [['C3','G3'],['A2','E3'],['F2','C3'],['G2','D3'],['C3','G3'],['G2','D3'],['F2','C3'],['C3','G3']], drums: true },
  caverna: { e: 0.18, lead: 'square', vol: 0.045,
    mel: ['E4:2 G4:1 A4:1 B4:2 A4:2', 'G4:2 E4:2 D4:4', 'E4:2 G4:1 A4:1 B4:2 D5:2', 'B4:4 E4:4', 'C5:2 B4:1 A4:1 G4:2 A4:2', 'B4:2 A4:1 G4:1 E4:4', 'D4:2 E4:1 G4:1 A4:2 G4:2', 'E4:8'],
    ch: [['E2','B2'],['C3','G3'],['E2','B2'],['E2','B2'],['A2','E3'],['E2','B2'],['D3','A3'],['E2','B2']], drums: true },
  globos: { e: 0.17, lead: 'square', vol: 0.06,
    mel: ['C5:1 E5:1 G5:2 E5:1 G5:1 C6:2', 'A5:2 G5:1 E5:1 F5:2 D5:2', 'D5:1 F5:1 A5:2 F5:1 A5:1 D6:2', 'B5:2 A5:1 G5:1 G5:4',
          'E5:1 G5:1 C6:2 B5:1 A5:1 G5:2', 'F5:1 A5:1 C6:2 A5:1 G5:1 F5:2', 'E5:2 D5:1 C5:1 D5:2 G4:2', 'C5:4 C5:4'],
    ch: [['C3','G3'],['F2','C3'],['D3','A3'],['G2','D3'],['C3','G3'],['F2','C3'],['G2','D3'],['C3','G3']], drums: true },
  noche: { e: 0.2, lead: 'triangle', vol: 0.13,
    mel: ['E5:2 G5:2 B5:2 A5:2', 'G5:2 E5:2 D5:4', 'C5:2 E5:2 G5:2 F#5:2', 'E5:8', 'A5:2 G5:2 E5:2 G5:2', 'F#5:2 D5:2 B4:4', 'C5:2 D5:2 E5:2 F#5:2', 'G5:8'],
    ch: [['E2','B2'],['C3','G3'],['A2','E3'],['E2','B2'],['C3','G3'],['D3','A3'],['A2','E3'],['G2','D3']], drums: false },
  musical: { e: 0.15, lead: 'square', vol: 0.06,
    mel: ['G4:1 B4:1 D5:1 G5:1 F#5:2 D5:2', 'E5:1 D5:1 C5:1 B4:1 A4:4', 'A4:1 C5:1 E5:1 A5:1 G5:2 E5:2', 'F#5:1 E5:1 D5:1 C5:1 B4:4',
          'D5:2 G5:1 B5:1 A5:2 G5:2', 'E5:2 C5:1 E5:1 D5:4', 'C5:1 E5:1 G5:1 E5:1 D5:2 F#5:2', 'G5:4 G4:4'],
    ch: [['G2','D3'],['C3','G3'],['A2','E3'],['D3','A3'],['G2','D3'],['C3','G3'],['D3','A3'],['G2','D3']], drums: true },
  tortuga: { e: 0.19, lead: 'triangle', vol: 0.12,
    mel: ['C5:2 E5:1 G5:1 A5:2 G5:2', 'F5:2 E5:1 D5:1 C5:4', 'D5:2 F5:1 A5:1 B5:2 A5:2', 'G5:2 F5:1 E5:1 D5:4',
          'E5:2 G5:1 C6:1 B5:2 A5:2', 'G5:2 E5:1 C5:1 D5:4', 'F5:1 E5:1 D5:1 C5:1 D5:2 G4:2', 'C5:8'],
    ch: [['C3','G3'],['F2','C3'],['D3','A3'],['G2','D3'],['C3','G3'],['A2','E3'],['F2','C3'],['C3','G3']], drums: true },
  cristal: { e: 0.17, lead: 'triangle', vol: 0.12,
    mel: ['E5:1 B5:1 G#5:1 E5:1 B4:2 E5:2', 'F#5:1 C#6:1 A5:1 F#5:1 C#5:4', 'E5:1 B5:1 G#5:1 E5:1 B4:2 G#5:2', 'A5:2 F#5:2 E5:4',
          'C#6:2 B5:1 A5:1 G#5:2 E5:2', 'A5:2 G#5:1 F#5:1 E5:4', 'D#5:1 E5:1 F#5:1 G#5:1 A5:2 F#5:2', 'E5:8'],
    ch: [['E2','B2'],['F#2','C#3'],['E2','B2'],['A2','E3'],['A2','E3'],['C#3','G#3'],['B2','F#3'],['E2','B2']], drums: false },
  nubes: { e: 0.16, lead: 'square', vol: 0.06,
    mel: ['C5:1 G5:1 E5:1 G5:1 C6:2 B5:2', 'A5:1 F5:1 C5:1 F5:1 A5:4', 'B4:1 G5:1 D5:1 G5:1 B5:2 A5:2', 'G5:1 E5:1 C5:1 E5:1 G5:4',
          'F5:2 A5:1 C6:1 D6:2 C6:2', 'B5:2 G5:1 E5:1 C6:4', 'A5:1 G5:1 F5:1 E5:1 D5:2 G5:2', 'C6:4 C5:4'],
    ch: [['C3','G3'],['F2','C3'],['G2','D3'],['C3','G3'],['F2','C3'],['E2','B2'],['G2','D3'],['C3','G3']], drums: true },
  dinos: { e: 0.16, lead: 'square', vol: 0.06,
    mel: ['D5:1 F5:1 A5:1 F5:1 G5:2 E5:2', 'D5:1 C5:1 A4:1 C5:1 D5:4', 'F5:1 A5:1 C6:1 A5:1 A#5:2 G5:2', 'A5:1 G5:1 F5:1 E5:1 D5:4',
          'A4:2 D5:1 E5:1 F5:2 E5:2', 'D5:2 C5:1 A4:1 G4:2 A4:2', 'A#4:1 C5:1 D5:1 F5:1 E5:2 C5:2', 'D5:4 D4:4'],
    ch: [['D3','A3'],['D3','A3'],['F2','C3'],['A2','E3'],['D3','A3'],['C3','G3'],['A#2','F3'],['D3','A3']], drums: true },
  historieta: { e: 0.27, lead: 'triangle', vol: 0.16,
    mel: ['E5:2 G5:2 C5:4', 'D5:2 E5:2 G4:4', 'A4:2 C5:2 E5:2 D5:2', 'C5:8', 'E5:2 D5:2 C5:2 A4:2', 'G4:2 A4:2 C5:4', 'D5:2 E5:2 F5:2 D5:2', 'C5:8'],
    ch: [['C3','G3'],['G2','D3'],['A2','E3'],['C3','G3'],['A2','E3'],['F2','C3'],['G2','D3'],['C3','G3']], drums: false }
};
// ---- Melodías clásicas de dominio público, en versiones propias y sencillas ----
Object.assign(SONGS, {
  // Grieg, "La mañana" (Peer Gynt, 1875): para el título y el barco
  titulo: { e: 0.2, bar: 6, lead: 'triangle', vol: 0.12, vals: true,
    mel: ['B5:1 G#5:1 F#5:1 E5:1 F#5:1 G#5:1', 'B5:1 G#5:1 F#5:1 E5:1 F#5:0.5 G#5:0.5 F#5:0.5 G#5:0.5', 'B5:1 G#5:1 B5:1 C#6:1 G#5:1 C#6:1', 'B5:1 G#5:1 F#5:1 E5:3',
          'B4:1 G#4:1 F#4:1 E4:1 F#4:1 G#4:1', 'B4:1 G#4:1 F#4:1 E4:1 F#4:0.5 G#4:0.5 F#4:0.5 G#4:0.5', 'B4:1 G#4:1 B4:1 C#5:1 G#4:1 C#5:1', 'B4:2 F#4:2 E4:2'],
    ch: [['E2', 'G#3', 'B3'], ['E2', 'G#3', 'B3'], ['A2', 'C#4', 'E4'], ['E2', 'G#3', 'B3'], ['E2', 'G#3', 'B3'], ['E2', 'G#3', 'B3'], ['A2', 'C#4', 'E4'], ['B2', 'D#4', 'F#4']] },
  // Satie, "Gymnopédie nº 1" (1888): charlas y momentos tranquilos
  historieta: { e: 0.32, bar: 6, lead: 'sine', vol: 0.13, vals: true, respiro: false,
    mel: ['R:2 F#5:2 A5:2', 'G5:2 F#5:2 C#5:2', 'B4:2 C#5:2 D5:2', 'A4:6', 'F#4:6', 'R:6', 'R:2 F#5:2 A5:2', 'G5:2 F#5:2 C#5:2', 'B4:2 C#5:2 D5:2', 'A4:6', 'C#5:6', 'F#5:6', 'E5:6', 'R:6'],
    ch: [['G2', 'B3', 'D4'], ['D2', 'F#3', 'A3']] },
  // Strauss, "El Danubio azul" (1866): la Isla de los Globos
  globos: { e: 0.16, bar: 6, lead: 'triangle', vol: 0.12, vals: true,
    mel: ['D4:2 D4:2 F#4:2', 'A4:4 R:2', 'A5:2 A5:2 R:2', 'F#5:2 F#5:2 R:2', 'D4:2 D4:2 F#4:2', 'A4:4 R:2', 'A5:2 A5:2 R:2', 'G5:2 G5:2 R:2',
          'C#4:2 C#4:2 E4:2', 'B4:4 R:2', 'B5:2 B5:2 R:2', 'G5:2 G5:2 R:2', 'C#4:2 C#4:2 E4:2', 'B4:4 R:2', 'B5:2 B5:2 R:2', 'F#5:2 F#5:2 R:2'],
    ch: [['D2', 'F#3', 'A3'], ['D2', 'F#3', 'A3'], ['D2', 'F#3', 'A3'], ['D2', 'F#3', 'A3'], ['D2', 'F#3', 'A3'], ['D2', 'F#3', 'A3'], ['A2', 'C#4', 'G3'], ['A2', 'C#4', 'G3'],
         ['A2', 'C#4', 'G3'], ['A2', 'C#4', 'G3'], ['A2', 'C#4', 'G3'], ['A2', 'C#4', 'G3'], ['A2', 'C#4', 'G3'], ['A2', 'C#4', 'G3'], ['D2', 'F#3', 'A3'], ['D2', 'F#3', 'A3']] },
  // Offenbach, "Can-can" (1858): festejos
  fiesta: { e: 0.13, lead: 'square', vol: 0.06, drums: true,
    mel: ['C5:2 C5:1 D5:1 F5:1 E5:1 D5:1 G5:1', 'G5:1 G5:1 G5:2 A5:1 E5:1 F5:1 D5:1', 'D5:1 D5:1 D5:2 F5:1 E5:1 D5:1 C5:1', 'C6:1 B5:1 A5:1 G5:1 F5:1 E5:1 D5:1 C5:1'],
    ch: [['C3', 'G3'], ['G2', 'D3'], ['G2', 'D3'], ['C3', 'G3']] },
  // Mozart, "Pequeña serenata nocturna" (1787): la Isla Musical
  musical: { e: 0.15, lead: 'triangle', vol: 0.12,
    mel: ['G5:2 R:1 D5:1 G5:2 R:1 D5:1', 'G5:1 D5:1 G5:1 B5:1 D6:4', 'C6:2 R:1 A5:1 C6:2 R:1 A5:1', 'C6:1 A5:1 F#5:1 A5:1 D5:4',
          'G5:1 G5:1 B5:1 A5:1 G5:1 G5:1 F#5:1 F#5:1', 'A5:1 C6:1 F#5:1 A5:1 G5:2 G5:2', 'B5:1 B5:1 D6:1 C6:1 B5:1 B5:1 A5:1 A5:1', 'A5:1 C6:1 F#5:1 A5:1 G5:4'],
    ch: [['G2', 'D3'], ['G2', 'D3'], ['D3', 'A3'], ['D3', 'A3'], ['G2', 'D3'], ['D3', 'A3'], ['G2', 'D3'], ['D3', 'A3']] },
  // Beethoven, "Para Elisa" (1810): la Isla de Cristal
  cristal: { e: 0.11, bar: 6, lead: 'triangle', vol: 0.12, respiro: true,
    mel: ['E5:1 D#5:1 E5:1 D#5:1 E5:1 B4:1', 'D5:1 C5:1 A4:3 C4:1', 'E4:1 A4:1 B4:3 E4:1', 'G#4:1 B4:1 C5:3 E4:1',
          'E5:1 D#5:1 E5:1 D#5:1 E5:1 B4:1', 'D5:1 C5:1 A4:3 C4:1', 'E4:1 A4:1 B4:3 E4:1', 'C5:1 B4:1 A4:4'],
    ch: [['A2', 'E3'], ['A2', 'E3'], ['E2', 'B2'], ['A2', 'E3'], ['A2', 'E3'], ['A2', 'E3'], ['E2', 'B2'], ['A2', 'E3']] },
  // Rossini, final de "Guillermo Tell" (1829): carreras y momentos de acción
  jefe: { e: 0.12, lead: 'square', vol: 0.06, drums: true,
    mel: ['E5:0.5 E5:0.5 E5:1 E5:0.5 E5:0.5 E5:1 E5:0.5 E5:0.5 A5:1 B5:1 C#6:1', 'E5:0.5 E5:0.5 E5:1 E5:0.5 E5:0.5 E5:1 C#6:1 A5:1 C#6:1 E6:1',
          'E5:0.5 E5:0.5 E5:1 E5:0.5 E5:0.5 E5:1 E5:0.5 E5:0.5 A5:1 B5:1 C#6:1', 'E5:0.5 E5:0.5 E5:1 C#6:1 B5:1 G#5:1 E5:1 R:2'],
    ch: [['A2', 'E3'], ['A2', 'E3'], ['A2', 'E3'], ['E2', 'B2']] },
  // Grieg, "En la gruta del rey de la montaña" (1875): la Isla de los Dinosaurios y las persecuciones
  dinos: { e: 0.17, lead: 'triangle', vol: 0.12, corto: true, crece: 0.07,
    mel: ['B4:1 C#5:1 D5:1 E5:1 F#5:1 D5:1 F#5:2', 'F5:1 C#5:1 F5:2 E5:1 C5:1 E5:2', 'B4:1 C#5:1 D5:1 E5:1 F#5:1 D5:1 F#5:1 B5:1', 'A5:1 F#5:1 D5:1 F#5:1 A5:4',
          'F#5:1 G#5:1 A#5:1 B5:1 C#6:1 A#5:1 C#6:2', 'D6:1 A#5:1 D6:2 C#6:1 A#5:1 C#6:2', 'F#5:1 G#5:1 A#5:1 B5:1 C#6:1 A#5:1 C#6:1 F#6:1', 'E6:1 C#6:1 A#5:1 C#6:1 E6:4'],
    ch: [['B2', 'F#3'], ['B2', 'F#3'], ['B2', 'F#3'], ['B2', 'F#3'], ['F#2', 'C#3'], ['F#2', 'C#3'], ['F#2', 'C#3'], ['F#2', 'C#3']] },
});
let song = null, nextBar = 0, barIdx = 0, pausaMusica = 0, vuelta = 0;
function playSong(name) {
  window.tempoMul = 1;
  audioInit();
  if (!AC) return;
  if (song === SONGS[name]) return;
  song = SONGS[name] || null; barIdx = 0; pausaMusica = 0; vuelta = 0; nextBar = AC.currentTime + 0.08;
}
function stopSong() { song = null; }
// Una nota con filtro (para la voz de "metales", más suave que un serrucho pelado)
function toneF(freq, t, dur, type, vol, dest, corte) {
  if (!AC) return;
  const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); f.type = 'lowpass'; f.frequency.value = corte;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.setValueAtTime(vol, t + Math.max(0.03, dur - 0.04)); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(f); f.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.02);
}
function pluck(freq, t, vol, dest) {   // bajo punteado, tipo pizzicato
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
  o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + 0.3);
}
// La melodía de cada vuelta cambia de instrumento: 0 = el de la canción, 1 = flauta, 2 = metales.
function notaMelodia(n, t, d) {
  const f = NOTE(n), inst = song.solo ? 0 : vuelta % 3, v = song.vol * volVuelta();
  if (inst === 1) { tone(f, t, d * 0.92, 'sine', v * 1.5, musicGain); tone(f * 2, t, d * 0.8, 'sine', v * 0.18, musicGain); return; }
  if (inst === 2) { toneF(f, t, d * 0.9, 'sawtooth', v * 0.9, musicGain, 1500); return; }
  if (song.lead === 'square') { tone(f, t, d * 0.9, 'triangle', v * 1.7, musicGain); tone(f * 1.003, t, d * 0.85, 'square', v * 0.22, musicGain); }
  else tone(f, t, d * (song.corto ? 0.6 : 0.9), song.lead, v, musicGain);
}
// Las canciones que "crecen" (song.crece) van un poco más rápido y fuerte en cada vuelta y después vuelven a empezar tranquilas.
const VUELTAS_CRECE = 4;
function pasoCrece() { return song.crece ? vuelta % VUELTAS_CRECE : 0; }
function volVuelta() { return 1 + pasoCrece() * 0.1; }
function scheduleMusic() {
  if (!AC || !song) return;
  while (nextBar < AC.currentTime + 0.5) {
    const t0 = nextBar, E = song.e / (window.tempoMul || 1) / (1 + pasoCrece() * (song.crece || 0)), bar = song.bar || 8;
    // después de cada vuelta completa, un respiro de 2 compases solo con el bajo, para que no canse
    const respiro = song.respiro !== false && pausaMusica > 0;
    const rica = vuelta > 0 && !respiro;   // desde la segunda vuelta se suman instrumentos
    let t = t0;
    if (!respiro) for (const tok of song.mel[barIdx].split(' ')) {
      const [n, l] = tok.split(':'); const d = (+l) * E;
      if (n !== 'R') notaMelodia(n, t, d);
      t += d;
    }
    const ch = song.ch[barIdx % song.ch.length], r = ch[0], f = ch[1], v = respiro ? 0.08 : 0.14;
    if (song.vals) { tone(NOTE(r), t0, 2 * E * 0.9, 'triangle', v, musicGain); for (const k of [2, 4]) for (const nn of ch.slice(1)) tone(NOTE(nn), t0 + k * E, 2 * E * 0.7, 'triangle', v * 0.55, musicGain); }
    else for (let i = 0; i < bar / 2; i++) tone(NOTE(i % 2 ? f : r), t0 + i * 2 * E, 2 * E * 0.85, 'triangle', v, musicGain);
    if (rica) {
      // segunda voz: un colchón suave con el acorde, una octava arriba del bajo
      const fr = NOTE(r) * 2, ff = NOTE(f) * 2;
      tone(fr, t0, bar * E * 0.95, 'sine', 0.03, musicGain); tone(ff, t0, bar * E * 0.95, 'sine', 0.025, musicGain);
      // bajo punteado en los contratiempos
      if (!song.vals) for (let i = 0; i < bar / 2; i++) pluck(NOTE(i % 2 ? r : f) * 2, t0 + (i * 2 + 1) * E, 0.05, musicGain);
      // timbales al empezar cada frase (cada 4 compases), en las canciones con batería
      if ((song.drums || song.crece) && barIdx % 4 === 0) { tone(NOTE(r), t0, 0.45, 'sine', 0.16, musicGain, NOTE(r) * 0.7); noise(t0, 0.18, 0.025, 120, musicGain); }
    }
    if (song.drums && !respiro) for (let i = 0; i < bar; i++) {
      if (i % 4 === 0) noise(t0 + i * E, 0.1, 0.06, 200, musicGain);
      else if (i % 2 === 1) noise(t0 + i * E, 0.025, 0.018, 6000, musicGain);
    }
    nextBar = t0 + bar * E;
    if (respiro) pausaMusica--;
    else { barIdx = (barIdx + 1) % song.mel.length; if (barIdx === 0) { pausaMusica = 2; vuelta++; } }
  }
}

// ---------- Guardado (la aventura usa su propio guardado) ----------
const SAVE = { dif: 0 };
function guardar() {}

// ---------- Escenas con fundido ----------
const SCENES = {};
let scene = null, sceneName = '', T = 0, fade = 0, fadeTo = null;
function go(name, arg) { fadeTo = { name, arg }; fade = Math.max(fade, 0.001); }
function goNow(name, arg) { if (scene && scene.exit) scene.exit(); sceneName = name; scene = SCENES[name]; scene.enter && scene.enter(arg); }

let last = performance.now();
function frame(t) {
  const dt = Math.min((t - last) / 1000, 1 / 20); last = t; T += dt;
  readInput(); scheduleMusic();
  if (fadeTo) {
    fade += dt * 4;
    if (fade >= 1) { const f = fadeTo; fadeTo = null; goNow(f.name, f.arg); }
  } else if (fade > 0) fade = Math.max(0, fade - dt * 4);
  try {   // si algo falla, el juego sigue andando en vez de quedar tildado
    if (scene && !fadeTo) scene.update(dt);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    if (scene) scene.draw();
  } catch (e) { console.error(e); }
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, fade)})`; ctx.fillRect(0, 0, W, H); }
  requestAnimationFrame(frame);
}
