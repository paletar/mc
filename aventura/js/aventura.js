'use strict';
/* =====================================================================
   MOTOR DE AVENTURA: escenas, caminar, brillitos, diálogos con caras,
   mochila, caracola, pistas de Coco, ropa de Cata y guardado.
   ===================================================================== */

// ---------- Estado y guardado ----------
let E = null;
const avKey = cap => cap > 1 ? 'cata.aventura' + cap : 'cata.aventura';
function ropaNormal(r) {   // pasa la ropa de partidas viejas al formato nuevo
  r = Object.assign({ pan: 0, rem: 0, anteojos: false, cabeza: '', cuello: '', mejilla: '', mitones: false, aros: '', notita: false, ninja: false }, r || {});
  if (r.collar === true) r.cuello = 'collar';
  if (r.estrellita === true) r.mejilla = 'estrellita';
  delete r.collar; delete r.estrellita;
  return r;
}
// Ropa y accesorios que se ganan en cada capítulo. Al entrar a un capítulo, Cata recibe todo lo de los
// anteriores aunque la partida guardada se haya perdido (por ejemplo, si se desinstaló la app).
const ACC_CAP = { 1: ['anteojos', 'collar', 'remeras', 'estrellita', 'mono', 'gorrito'], 2: ['bufanda', 'mitones', 'escarcha', 'remeras', 'pompon', 'orejeras'],
                  3: ['corazones', 'pintura', 'boina'], 4: ['sombrero', 'estrellas'], 5: ['antiparras', 'globitos'], 7: ['clavesol', 'notita'], 8: ['ninja'], 9: ['perlitas'], 10: ['capitana'] };
function sumarAnteriores(e) {
  for (let c = 1; c < (e.cap || 1); c++) for (const a of ACC_CAP[c] || []) if (!e.acc.includes(a)) e.acc.push(a);
  return e;
}
function nuevoEstado(cap = 1) {
  const e = { cap, esc: 'cubierta', x: 60, dir: 1, items: [], f: {}, mel: [], acc: [], pistas: {}, tAv: 0, visit: {},
              rimas: [], fila: [], pingus: [], ropa: ropaNormal() };
  if (cap === 2) {   // arranca con lo que trae del capítulo 1
    const c1 = cargarAv(1);
    Object.assign(e, { esc: 'hcubierta', x: 60, mel: ['luz', 'derretir'], items: ['caracola', 'brujula'], f: { caracola: true, zarpo: true } });
    if (c1) { e.acc = (c1.acc || []).slice(); e.ropa = ropaNormal(c1.ropa); }
  }
  if (cap === 3) {   // arranca con lo que trae del capítulo 2 (o del 1)
    const c2 = cargarAv(2) || cargarAv(1);
    Object.assign(e, { esc: 'acubierta', x: 60, mel: ['luz', 'derretir', 'viento'], items: ['caracola', 'brujula2', 'libreta'], f: { caracola: true, zarpo: true } });
    if (c2) { e.acc = (c2.acc || []).slice(); e.ropa = ropaNormal(c2.ropa); }
  }
  if (cap === 4) {   // arranca con lo que trae del capítulo 3 (o del anterior que haya)
    const c3 = cargarAv(3) || cargarAv(2) || cargarAv(1);
    Object.assign(e, { esc: 'dcubierta', x: 60, mel: ['luz', 'derretir', 'viento'], items: ['caracola', 'brujula3', 'libreta'], f: { caracola: true, zarpo: true, huesos: [] } });
    if (c3) { e.acc = (c3.acc || []).slice(); e.ropa = ropaNormal(c3.ropa); }
  }
  if (cap >= 5) {   // arranca con lo que trae del capítulo anterior que haya
    let ant = null; for (let c = cap - 1; c >= 1 && !ant; c--) ant = cargarAv(c);
    const frag = ['', 'brujula', 'brujula2', 'brujula3', 'brujula4', 'brujula5', 'brujula6', 'brujula7', 'brujula8', 'brujula9'][cap - 1];
    Object.assign(e, { esc: { 5: 'gcubierta', 6: 'ecubierta', 7: 'tcubierta', 8: 'kcubierta', 9: 'ucubierta', 10: 'ncubierta' }[cap] || 'ecubierta', x: 60, mel: ['luz', 'derretir', 'viento', 'cuna'], items: ['caracola', frag, 'libreta'], f: { caracola: true, zarpo: true } });
    if (ant) { e.acc = (ant.acc || []).slice(); e.ropa = ropaNormal(ant.ropa); }
  }
  return sumarAnteriores(e);
}
function guardarAv() { try { localStorage.setItem(avKey(E.cap || 1), JSON.stringify(E)); } catch (e) {} }
function cargarAv(cap = 1) {
  try { const e = JSON.parse(localStorage.getItem(avKey(cap)) || 'null'); if (e) { e.cap = cap; e.ropa = ropaNormal(e.ropa); } return e; } catch (e) { return null; }
}
const CAPS = {};
const ASSETS_CAP = [];   // cada capítulo nuevo agrega acá sus imágenes: ASSETS_CAP.push(['nombre', 'assets/c8/archivo.png'], ...)
function usarCap(n) { const c = CAPS[n]; PISTA = c.PISTA; TOCAR = c.TOCAR; TRIPU_NO = c.TRIPU_NO || null; LLAMAR_GLOBAL = c.LLAMAR || {}; LIBRETA = c.LIBRETA || (() => []); LUGARES = c.LUGARES || []; COLOR_MODO = c.COLOR_MODO || null; PINTAR = c.PINTAR || null; TOTAL_ROPA = c.TOTAL || 11; MAPA_IMG = c.MAPA || 'mapa_helado'; }
let MAPA_IMG = 'mapa_helado';
let LLAMAR_GLOBAL = {};
const tiene = id => E.items.includes(id);
function dar(id) { if (!tiene(id)) E.items.push(id); E.tAv = 0; guardarAv(); }
function sacar(id) { E.items = E.items.filter(x => x !== id); guardarAv(); }
const F = k => E.f[k];
function setF(k, v = true) { E.f[k] = v; E.tAv = 0; guardarAv(); }

// ---------- Objetos de la mochila ----------
const ICON_IDX = ['mapa', 'caracola', 'galleta', 'palito', 'olla', 'manzanilla', 'menta', 'peperina', 'cedron', 'agua', 'plano', 'brujula', 'bloque', 'cuchara', 'batidora', 'cana', 'sombrilla', 'cono', 'libreta'];
const ITEMS = {
  mapa:       { n: 'Mapa de Caro', d: 'Un mapa con una isla marrón. ¡Huele a chocolate!' },
  caracola:   { n: 'Caracola', d: 'Mi caracola mágica. Se toca con el botón Y.' },
  galleta:    { n: 'Galleta gigante', d: 'Es más grande que mi cabeza. Y flota.' },
  palito:     { n: 'Palito de chupetín', d: 'Largo y firme. Sirve de remo... o de mástil.' },
  balsa:      { n: 'Balsa de galleta', d: '¡La balsa que armó Iony! Para cruzar el lago.', icono: ['galleta', 'palito'] },
  olla:       { n: 'Olla de Nico', d: 'La olla favorita de Nico. Tiene una abolladura.' },
  manzanilla: { n: 'Manzanilla', d: 'Florcitas blancas que brillan de noche.' },
  menta:      { n: 'Menta', d: 'Huele fresquito, como pasta de dientes.' },
  peperina:   { n: 'Peperina', d: 'Hojitas con flores violetas.' },
  cedron:     { n: 'Cedrón', d: 'Huele a limón. ¡Este es el bueno!' },
  cantimplora:{ n: 'Cantimplora vacía', d: 'Está vacía. Necesito agua dulce.', icono: ['agua'] },
  agua:       { n: 'Agua dulce', d: 'La cantimplora llena de agua de la vertiente.' },
  plano:      { n: 'Plano del dique', d: 'Caro dibujó dónde van los bloques.' },
  brujula:    { n: 'Fragmento de brújula', d: 'El primer pedacito. Faltan nueve.' },
  brujula2:   { n: 'Dos fragmentos de brújula', d: 'Ya tengo dos. Faltan ocho.', icono: ['brujula'] },
  mapa2:      { n: 'Mapa de la isla', d: 'El mapa que dibujó Caro. Sirve para viajar rápido.', icono: ['mapa'] },
  libreta:    { n: 'Libreta de Caro', d: 'Caro anota lo que falta hacer.' },
  cuchara:    { n: 'Cuchara gigante', d: 'Una cuchara de helado más alta que yo. Larga y firme.' },
  batidora:   { n: 'Batidora rota', d: 'Está rota, no bate nada. Tiene el batidor torcido.' },
  cana:       { n: 'Caña de pescar', d: 'La caña que armó Iony con la cuchara y el batidor.' },
  sombrilla:  { n: 'Sombrillita de cóctel', d: 'Una sombrillita chiquita. No tapa ni a una hormiga.' },
  cono:       { n: 'Cucurucho vacío', d: 'Un cucurucho sin helado. Qué tristeza.' },
};
const ACCS = {
  ninja: { n: 'Traje de ninja' }, perlitas: { n: 'Collar de perlitas' }, capitana: { n: 'Sombrero de capitana' },
  anteojos:  { n: 'Anteojos redondos' }, collar: { n: 'Collar de bombones' }, estrellita: { n: 'Estrellita en el cachete' },
  mono: { n: 'Moño de bombón' }, gorrito: { n: 'Gorrito de chocolate blanco' }, remeras: { n: 'Remeras de colores' },
  bufanda: { n: 'Bufanda rayada' }, orejeras: { n: 'Orejeras de pingüino' }, pompon: { n: 'Gorro de pompón' },
  mitones: { n: 'Mitones' }, escarcha: { n: 'Escarcha en el cachete' }
};
let TOTAL_ROPA = 11;
function dibujarIcono(id, x, y, k = 1) {
  const it = ITEMS[id] || {};
  for (const n of (it.icono || [id])) {
    const i = ICON_IDX.indexOf(n);
    if (IMG['ico_' + n]) ctx.drawImage(IMG['ico_' + n], x, y, 12 * k, 12 * k);
    else if (i >= 0 && IMG.iconos) ctx.drawImage(IMG.iconos, i * 12, 0, 12, 12, x, y, 12 * k, 12 * k);
  }
}

// ---------- Notas y melodías ----------
const NOTAS = { g: { n: 'gaviota', i: 0, f: 'G5', c: '#ffd23f' }, b: { n: 'ballena', i: 1, f: 'A4', c: '#4a7be0' },
                d: { n: 'delfín', i: 2, f: 'E5', c: '#a86ee6' }, c: { n: 'cangrejo', i: 3, f: 'C5', c: '#e8463a' } };
const DIR_NOTA = { up: 'g', down: 'b', left: 'd', right: 'c' };
const MELODIAS = { gaviotas: { n: 'Gaviotas', s: ['g', 'g', 'c'] }, luz: { n: 'Luz', s: ['d', 'g', 'b'] }, derretir: { n: 'Derretir', s: ['c', 'b', 'c'] }, viento: { n: 'Viento', s: ['g', 'd', 'g'] } };
function tocarNota(k, t0) {   // nota fuerte y clara (se tiene que oír en la tele)
  audioInit(); if (!AC) return; t0 = t0 || now() + 0.03;
  const f = NOTE(NOTAS[k].f);
  tone(f, t0, 0.42, 'square', 0.09); tone(f, t0, 0.42, 'triangle', 0.22); tone(f * 2, t0, 0.25, 'sine', 0.07);
}
function bajarMusica() { if (musicGain) musicGain.gain.value = 0.08; }
function subirMusica() { if (musicGain) musicGain.gain.value = 0.5; }
function dibujarNota(k, x, y, k2 = 1) { if (IMG.notas) ctx.drawImage(IMG.notas, NOTAS[k].i * 12, 0, 12, 12, x, y, 12 * k2, 12 * k2); }

// ---------- Ropa de Cata (recolor en el momento) ----------
const PANUELOS = [['Rojo', null], ['Rosa', 0.92], ['Violeta', 0.78], ['Verde', 0.40], ['Amarillo', 0.13]];
const REMERAS = [['Celeste', null], ['Rosa', 0.92], ['Verde', 0.33], ['Amarillo', 0.14], ['Lila', 0.78]];
function rgb2hsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0;
  if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h /= 6; if (h < 0) h += 1; }
  return [h, mx ? d / mx : 0, mx];
}
function hsv2rgb(h, s, v) {
  const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
  return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][((i % 6) + 6) % 6].map(x => Math.round(x * 255));
}
function recolorear(img, reglas, fw = 0) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x2 = c.getContext('2d'); x2.drawImage(img, 0, 0);
  if (!reglas.length) return c;
  let d; try { d = x2.getImageData(0, 0, c.width, c.height); } catch (e) { return c; }   // si el navegador no deja, queda con los colores de siempre
  const p = d.data;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const o = (y * c.width + x) * 4; if (!p[o + 3]) continue;
    const [h, s, v] = rgb2hsv(p[o], p[o + 1], p[o + 2]);
    const lx = fw ? x % fw : x;
    for (const r of reglas) if (r.t(h, s, v, lx, y)) {
      const [R, G, B] = hsv2rgb(r.h, Math.min(1, s * (r.s || 1)), Math.min(1, v * (r.v || 1)));
      p[o] = R; p[o + 1] = G; p[o + 2] = B; break;
    }
  }
  x2.putImageData(d, 0, 0); return c;
}
const esRojo = (h, s, v) => (h < 0.045 || h > 0.97) && s > 0.5;
function reglasRopa(busto) {
  const R = [], pan = PANUELOS[E.ropa.pan][1], rem = REMERAS[E.ropa.rem][1];
  const vPan = pan === 0.13 ? 1.2 : 1, sPan = pan === 0.92 ? 0.75 : 1;
  if (busto) {
    if (pan !== null) R.push({ h: pan, v: vPan, s: sPan, t: (h, s, v, x, y) => (h < 0.045 || h > 0.97) && s > 0.75 && v > 0.55 && !(x >= 30 && x <= 75 && y > 36 && y <= 74) && y < 72 });
    if (rem !== null) R.push({ h: rem, t: (h, s, v, x, y) => y > 80 && h > 0.5 && h < 0.6 && s < 0.45 && v > 0.65 });
  } else {
    if (pan !== null) R.push({ h: pan, v: vPan, s: sPan, t: (h, s, v, x, y) => esRojo(h, s, v) && v > 0.3 && y < 11 });
    if (rem !== null) R.push({ h: rem, t: (h, s, v, x, y) => h > 0.48 && h < 0.64 && s > 0.12 && v > 0.6 && y >= 10 && y < 20 });
  }
  return R;
}
// accesorios que cambian de tono si no contrastan con el pañuelo
function tonoAcc(nombre) {
  if (/mono$/.test(nombre)) return [0, 1, 2].includes(E.ropa.pan) ? 0.13 : null;
  if (/(bufanda|pompon)$/.test(nombre)) return [0, 1].includes(E.ropa.pan) ? 0.55 : null;
  return null;
}
const cacheRopa = {};
function claveRopa() { return JSON.stringify(E.ropa); }
function capasAcc(pref) {
  const r = E.ropa, L = [];
  if (r.ninja) L.push(pref + 'ninja');
  if (r.cuello) L.push(pref + r.cuello);
  if (r.mejilla) L.push(pref + r.mejilla);
  if (r.aros) L.push(pref + r.aros);
  if (r.mitones) L.push(pref + 'mitones');
  if (r.notita) L.push(pref + 'notita');
  if (r.anteojos) L.push(pref + 'anteojos');
  if (r.cabeza) L.push(pref + r.cabeza);
  return L;
}
function pegarAcc(c, nombre) {
  const im = IMG[nombre]; if (!im) return;
  const x2 = c.getContext('2d');
  const h = tonoAcc(nombre);
  if (h !== null) x2.drawImage(recolorear(im, [{ h, v: 1.1, t: (hh, s) => s > 0.25 }]), 0, 0);
  else x2.drawImage(im, 0, 0);
}
function cataBusto(cara) {
  const base = IMG['cara_cata_' + cara] || IMG.cara_cata_contento;
  const k = 'b' + cara + claveRopa();
  if (!cacheRopa[k]) { const c = recolorear(base, reglasRopa(true)); capasAcc('acc_b_').forEach(n => pegarAcc(c, n)); cacheRopa[k] = c; }
  return cacheRopa[k];
}
function cataCuerpo() {
  const k = 'c' + claveRopa();
  if (!cacheRopa[k]) { const c = recolorear(IMG.cata, reglasRopa(false), 16); capasAcc('acc_s_').forEach(n => pegarAcc(c, n)); cacheRopa[k] = c; }
  return cacheRopa[k];
}
function ganarAcc(id) {
  if (!E.acc.includes(id)) E.acc.push(id);
  const r = E.ropa;
  if (id === 'anteojos') r.anteojos = true;
  if (id === 'mitones') r.mitones = true;
  if (id === 'notita') r.notita = true;
  if (id === 'ninja') r.ninja = true;
  if (['collar', 'bufanda', 'arcoiris', 'perlitas'].includes(id)) r.cuello = id;
  if (['estrellita', 'escarcha', 'pintura', 'clavesol'].includes(id)) r.mejilla = id;
  if (['mono', 'gorrito', 'orejeras', 'pompon', 'boina', 'sombrero', 'antiparras', 'capitana'].includes(id)) r.cabeza = id;
  if (['corazones', 'estrellas', 'globitos'].includes(id)) r.aros = id;
  guardarAv();
}

// ---------- Sprites ----------
const SPR = {
  cata: { fw: 16, fh: 24, q: [0], c: [1, 0, 2, 0] },
  papa: { img: 'papa', fw: 22, fh: 36, q: [0], c: [1, 0, 2, 0], da: [4], chau: [5], fiesta: [3, 0] },
  doncacao: { img: 'doncacao', fw: 44, fh: 48, q: [3], enojado: [0, 1], feliz: [2, 3], c: [3, 2], izq: true },
  chip: { img: 'chip', fw: 21, fh: 49, q: [0], c: [1, 2, 3, 4], trepa: [5], levanta: [6] },
  nico: { img: 'nico', fw: 18, fh: 31, q: [0], c: [1, 0, 2, 0], habla: [3, 0], esp: [4] },
  caro: { img: 'caro', fw: 16, fh: 25, q: [0], c: [1, 0, 2, 0], habla: [3, 0], esp: [4] },
  mia: { img: 'mia', fw: 17, fh: 25, q: [0], c: [1, 0, 2, 0], habla: [3, 0], esp: [4] },
  iony: { img: 'iony', fw: 15, fh: 25, q: [0], c: [1, 0, 2, 0], habla: [3, 0], esp: [4] },
  coco: { img: 'coco', fw: 11, fh: 14, q: [0, 1], vel: 4 },
  sapo: { img: 'sapo', fw: 18, fh: 10, q: [0], despierto: [1] },
  pinwi: { img: 'pinwi', fw: 19, fh: 25, q: [0], c: [1, 0, 2, 0], feliz: [3, 0] },
  glaciar: { img: 'glaciar', fw: 80, fh: 88, q: [3], enojado: [0], riendo: [1, 2], feliz: [5] },
  pingu: { img: 'pinguinito', fw: 12, fh: 13, q: [0] },
};
const NOMBRES = { cata: 'Cata', papa: 'Papá', nico: 'Nico', caro: 'Caro', mia: 'Mia', iony: 'Iony', chip: 'Mr. Chip', coco: 'Coco',
                  doncacao: 'Don Cacao', sapo: 'Sapo de chocolate', luci: 'Luciérnagas', pinwi: 'Pinwi', glaciar: 'Glaciar', pingu: 'Pingüinito', jefe: 'Jefe pingüino', muneco: 'Muñeco de nieve' };
// cada uno habla con un sonidito distinto
const VOZ = { cata: 880, papa: 330, nico: 600, caro: 740, mia: 820, iony: 660, chip: 260, coco: 1200, doncacao: 220, glaciar: 150, pinwi: 1050, pingu: 1350, jefe: 1250, sapo: 300, luci: 1500, muneco: 400 };

// ---------- Escena actual ----------
const ESC = {};           // escenas del capítulo (las llena cap1.js)
let esc = null, ACT = {}, fx = [];
const cata = { id: 'cata', spr: 'cata', x: 60, y: 0, dir: 1, anim: 'q', t: 0, vis: true };
let modo = 'juego', cerca = null, tBrillo = 0;
function piso() { return esc.piso || 160; }
function mkAct(a) { return Object.assign({ y: 0, dir: 1, anim: 'q', t: 0, vis: true }, a, { spr: a.spr || a.id }); }
function actor(id) { return id === 'cata' ? cata : ACT[id]; }
function entrarEscena(nombre, x, dir) {
  E.esc = nombre; esc = ESC[nombre];
  cata.x = x != null ? x : (esc.inicio || 60); cata.dir = dir || 1; cata.y = 0; cata.anim = 'q'; cata.vis = true;
  ACT = {}; fx = []; huellas = [];
  for (const a of (esc.actores ? esc.actores() : [])) ACT[a.id] = mkAct(a);
  if (!E.visit) E.visit = {};
  E.visit[nombre] = true;
  armarFila();
  const m = typeof esc.musica === 'function' ? esc.musica() : esc.musica; if (m) playSong(m);
  E.x = cata.x; E.dir = cata.dir; guardarAv();
  if (esc.entrar) correr(esc.entrar);
}

// ---------- Fila: la tripulación y los pingüinitos siguen a Cata (capítulo 2) ----------
let hist = [], huellas = [];
const hayFila = () => E.cap === 2 && !esc.sinFila;
const BUFANDAS = { p1: '#e8463a', p2: '#4caf50', p3: '#5ac8f0' };
function armarFila() {
  hist = [];
  if (!hayFila()) return;
  const ids = (E.fila || []).concat(E.pingus || []);
  ids.forEach((id, i) => {
    const esP = !!BUFANDAS[id], x = Math.max(8, Math.min(312, cata.x - cata.dir * 18 * (i + 1)));
    ACT[id] = mkAct({ id, spr: esP ? 'pingu' : id, x, dir: cata.dir, sigue: true, bufanda: BUFANDAS[id], capa: -1 });
  });
  for (let i = 0; i < 120; i++) hist.push(cata.x - cata.dir * (120 - i) * 0.9);
}
function sumarFila(id) {   // alguien de la tripulación se suma a la fila (máximo 2)
  if (!RESP_TRIPU[id]) return;
  E.fila = [id].concat((E.fila || []).filter(x => x !== id));
  while (E.fila.length > 2) { const fuera = E.fila.pop(); delete ACT[fuera]; }
  if (ACT[id]) { ACT[id].sigue = true; ACT[id].capa = -1; }
  guardarAv();
}
function sumarPingu(id) { if (!E.pingus.includes(id)) E.pingus.push(id); guardarAv(); }
function moverFila(dt) {
  if (!hayFila()) return;
  if (!hist.length || Math.abs(hist[hist.length - 1] - cata.x) > 0.5) { hist.push(cata.x); if (hist.length > 200) hist.shift(); }
  const ids = (E.fila || []).concat(E.pingus || []);
  ids.forEach((id, i) => {
    const a = ACT[id]; if (!a || !a.sigue) return;
    const obj = hist[Math.max(0, hist.length - 1 - (i + 1) * 16)];
    const d = obj - a.x;
    if (Math.abs(d) > 1) { a.x += Math.sign(d) * Math.min(Math.abs(d), 80 * dt); a.dir = Math.sign(d); a.anim = 'c'; }
    else { a.anim = 'q'; a.dir = cata.x >= a.x ? 1 : -1; }
  });
}

// ---------- Guiones (generadores) ----------
let guion = null, cmd = null; const cola = [], temp = [];
function correr(g) { if (typeof g === 'function') g = g(); if (g && typeof g.next === 'function') cola.push(g); }
const ocupado = () => !!guion || cola.length > 0;
function avanzar(val) {
  for (;;) {
    const r = guion.next(val); val = undefined;
    if (r.done) {
      guion = null; cmd = null;
      for (const id of temp.splice(0)) { if (hayFila() && RESP_TRIPU[id] && ACT[id]) sumarFila(id); else delete ACT[id]; }
      return;
    }
    if (r.value && r.value.update) { cmd = r.value; if (cmd.init) cmd.init(); return; }
  }
}
function pasoGuion(dt) {
  if (!guion) { if (!cola.length) return; guion = cola.shift(); cmd = null; avanzar(); if (!guion) return; }
  if (cmd && cmd.update(dt)) { const v = cmd.valor; cmd = null; avanzar(v); }
}

// ---------- Comandos ----------
function D(quien, cara, texto) {
  const lado = quien === 'cata' ? 'izq' : 'der';
  // las caras anchas (Papá, Caro, las Mellizas...) tapan un pedazo del cuadro: el texto se corta antes
  const cim = lado === 'der' && (IMG['cara_' + quien + '_' + cara] || IMG['cara_' + quien + '_contento'] || IMG['cara_' + quien + '_riendo']);
  const lineas = wrapLines(texto, quien === 'narrador' ? 33 : cim ? Math.max(18, Math.min(25, Math.floor((W - cim.width - 13) / 8))) : 25), pags = [];
  for (let i = 0; i < lineas.length; i += 4) pags.push(lineas.slice(i, i + 4));
  return { tipo: 'dlg', quien, cara, lado, pags, pag: 0, n: 0, t0: 0,
    init() {
      window.__ult = texto;
      const a = ACT[quien];
      if (a && SPR[a.spr] && SPR[a.spr].habla && a.anim === 'q') { a.anim = 'habla'; this.act = a; }
    },
    update(dt) {
      if (this.act && this.act.anim === 'habla' && this.pag >= this.pags.length - 1 && this.n >= this.pags[this.pag].join(' ').length) this.act.anim = 'q';
      this.t0 += dt; const total = this.pags[this.pag].join(' ').length;
      const antes = this.n; this.n = Math.min(total, this.n + dt * 45);
      if (Math.floor(this.n / 3) > Math.floor(antes / 3) && AC) tone((VOZ[this.quien] || 700) * (0.92 + Math.random() * 0.16), now(), 0.035, 'square', 0.025);
      if ((inp.p.a || inp.p.b) && this.t0 > 0.15) {
        if (this.n < total) this.n = total;
        else { this.pag++; this.n = 0; this.t0 = 0; if (this.pag >= this.pags.length) return true; SFX.blip(); }
      }
      return false;
    },
    draw() { dibujarDialogo(this); } };
}
function ELIGE(ops) {
  return { i: 0, t: 0, update(dt) {
    this.t += dt;
    if (inp.p.up) { this.i = (this.i + ops.length - 1) % ops.length; SFX.move(); }
    if (inp.p.down) { this.i = (this.i + 1) % ops.length; SFX.move(); }
    if (inp.p.a && this.t > 0.2) { this.valor = this.i; SFX.ok(); return true; }
    return false;
  }, draw() {
    const h = ops.length * 11 + 10, y = H - h - 4;
    panel(4, y, 312, h, 'rgba(255,250,240,0.97)', '#28180f');
    ops.forEach((o, k) => { const c = k === this.i ? '#c0392b' : '#28180f'; if (k === this.i) drawText('>', 7, y + 6 + k * 11, c); drawText(o, 17, y + 6 + k * 11, c); });   // las respuestas largas de Glaciar entran justo
  } };
}
function ESPERA(s) { return { t: 0, update(dt) { return (this.t += dt) >= s; } }; }
function CAMINA(id, x, vel = 60) {
  return { update(dt) {
    const a = actor(id); if (!a) return true;
    const d = x - a.x; if (Math.abs(d) < 1.5) { a.x = x; a.anim = 'q'; return true; }
    a.dir = Math.sign(d); a.anim = 'c'; a.x += Math.sign(d) * Math.min(Math.abs(d), vel * dt); return false;
  } };
}
function SUBE(id, dy, vel = 40) {
  return { update(dt) {
    const a = actor(id), d = dy - a.y; if (Math.abs(d) < 1) { a.y = dy; return true; }
    a.y += Math.sign(d) * Math.min(Math.abs(d), vel * dt); return false;
  } };
}
function MUESTRA(notas, x, y, paso = 0.7) {   // alguien muestra una melodía
  return { t: 0, i: -1, init() { bajarMusica(); }, update(dt) {
    this.t += dt; const i = Math.floor(this.t / paso);
    if (i !== this.i && i < notas.length) { this.i = i; tocarNota(notas[i]); }
    if (this.t >= notas.length * paso + 0.6) { subirMusica(); return true; }
    return false;
  }, draw() {
    for (let k = 0; k <= Math.min(this.i, notas.length - 1); k++) {
      const nx = x - notas.length * 13 + k * 26, ny = y - (k === this.i ? Math.sin(this.t * 10) * 2 : 0);
      ctx.fillStyle = NOTAS[notas[k]].c; ctx.beginPath(); ctx.arc(nx + 12, ny + 12, 13, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff8'; ctx.beginPath(); ctx.arc(nx + 12, ny + 12, 11, 0, 7); ctx.fill();
      dibujarNota(notas[k], nx, ny, 2);
    }
  } };
}
function PREMIO(id, esAcc) {
  return { t: 0, init() { SFX.gorro(); }, update(dt) { this.t += dt; return this.t > 0.6 && (inp.p.a || inp.p.b); },
    draw() {
      const w = 200, x = 60, y = 50, h = esAcc ? 76 : 64;
      panel(x, y, w, h, 'rgba(40,20,10,0.92)', '#ffd23f');
      drawTextCenter('¡Conseguiste!', 160, y + 8, '#ffd23f');
      const nom = esAcc ? ACCS[id].n : ITEMS[id].n;
      if (esAcc) { ctx.drawImage(cataBusto('riendo'), 10, 0, 84, 84, 66, y + 17, 42, 42); }
      else dibujarIcono(id, 78, y + 24, 2);
      const L = wrapLines(nom, 16); L.forEach((l, i) => drawText(l, 114, y + 22 + i * 10, '#fff'));
      if (esAcc) drawTextCenter('Mirate en el espejo', 160, y + h - 12, '#c8b090');   // abajo de todo: no tapa la carita
      if (Math.floor(this.t * 2) % 2) drawText('A', x + w - 12, y + 52, '#ffd23f');
    } };
}
function CARTEL(texto, s = 2.6) {
  return { t: 0, update(dt) { this.t += dt; return this.t > s || (this.t > 0.6 && inp.p.a); },
    draw() { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); const L = wrapLines(texto, 34); L.forEach((l, i) => drawTextCenter(l, 160, 84 - L.length * 6 + i * 12, '#ffe6a0')); } };
}
function IR(nombre, x, dir) {
  return { t: 0, hecho: false, update(dt) {
    this.t += dt; fadeA = this.t < 0.35 ? this.t / 0.35 : Math.max(0, 1 - (this.t - 0.35) / 0.35);
    if (!this.hecho && this.t >= 0.35) { this.hecho = true; const e = esc.entrar; entrarEscenaSinGuion(nombre, x, dir); }
    if (this.t >= 0.7) { fadeA = 0; if (ESC[nombre].entrar) correr(ESC[nombre].entrar); return true; }
    return false;
  } };
}
function entrarEscenaSinGuion(nombre, x, dir) { const g = ESC[nombre].entrar; ESC[nombre].entrar = null; entrarEscena(nombre, x, dir); ESC[nombre].entrar = g; }
function LLAMA(id, lado) {   // alguien de la tripulación viene a ayudar
  const d = lado || (cata.x > 160 ? -1 : 1);
  if (ACT[id] && ACT[id].sigue) { ACT[id].sigue = false; temp.push(id); return CAMINA(id, Math.max(12, Math.min(308, cata.x + d * 20)), 120); }
  const a = mkAct({ id, x: cata.x + d * 90, dir: -d }); ACT[id] = a; temp.push(id);
  return CAMINA(id, Math.max(12, Math.min(308, cata.x + d * 20)), 120);
}
function SEVA(id) { return { t: 0, update(dt) { const a = ACT[id]; if (!a) return true; a.dir = a.x > cata.x ? 1 : -1; a.anim = 'c'; a.x += a.dir * 120 * dt; if (a.x < -30 || a.x > 350) { delete ACT[id]; return true; } return false; } }; }
let fadeA = 0;

// ---------- Efectos ----------
function dibujarNieve(n) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < n; i++) {
    const v = 12 + (i % 5) * 6, x = (i * 53 + Math.sin(T + i) * 6 + T * 8) % 324, y = (i * 37 + T * v) % 184;
    ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, i % 3 ? 1 : 2, i % 3 ? 1 : 2);
  }
}
function efecto(f) { fx.push(Object.assign({ t: 0 }, f)); }
function fxGaviotas() {
  efecto({ dur: 4, draw() {
    for (let i = 0; i < 6; i++) {
      const a = this.t * 2 + i * 1.05, x = 160 + Math.cos(a) * (80 + i * 6), y = 40 + Math.sin(a * 2) * 14 + i * 3;
      ctx.save(); ctx.translate(x, y); if (Math.cos(a) > 0) ctx.scale(-1, 1); dibujarNota('g', -6, -6); ctx.restore();
    }
  } });
}
function fxLuz() { efecto({ dur: 1.2, draw() { ctx.fillStyle = `rgba(255,250,200,${Math.max(0, 0.8 - this.t * 0.7)})`; ctx.fillRect(0, 0, W, H); } }); }

// ---------- Carteles en los bordes: hacia dónde lleva cada lado ----------
const NOMBRE_ESC = { playa: 'Playa', camarote: 'Barco', selva: 'Selva', cueva: 'Cueva', lago: 'Lago', corazon: 'Vertiente', puerta1: 'Puerta gigante', fabrica: 'Fábrica',
  hplaya: 'Playa', hheladeria: 'Heladería', hlago: 'Lago', hbosque: 'Bosque', hmolinos: 'Molinos', hfuerte: 'Fuerte', hmolinog: 'Molino grande', hcamarote: 'Barco' };
function dibujarFlechas() {
  const sal = esc.salidas || {};
  for (const lado of ['izq', 'der']) {
    const s = sal[lado]; if (!s || !NOMBRE_ESC[s.a]) continue;
    const txt = lado === 'izq' ? '< ' + NOMBRE_ESC[s.a] : NOMBRE_ESC[s.a] + ' >';
    const w = textWidth(txt) + 6, x = lado === 'izq' ? 2 : W - w - 2, y = H - 14;
    const cerca = lado === 'izq' ? cata.x < 70 : cata.x > W - 70;
    ctx.globalAlpha = cerca ? 1 : 0.55;
    panel(x, y, w, 11, 'rgba(40,24,15,0.8)', '#ffd23f'); drawText(txt, x + 3, y + 2, '#fff');
    ctx.globalAlpha = 1;
  }
}

// ---------- Interacción ----------
function cosasVisibles() { return (esc.cosas || []).filter(c => !c.si || c.si()); }
function xDe(c) { return c.act && ACT[c.act] ? ACT[c.act].x : c.x; }
function buscarCerca() {
  let mejor = null, md = 1e9;
  for (const c of cosasVisibles()) { const d = Math.abs(xDe(c) - cata.x); if (d < (c.w || 16) / 2 + 8 && d < md) { md = d; mejor = c; } }
  return mejor;
}
function decir(r) {   // texto suelto → que lo diga Cata
  if (!r) return null;
  if (typeof r === 'string') return (function* () { yield D('cata', 'contento', r); })();
  if (Array.isArray(r)) return decir(r[Math.floor(Math.random() * r.length)]);
  return r;
}
function interactuar(c) {
  let r = c.a; if (typeof r === 'function') r = r.call(c);
  correr(decir(r));
}
const RESP_TRIPU = {
  mia: ['¡Hola! Acá no hay ningún animal para charlar.', 'Los animales de por acá están durmiendo la siesta.'],
  iony: ['Si me traés piezas, te invento algo.', 'Mmm, para inventar algo me faltan piezas.'],
  caro: ['Acá no hace falta ningún plano.', 'Ya lo dibujé en mi cabeza: es una isla. Fin.'],
  nico: ['¿Hay algo para cocinar? ¡No veo nada!', 'Sin ingredientes no hay receta, Cata.'],
  chip: ['¡Nada pesado para levantar! ¡Qué aburrido!', '¿Querés que levante la isla entera? Mejor no.'],
};
function usarCon(id) {
  const c = cerca, esTripu = !!RESP_TRIPU[id] || id === 'coco';
  if (id === 'coco') { correr(pistaCoco(true)); return; }
  if (id === 'caracola') { abrirCaracola(); return; }
  if (id === 'mapa2') { abrirMapa(); return; }
  if (id === 'libreta') { abrirLibreta(); return; }
  if (ITEMS[id] && ITEMS[id].ver) { const g = ITEMS[id].ver(); if (g) correr(g); return; }
  if (esTripu && c && c.llamar && c.llamar[id]) { correr(c.llamar[id].call(c)); return; }
  if (!esTripu && c && c.usar && c.usar[id]) { correr(c.usar[id].call(c)); return; }
  if (esTripu && esc.llamar && esc.llamar[id]) { correr(esc.llamar[id]()); return; }
  if (esTripu && TRIPU_NO && TRIPU_NO(id)) { correr(decir(TRIPU_NO(id))); return; }
  if (esTripu && LLAMAR_GLOBAL[id]) { const g = LLAMAR_GLOBAL[id](); if (g) { correr(g); return; } }
  if (esTripu) {
    const frase = RESP_TRIPU[id][Math.floor(Math.random() * RESP_TRIPU[id].length)];
    correr(function* () { yield LLAMA(id); yield D(id, 'contento', frase); if (!hayFila()) yield SEVA(id); });
    return;
  }
  if (c) correr(decir([`¿${ITEMS[id].n} con ${c.n.toLowerCase()}? No, no tiene sentido.`, `Eso no sirve con ${c.n.toLowerCase()}.`]));
  else correr(decir(ITEMS[id].d));
}
let TRIPU_NO = null;   // el capítulo dice si alguien no puede venir (ej: con dolor de panza)

// ---------- Pistas de Coco ----------
let PISTA = () => null;
function pistaCoco(pedida) {
  const p = PISTA(); if (!p) return (function* () { yield D('coco', 'riendo', '¡Cra! ¡Todo bien por ahora, capitana!'); })();
  const n = E.pistas[p.k] || 0; E.pistas[p.k] = n + 1; E.tAv = 0; guardarAv();
  const txt = p.p[Math.min(n, p.p.length - 1)];
  return (function* () {
    if (!pedida) SFX.ok();
    if (E.cap === 2 && Math.random() < 0.4) yield D('coco', 'riendo', ['¡Cra! ¡Qué frío! Se me congelaron las plumas.', '¡Cra! ¿Qué le dijo un pingüino a otro? ¡Qué pingüino sos!', '¡Cra! ¡Brrr! Tengo la cola de helado de limón.'][Math.floor(Math.random() * 3)]);
    yield D('coco', 'riendo', '¡Cra! ' + txt.replace(/^¡Cra! /, ''));
  })();
}

// ---------- Caracola ----------
let car = null;
function abrirCaracola(forzarColor) {
  if (!F('caracola')) { correr(decir('Todavía no tengo nada para tocar.')); return; }
  car = { notas: [], t: 0, fin: 0, color: forzarColor || (COLOR_MODO && COLOR_MODO()) || null, pausa: 0 }; modo = 'caracola';
  bajarMusica();
}
// ---------- Colores de la caracola (capítulo 3: en la Isla Arcoíris las notas pintan) ----------
let COLOR_MODO = null, PINTAR = null;
const COLOR_NOTA = { c: 'rojo', g: 'amarillo', b: 'azul', d: 'blanco' };
const COLORES = {
  rojo: '#e8463a', amarillo: '#ffd23f', azul: '#3f6fe0', blanco: '#ffffff', violeta: '#9a4fd0', verde: '#4fb04a', naranja: '#f39a2e',
  rosa: '#f7a0c0', celeste: '#8fd4f5', crema: '#fff0a8', verdeclaro: '#a8e890', lila: '#c9a8f0', durazno: '#ffc49a', negro: '#26222e', marronclaro: '#c49a6c' };
const NOMBRE_COLOR = { crema: 'amarillo clarito', verdeclaro: 'verde claro', marronclaro: 'marrón claro' };
const nombreColor = c => NOMBRE_COLOR[c] || c;
const MEZCLAS = { 'azul+rojo': 'violeta', 'amarillo+azul': 'verde', 'amarillo+rojo': 'naranja', 'blanco+rojo': 'rosa', 'azul+blanco': 'celeste',
  'amarillo+blanco': 'crema', 'amarillo+azul+blanco': 'verdeclaro', 'azul+blanco+rojo': 'lila', 'amarillo+blanco+rojo': 'durazno', 'amarillo+azul+rojo': 'negro', 'amarillo+azul+blanco+rojo': 'marronclaro' };
function mezclar(notas) {
  const set = [...new Set(notas.map(n => COLOR_NOTA[n]))].sort();
  return set.length === 1 ? set[0] : (MEZCLAS[set.join('+')] || null);
}
function partesDe(color) {   // al revés: de qué colores está hecho
  if (['rojo', 'amarillo', 'azul', 'blanco'].includes(color)) return [color];
  const k = Object.keys(MEZCLAS).find(k => MEZCLAS[k] === color); return k ? k.split('+') : [];
}
function pintarCon(color, blanco) {
  if (!color) return (function* () { yield D('cata', 'contento', 'Mmm... esa mezcla no dio ningún color lindo.'); })();
  const r = PINTAR && PINTAR(color, blanco);
  if (r) return r;
  return (function* () { yield D('cata', 'contento', `¡Salió ${nombreColor(color)}! Pero acá no hay nada para pintar.`); })();
}
function cerrarCaracola() { modo = 'juego'; car = null; subirMusica(); }
function melodiaDe(notas) {
  for (const k in MELODIAS) if (MELODIAS[k].s.join('') === notas.join('')) return k;
  return null;
}
function updateCaracola(dt) {
  car.t += dt;
  if (car.color) return updateCaracolaColor(dt);
  if (car.fin) { car.fin -= dt; if (car.fin <= 0) { const m = melodiaDe(car.notas); cerrarCaracola(); correr(tocarMelodia(m)); } return; }
  if (inp.p.b || inp.p.y) { cerrarCaracola(); return; }
  for (const d of ['up', 'down', 'left', 'right']) if (inp.p[d]) {
    const k = DIR_NOTA[d]; car.notas.push(k); car.ult = k; car.tn = 0.3; tocarNota(k);
    if (car.notas.length === 3) {
      car.fin = 0.7;
      if (melodiaDe(car.notas)) { car.fin = 1.6; car.notas.forEach((n, i) => tocarNota(n, now() + 0.55 + i * 0.28)); }   // melodía completa: se repite entera
    }
    break;
  }
  if (car.tn) car.tn = Math.max(0, car.tn - dt);
}
function updateCaracolaColor(dt) {
  if (car.fin) { car.fin -= dt; if (car.fin <= 0) { const c = car.mezcla, bl = car.color; cerrarCaracola(); correr(pintarCon(c, bl)); } return; }
  if (inp.p.b || inp.p.y) { cerrarCaracola(); return; }
  for (const d of ['up', 'down', 'left', 'right']) if (inp.p[d] && car.notas.length < 4) {
    const k = DIR_NOTA[d]; car.notas.push(k); car.ult = k; car.tn = 0.3; car.pausa = 0; tocarNota(k);
    break;
  }
  if (car.tn) car.tn = Math.max(0, car.tn - dt);
  if (car.notas.length) car.pausa += dt;
  // después de una pausita (o con A) sale el color
  if (car.notas.length && (car.pausa > 1.1 || inp.p.a || (car.notas.length === 4 && car.pausa > 0.5))) {
    car.mezcla = mezclar(car.notas); car.fin = 1.3;
    [0, 4, 7].forEach((st, i) => tone(NOTE('C5') * Math.pow(2, st / 12), now() + i * 0.07, 0.25, 'triangle', 0.07));
  }
}
let TOCAR = null;   // el capítulo decide qué pasa con cada melodía
function tocarMelodia(m) {
  const sabe = m && (E.mel.includes(m) || m === 'gaviotas');
  const r = TOCAR && TOCAR(sabe ? m : null, m);
  if (r) return r;
  if (sabe && m === 'gaviotas') return (function* () { if (!esc.adentro) fxGaviotas(); yield D('cata', 'riendo', esc.adentro ? 'Acá adentro no hay gaviotas... ¡pero suena lindo!' : '¡Las gaviotas bailan!'); })();
  if (sabe && m === 'luz') return (function* () { fxLuz(); yield ESPERA(0.6); yield D('cata', 'riendo', 'Todo brilla un ratito. ¡Qué lindo!'); })();
  if (sabe && m === 'viento') return (function* () { yield D('cata', 'riendo', 'Sopla un vientito fresco. ¡Qué rico!'); })();
  if (sabe && m === 'derretir') return (function* () { yield D('cata', 'contento', 'Mmm, acá no hay nada para derretir.'); })();
  return (function* () { yield D('cata', 'contento', ['Linda música... pero no pasó nada.', 'Tralalá. Nada.', 'Suena lindo. ¿Será una melodía mágica?'][Math.floor(Math.random() * 3)]); })();
}
function dibujarCaracolaColor() {
  ctx.fillStyle = 'rgba(0,10,30,0.55)'; ctx.fillRect(0, 0, W, H);
  const cx = 160, cy = 64;
  const pos = { g: [cx, cy - 34], b: [cx, cy + 34], d: [cx - 40, cy], c: [cx + 40, cy] };
  for (const k in pos) {
    const [x, y] = pos[k], on = car.ult === k && car.tn > 0;
    ctx.fillStyle = '#28180f'; ctx.beginPath(); ctx.arc(x, y, on ? 18 : 15, 0, 7); ctx.fill();
    ctx.fillStyle = COLORES[COLOR_NOTA[k]]; ctx.beginPath(); ctx.arc(x, y, on ? 16 : 13, 0, 7); ctx.fill();
    dibujarNota(k, x - 6, y - 6, 1);
  }
  ctx.drawImage(IMG.iconos, 12, 0, 12, 12, cx - 12, cy - 12, 24, 24);
  // las manchas que se juntan
  const n = car.notas.length, t = car.fin ? Math.min(1, (1.3 - car.fin) / 0.6) : 0;
  car.notas.forEach((k, i) => {
    const x0 = 160 + (i - (n - 1) / 2) * 30, x = x0 + (160 - x0) * t;
    ctx.globalAlpha = 1 - t * 0.6; ctx.fillStyle = COLORES[COLOR_NOTA[k]];
    ctx.beginPath(); ctx.arc(x, 130, 9, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  });
  if (car.fin && car.mezcla) {
    const r = 4 + t * 9; ctx.fillStyle = '#28180f'; ctx.beginPath(); ctx.arc(160, 130, r + 2, 0, 7); ctx.fill();
    ctx.fillStyle = COLORES[car.mezcla]; ctx.beginPath(); ctx.arc(160, 130, r, 0, 7); ctx.fill();
    if (t >= 1) drawTextCenter('¡' + nombreColor(car.mezcla) + '!', 160, 146, '#fff', 1, '#28180f');
  }
  if (!car.fin) drawTextCenter(n ? 'Otra nota, o esperá...' : 'Pintá: tocá de 1 a 4 notas', 160, 148, '#cfe0ff');
  drawTextCenter('B para salir', 160, 164, '#8fa0c8');
}
function dibujarCaracola() {
  if (car.color) return dibujarCaracolaColor();
  ctx.fillStyle = 'rgba(0,10,30,0.55)'; ctx.fillRect(0, 0, W, H);
  const cx = 160, cy = 64;
  const pos = { g: [cx, cy - 34], b: [cx, cy + 34], d: [cx - 40, cy], c: [cx + 40, cy] };
  for (const k in pos) {
    const [x, y] = pos[k], on = car.ult === k && car.tn > 0;
    ctx.fillStyle = NOTAS[k].c; ctx.beginPath(); ctx.arc(x, y, on ? 17 : 14, 0, 7); ctx.fill();
    ctx.fillStyle = on ? '#fff' : '#fffc'; ctx.beginPath(); ctx.arc(x, y, on ? 15 : 12, 0, 7); ctx.fill();
    dibujarNota(k, x - 12, y - 12, 2);
  }
  ctx.drawImage(IMG.iconos, 12, 0, 12, 12, cx - 12, cy - 12, 24, 24);
  for (let i = 0; i < 3; i++) {
    const x = 122 + i * 28, y = 112;
    panel(x, y, 22, 22, 'rgba(20,30,60,0.9)', '#ffd23f');
    if (car.notas[i]) dibujarNota(car.notas[i], x - 1, y - 1, 2);
  }
  drawTextCenter('Tocá 3 notas · B para salir', 160, 140, '#ffffff', 1, '#0a1230');
  const sabidas = ['gaviotas', ...E.mel];
  // un cartel a cada costado: el nombre arriba y sus notas abajo (así entran todas y nunca se pisan)
  [0, 1].forEach(lado => {
    const M = sabidas.filter((m, i) => i % 2 === lado && MELODIAS[m]); if (!M.length) return;
    const x = lado ? 227 : 3; panel(x, 16, 90, M.length * 32 + 6, 'rgba(20,30,60,0.92)', '#ffd23f');
    M.forEach((m, i) => {
      drawText(MELODIAS[m].n.replace(/^Canción de c/, 'C'), x + 6, 21 + i * 32, '#ffe6a0');
      MELODIAS[m].s.forEach((k, j) => { const nx = x + 14 + j * 22, ny = 37 + i * 32; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(nx, ny + 1, 8, 0, 7); ctx.fill(); dibujarNota(k, nx - 6, ny - 5); });
    });
  });
}

// ---------- Mapa de la isla (capítulo 2) ----------
let LUGARES = [], mapaSel = 0;
function abrirMapa() {
  const vis = LUGARES.filter(l => E.visit[l.esc]);
  if (!vis.length) { correr(decir('El mapa está en blanco todavía.')); return; }
  mapaSel = Math.max(0, vis.findIndex(l => l.esc === E.esc)); modo = 'mapa'; SFX.ok();
}
function updateMapa() {
  const vis = LUGARES.filter(l => E.visit[l.esc]);
  if (inp.p.left || inp.p.up) { mapaSel = (mapaSel + vis.length - 1) % vis.length; SFX.move(); }
  if (inp.p.right || inp.p.down) { mapaSel = (mapaSel + 1) % vis.length; SFX.move(); }
  if (inp.p.b) { modo = 'juego'; SFX.back(); return; }
  if (inp.p.a) {
    const l = vis[mapaSel]; modo = 'juego'; SFX.ok();
    if (l.esc !== E.esc) correr(function* () { yield IR(l.esc, l.xe || 40, 1); });
  }
}
function dibujarMapa() {
  if (IMG[MAPA_IMG]) ctx.drawImage(IMG[MAPA_IMG], 0, 0, W, H);
  const vis = LUGARES.filter(l => E.visit[l.esc]);
  vis.forEach((l, i) => {
    const sel = i === mapaSel, aca = l.esc === E.esc;
    ctx.fillStyle = aca ? '#ffd23f' : '#c0392b'; ctx.beginPath(); ctx.arc(l.x, l.y, sel ? 4 : 3, 0, 7); ctx.fill();
    const tw = textWidth(l.n), lx = Math.max(2, Math.min(W - tw - 6, l.x - tw / 2 - 2));
    panel(lx, l.y + 5, tw + 4, 10, sel ? '#28180f' : 'rgba(255,250,235,0.85)', sel ? '#ffd23f' : '#8a6a40');
    drawText(l.n, lx + 2, l.y + 6, sel ? '#ffd23f' : '#28180f');
  });
  panel(4, 4, 168, 12, 'rgba(40,24,15,0.85)', '#ffd23f'); drawText('A viajar · B cerrar', 8, 6, '#fff');
}

// ---------- Libreta de Caro ----------
let LIBRETA = () => [];
function abrirLibreta() { modo = 'libreta'; SFX.ok(); }
function dibujarLibreta() {
  panel(40, 14, 240, 150, '#fff8e6', '#8a6a40');
  for (let y = 36; y < 160; y += 12) { ctx.fillStyle = '#d6e4f0'; ctx.fillRect(46, y, 228, 1); }
  drawTextCenter('Libreta de Caro', 160, 20, '#c0392b');
  let y = 38;
  for (const l of LIBRETA().filter(Boolean)) {
    const [hecho, txt] = l;
    ctx.fillStyle = '#28180f'; ctx.fillRect(50, y, 7, 7); ctx.fillStyle = '#fff8e6'; ctx.fillRect(51, y + 1, 5, 5);
    if (hecho) { ctx.fillStyle = '#2e9e44'; ctx.fillRect(52, y + 2, 3, 3); }
    wrapLines(txt, 26).forEach((t, k) => drawText(t, 62, y + k * 10, hecho ? '#8a8a8a' : '#28180f'));
    y += 12 + (wrapLines(txt, 26).length - 1) * 10;
  }
  drawTextCenter('A o B para cerrar', 160, 154, '#8a6a40');
}

// ---------- Mochila ----------
let moch = null;
function tripuDisponible() { return F('zarpo') ? ['coco', 'mia', 'iony', 'caro', 'nico', 'chip'] : (F('caracola') ? ['coco'] : []); }
function abrirMochila() {
  const T1 = tripuDisponible(), T2 = E.items.slice();
  if (!T1.length && !T2.length) { correr(decir('La mochila está vacía.')); return; }
  moch = { filas: [T1, T2].filter(f => f.length), f: 0, i: 0 }; modo = 'mochila'; SFX.move();
}
function updateMochila() {
  const m = moch, fila = m.filas[m.f];
  if (inp.p.left) { m.i = (m.i + fila.length - 1) % fila.length; SFX.move(); }
  if (inp.p.right) { m.i = (m.i + 1) % fila.length; SFX.move(); }
  if (inp.p.up || inp.p.down) { m.f = (m.f + 1) % m.filas.length; m.i = Math.min(m.i, m.filas[m.f].length - 1); SFX.move(); }
  if (inp.p.b) { modo = 'juego'; moch = null; SFX.back(); return; }
  if (inp.p.a) { const id = m.filas[m.f][m.i]; modo = 'juego'; moch = null; SFX.ok(); usarCon(id); }
}
function dibujarCaraChica(id, x, y, s = 22) {
  const im = id === 'cata' ? cataBusto('contento') : (IMG['cara_' + id + '_contento'] || IMG['cara_' + id + '_riendo']);
  const sy = { nico: 22, coco: 4, chip: 14 }[id] || 16, sx = id === 'coco' ? 16 : im ? Math.max(0, Math.round((im.width - 64) / 2)) : 0;   // la cara, centrada
  if (im) ctx.drawImage(im, sx, sy, 64, 64, x, y, s, s);
}
function dibujarMochila() {
  const m = moch;
  panel(14, 18, 292, 112, 'rgba(50,28,14,0.95)', '#ffd23f');
  drawText('MOCHILA', 22, 24, '#ffd23f');
  let y = 38;
  m.filas.forEach((fila, f) => {
    const esTripu = fila === m.filas[0] && tripuDisponible().length && fila[0] === tripuDisponible()[0];
    drawText(esTripu ? 'Tripulación' : 'Cosas', 22, y, '#c8a070');
    fila.forEach((id, i) => {
      const x = 22 + i * Math.min(30, Math.floor(252 / Math.max(1, fila.length - 1))), yy = y + 10, sel = f === m.f && i === m.i;
      ctx.fillStyle = sel ? '#ffd23f' : 'rgba(0,0,0,0.35)'; ctx.fillRect(x - 2, yy - 2, 28, 28);
      ctx.fillStyle = '#2a1a10'; ctx.fillRect(x, yy, 24, 24);
      if (esTripu) dibujarCaraChica(id, x + 1, yy + 1); else dibujarIcono(id, x, yy, 2);
    });
    y += 42;
  });
  const id = m.filas[m.f][m.i], nom = NOMBRES[id] || (ITEMS[id] && ITEMS[id].n) || id;
  const que = cerca ? ` → ${cerca.n}` : '';
  drawText((nom + que).slice(0, 34), 22, 118, '#fff');
}

// ---------- Dibujo ----------
function dibujarActor(a) {
  if (!a.vis) return;
  const S = SPR[a.spr]; if (!S) return;
  const im = a.spr === 'cata' ? cataCuerpo() : IMG[S.img];
  if (!im) return;
  a.t += 1 / 60;
  const fr = S[a.anim] || S.q || [0];
  const f = fr[Math.floor(a.t * (a.anim === 'habla' ? 3 : (S.vel || 8))) % fr.length];
  const bob = (a.anim === 'c' && !S.c) ? Math.floor(a.t * 8) % 2 : 0;
  const x = Math.round(a.x - S.fw / 2), y = Math.round(piso() - S.fh - a.y - bob + (a.dy || 0));
  if (a.y < 4 && S.fh < 60 && !a.sinSombra) { ctx.fillStyle = 'rgba(40,30,60,0.18)'; ctx.beginPath(); ctx.ellipse(Math.round(a.x), piso() + 0.5, Math.max(4, S.fw * 0.32), 1.6, 0, 0, 7); ctx.fill(); }
  const flip = ((a.mira || a.dir) < 0) !== !!S.izq;
  ctx.save();
  if (flip) { ctx.translate(x + S.fw, y); ctx.scale(-1, 1); ctx.drawImage(im, f * S.fw, 0, S.fw, S.fh, 0, 0, S.fw, S.fh); }
  else ctx.drawImage(im, f * S.fw, 0, S.fw, S.fh, x, y, S.fw, S.fh);
  ctx.restore();
  if (a.bufanda) { ctx.fillStyle = a.bufanda; ctx.fillRect(x + 2, y + 7, 8, 2); ctx.fillRect(x + (flip ? 8 : 2), y + 9, 2, 2); }
}
function dibujarBrillo(x, y) {
  const k = Math.floor(tBrillo * 6) % 2;
  if (IMG.destello) ctx.drawImage(IMG.destello, k * 5, 0, 5, 5, x - 2, y - 2, 5, 5);
  ctx.fillStyle = '#fff'; const r = 3 + Math.sin(tBrillo * 6) * 1.5;
  ctx.fillRect(x - r, y, r * 2 + 1, 1); ctx.fillRect(x, y - r, 1, r * 2 + 1);
}
function dibujarDialogo(d) {
  const lineas = d.pags[d.pag]; let n = Math.floor(d.n);
  if (d.quien === 'narrador') {
    panel(20, 6, 280, lineas.length * 11 + 10, 'rgba(255,230,138,0.95)', '#28180f');
    lineas.forEach(l => { const s = l.slice(0, Math.max(0, n)); n -= l.length + 1; });
    let m = Math.floor(d.n); lineas.forEach((l, i) => { drawText(l.slice(0, Math.max(0, m)), 26, 12 + i * 11, '#28180f'); m -= l.length + 1; });
    return;
  }
  const izq = d.lado === 'izq';
  let busto = null;
  if (d.quien === 'cata') busto = cataBusto(d.cara);
  else busto = IMG['cara_' + d.quien + '_' + d.cara] || IMG['cara_' + d.quien + '_contento'] || IMG['cara_' + d.quien + '_riendo'];
  let bx = izq ? 0 : W - (busto ? busto.width : 96);
  let by = H - (busto ? busto.height : 128);
  if ((d.cara === 'sorprendido' || d.cara === 'enojado') && d.pag === 0 && d.t0 < 0.35) { bx += Math.round(Math.random() * 4 - 2); by += Math.round(Math.random() * 2 - 1); }
  const px = busto ? (izq ? 92 : 4) : 20, pw = busto ? 224 : 280;
  panel(px, 124, pw, 52, 'rgba(255,250,240,0.96)', '#28180f');
  if (busto) ctx.drawImage(busto, bx, by);
  const nom = NOMBRES[d.quien] || d.quien;
  const nx = izq ? px + 6 : px + pw - textWidth(nom) - 14;
  panel(nx, 114, textWidth(nom) + 8, 12, '#28180f', '#ffd23f');
  drawText(nom, nx + 4, 116, '#ffd23f');
  let m = Math.floor(d.n);
  lineas.forEach((l, i) => { drawText(l.slice(0, Math.max(0, m)), px + 7, 130 + i * 11, '#28180f'); m -= l.length + 1; });
  if (d.n >= lineas.join(' ').length && Math.floor(T * 3) % 2) { ctx.fillStyle = '#c0392b'; const fx = Math.min(px + pw, izq || !busto ? W : bx) - 10; ctx.fillRect(fx, 168, 5, 3); ctx.fillRect(fx + 1, 171, 3, 1); }
}

// ---------- Escena principal de juego ----------
SCENES.aventura = {
  enter(arg) {
    modo = 'juego'; moch = null; car = null; guion = null; cmd = null; cola.length = 0;
    entrarEscena(E.esc, E.x, E.dir);
  },
  update(dt) {
    tBrillo += dt;
    for (const f of fx) f.t += dt; fx = fx.filter(f => f.t < f.dur);
    if (esc.update) esc.update(dt);
    if (ocupado()) { cerca = null; pasoGuion(dt); return; }
    if (modo === 'mochila') { updateMochila(); return; }
    if (modo === 'caracola') { updateCaracola(dt); return; }
    if (modo === 'mapa') { updateMapa(); return; }
    if (modo === 'libreta') { if (inp.p.a || inp.p.b) { modo = 'juego'; SFX.back(); } return; }
    for (const h of huellas) h.t += dt; huellas = huellas.filter(h => h.t < 7);
    // caminar
    let mv = 0;
    if (inp.left) mv = -1; else if (inp.right) mv = 1;
    if (mv) {
      cata.dir = mv; cata.anim = 'c'; cata.x += mv * 62 * dt;
      const val = v => typeof v === 'function' ? v() : v;
      const L = esc.xmin != null ? val(esc.xmin) : 6, R = esc.xmax != null ? val(esc.xmax) : 314;
      if (cata.x < L || cata.x > R) {
        const lado = cata.x < L ? 'izq' : 'der', s = esc.salidas && esc.salidas[lado];
        cata.x = Math.max(L, Math.min(R, cata.x)); cata.anim = 'q';
        // una pared en el medio (un pozo, un abismo): no es la salida
        const pared = typeof (lado === 'izq' ? esc.xmin : esc.xmax) === 'function' && (lado === 'izq' ? L > 40 : R < 280);
        if (pared) { if (esc.pared && !(cata.paredT > 0)) { cata.paredT = 3; correr(decir(esc.pared)); } }
        else if (s) {
          if (s.si && !s.si()) { cata.x += lado === 'izq' ? 10 : -10; correr(decir(s.no)); }
          else correr(function* () { if (s.guion) yield* s.guion(); yield IR(s.a, s.x, s.dir || (lado === 'izq' ? -1 : 1)); });
        }
      }
      if (esc.nieve && (!huellas.length || Math.abs(huellas[huellas.length - 1].x - cata.x) > 5)) huellas.push({ x: cata.x - 1, t: 0 });
      cata.quieto = 0; cata.mira = 0;
    } else {
      if (cata.paredT > 0) cata.paredT -= dt;
      cata.anim = 'q'; cata.quieto = (cata.quieto || 0) + dt;
      const ciclo = (cata.quieto - 5) % 6;
      cata.mira = cata.quieto > 5 && ciclo > 2 && ciclo < 3.5 ? -cata.dir : 0;   // si se queda quieta, mira para el otro lado
    }
    moverFila(dt);
    E.x = cata.x; E.dir = cata.dir;
    cerca = buscarCerca();
    if (inp.p.a || (inp.p.up && cerca)) { if (cerca) { SFX.move(); interactuar(cerca); } else correr(decir(esc.nada || ['No hay nada acá cerca.', 'Mmm... nada por acá.'])); return; }
    if (inp.p.b) { abrirMochila(); return; }
    if (inp.p.y) { abrirCaracola(); return; }
    if (inp.p.start) { guardarAv(); go('avMapa'); return; }
    // Coco avisa si pasa un rato sin avanzar
    E.tAv = (E.tAv || 0) + dt;
    const espera = E.cap === 2 ? 90 : 55;
    if ((F('intro') || F('intro2')) && E.tAv > espera) { E.tAv = 0; correr(pistaCoco(false)); }
  },
  draw() {
    const bg = typeof esc.fondo === 'function' ? esc.fondo() : esc.fondo;
    if (IMG['fondo_' + bg]) ctx.drawImage(IMG['fondo_' + bg], 0, 0);
    if (esc.dibujarFondo) esc.dibujarFondo();
    for (const c of cosasVisibles()) if (c.dibujar) c.dibujar(c);
    const lista = Object.values(ACT).concat([cata]).sort((a, b) => (a.capa || 0) - (b.capa || 0));
    if (esc.nieve) for (const h of huellas) { ctx.fillStyle = `rgba(120,130,170,${Math.max(0, 0.35 - h.t * 0.05)})`; ctx.fillRect(Math.round(h.x), piso() - 1, 2, 1); }
    for (const a of lista) dibujarActor(a);
    if (esc.dibujarFrente) esc.dibujarFrente();
    if (esc.nieva || (E.cap === 2 && F('fin2') && !esc.adentro)) dibujarNieve(F('fin2') ? 70 : 35);
    for (const f of fx) f.draw();
    if (!ocupado() && modo === 'juego') {
      for (const c of cosasVisibles()) if (Math.abs(xDe(c) - cata.x) < 70 && c !== cerca) {
        ctx.globalAlpha = 0.45; dibujarBrillo(xDe(c), c.y || piso() - 30); ctx.globalAlpha = 1;
      }
      if (cerca) {
        const x = xDe(cerca), y = cerca.y || piso() - 30;
        dibujarBrillo(x, y);
        const tw = textWidth(cerca.n);
        const lx = Math.max(2, Math.min(W - tw - 8, x - tw / 2 - 3));
        panel(lx, y - 17, tw + 6, 11, 'rgba(20,12,6,0.8)', '#ffd23f'); drawText(cerca.n, lx + 3, y - 15, '#fff');
      }
    }
    if (!ocupado() && modo === 'juego') dibujarFlechas();
    if (cmd && cmd.draw) cmd.draw();
    if (modo === 'mochila') dibujarMochila();
    if (modo === 'caracola') dibujarCaracola();
    if (modo === 'mapa') dibujarMapa();
    if (modo === 'libreta') dibujarLibreta();
    if (fadeA > 0) { ctx.fillStyle = `rgba(0,0,0,${fadeA})`; ctx.fillRect(0, 0, W, H); }
  }
};

// ---------- Vestidor (espejo del camarote) ----------
SCENES.vestidor = {
  enter() { this.f = 0; this.t = 0; playSong('musical'); },
  filas() {
    const R = [{ k: 'pan', n: 'Pañuelo', ops: PANUELOS.map(p => p[0]) }];
    R.push({ k: 'rem', n: 'Remera', ops: E.acc.includes('remeras') ? REMERAS.map(p => p[0]) : ['Celeste'], nota: E.acc.includes('remeras') ? '' : 'Hay más en el baúl' });
    const CORTO = { mono: 'Moño', gorrito: 'Gorrito', orejeras: 'Orejeras', pompon: 'Pompón', collar: 'Collar', bufanda: 'Bufanda', estrellita: 'Estrellita', escarcha: 'Escarcha', pintura: 'Pintura', boina: 'Boina', arcoiris: 'Arcoíris', corazones: 'Corazón', sombrero: 'Sombrero', estrellas: 'Estrellita', antiparras: 'Antiparras', globitos: 'Globito', clavesol: 'Musical', perlitas: 'Perlitas', capitana: 'Capitana' };
    if (E.acc.includes('anteojos')) R.push({ k: 'anteojos', n: 'Anteojos', ops: ['No', 'Sí'] });
    for (const [k, n, lista] of [['mejilla', 'Cachete', ['estrellita', 'escarcha', 'pintura', 'clavesol']], ['cabeza', 'Cabeza', ['mono', 'gorrito', 'orejeras', 'pompon', 'boina', 'sombrero', 'antiparras', 'capitana']], ['cuello', 'Cuello', ['collar', 'bufanda', 'arcoiris', 'perlitas']], ['aros', 'Aritos', ['corazones', 'estrellas', 'globitos']]]) {
      const tiene = lista.filter(a => E.acc.includes(a));
      if (tiene.length) R.push({ k, n, ops: ['Nada'].concat(tiene.map(a => CORTO[a])), vals: [''].concat(tiene) });
    }
    if (E.acc.includes('mitones')) R.push({ k: 'mitones', n: 'Mitones', ops: ['No', 'Sí'] });
    if (E.acc.includes('notita')) R.push({ k: 'notita', n: 'Notita', ops: ['No', 'Sí'] });
    if (E.acc.includes('ninja')) R.push({ k: 'ninja', n: 'Traje ninja', ops: ['No', 'Sí'] });
    R.push({ k: 'listo', n: 'Listo', ops: [] });
    return R;
  },
  valor(r) {
    const v = E.ropa[r.k];
    if (r.k === 'pan' || r.k === 'rem') return v;
    if (r.vals) return Math.max(0, r.vals.indexOf(v));
    return v ? 1 : 0;
  },
  poner(r, i) {
    if (r.k === 'pan' || r.k === 'rem') E.ropa[r.k] = i;
    else if (r.vals) E.ropa[r.k] = r.vals[i];
    else E.ropa[r.k] = i === 1;
    guardarAv();
  },
  update(dt) {
    this.t += dt; const R = this.filas(); this.f = Math.min(this.f, R.length - 1);
    if (inp.p.up) { this.f = (this.f + R.length - 1) % R.length; SFX.move(); }
    if (inp.p.down) { this.f = (this.f + 1) % R.length; SFX.move(); }
    const r = R[this.f];
    if (r.ops.length > 1 && (inp.p.left || inp.p.right)) {
      const n = r.ops.length, i = (this.valor(r) + (inp.p.left ? n - 1 : 1)) % n; this.poner(r, i); SFX.bombon();
    }
    if (inp.p.b || (inp.p.a && r.k === 'listo')) { SFX.ok(); go('aventura'); }
  },
  draw() {
    if (IMG.fondo_camarote) ctx.drawImage(IMG.fondo_camarote, 0, 0);
    ctx.fillStyle = 'rgba(20,10,30,0.6)'; ctx.fillRect(0, 0, W, H);
    // espejo
    ctx.fillStyle = '#c9a24a'; ctx.fillRect(10, 18, 112, 156); ctx.fillStyle = '#7a5a20'; ctx.fillRect(13, 21, 106, 150);
    ctx.fillStyle = '#bfe2f0'; ctx.fillRect(16, 24, 100, 144);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(20, 28, 6, 60);
    ctx.drawImage(cataBusto(Math.floor(this.t / 3) % 2 ? 'riendo' : 'contento'), 18, 40);
    drawText('VESTIDOR', 136, 8, '#ffd23f', 1, '#28180f');
    const R = this.filas(), alto = Math.min(15, Math.floor(147 / R.length));   // con mucha ropa, los renglones van más juntos
    R.forEach((r, i) => {
      const y = 20 + i * alto, sel = i === this.f;
      if (sel) { ctx.fillStyle = 'rgba(255,210,63,0.25)'; ctx.fillRect(132, y - 3, 184, Math.min(14, alto + 1)); }
      drawText(r.n, 136, y, sel ? '#ffd23f' : '#fff');
      if (r.ops.length) {
        const v = this.valor(r), txt = r.ops[v];
        if (r.k === 'pan' || r.k === 'rem') {
          const h = (r.k === 'pan' ? PANUELOS : REMERAS)[v][1];
          const col = h === null ? (r.k === 'pan' ? '#d8282f' : '#9fd0f0') : 'rgb(' + hsv2rgb(h, r.k === 'pan' ? 0.85 : 0.4, r.k === 'pan' ? 0.9 : 0.95).join(',') + ')';
          ctx.fillStyle = '#28180f'; ctx.fillRect(225, y - 1, 10, 10); ctx.fillStyle = col; ctx.fillRect(226, y, 8, 8);
        }
        drawText((r.ops.length > 1 && sel ? '<' : ' ') + txt + (r.ops.length > 1 && sel ? '>' : ''), Math.min(238, W - 2 - textWidth(txt) - 16), y, '#fff');   // los nombres largos se corren para no salirse de la pantalla
      }
      if (r.nota && sel) drawText(r.nota, 136, y + 9, '#c8a070');
    });
    // Cata chiquita con la ropa
    const cc = cataCuerpo(); ctx.drawImage(cc, (Math.floor(this.t * 4) % 2 + 1) * 16, 0, 16, 24, 290, 140, 16, 24);
    drawText('Ropa: ' + E.acc.length + '/' + TOTAL_ROPA, 136, 168, '#c8a070');
  }
};

// ---------- Título: elegir capítulo ----------
const CAPITULOS = [{ n: 1, t: 'La Isla de Chocolate' }, { n: 2, t: 'La Isla de Helado' }, { n: 3, t: 'La Isla Arcoíris' }, { n: 4, t: 'La Isla de los Dinosaurios' }, { n: 5, t: 'La Isla de los Globos' }, { n: 6, t: 'La Isla de las Estrellas' }, { n: 7, t: 'La Isla Musical' }, { n: 8, t: 'La Isla de Cristal' }, { n: 9, t: 'La Isla Tortuga' }, { n: 10, t: 'La Isla de las Nubes' }];
const VERSION = 'v2.2.0';
const CARRERAS_PRUEBA = false;   // la prueba de carreras (Dustline): oculta, es una sorpresa para Cata
SCENES.avTitulo = {
  enter() { this.t = 0; this.op = this.op || 0; playSong('titulo'); },
  update(dt) {
    this.t += dt;
    if (inp.l1 && inp.r1 && this.t > 0.3) { SFX.ok(); go('globosMenu'); return; }
    if (inp.p.y) { audioInit(); cambiarMusica(); SFX.ok(); }   // secreto: L1 + R1 juntos abre la prueba de carreras de globos
    if (CARRERAS_PRUEBA && (inp.p.up || inp.p.down)) { this.op = 1 - this.op; SFX.move(); }
    if ((inp.p.a || inp.p.start) && this.t > 0.3) {
      audioInit(); SFX.ok();
      if (CARRERAS_PRUEBA && this.op === 1) { location.href = 'carrera.html'; return; }   // la prueba de carreras (Dustline)
      go('avMapa');
    }
  },
  draw() {
    if (IMG.fondo_titulo) ctx.drawImage(IMG.fondo_titulo, 0, 0, W, H);
    drawTextCenter('La Marinera Cata 2', 160, 8, '#ffd23f', 2, '#28180f');
    drawText(VERSION, W - textWidth(VERSION) - 3, H - 10, '#ffffff', 1, '#28180f');
    { const t = 'Y: música ' + (musicaPrendida() ? 'sí' : 'no'); drawText(t, W - textWidth(t) - 3, H - 20, '#ffffff', 1, '#28180f'); }
    if (!CARRERAS_PRUEBA) { if (Math.floor(this.t * 2) % 2 === 0) { panel(74, 140, 172, 18, 'rgba(40,20,10,0.88)', '#ffd23f'); drawTextCenter('Apretá A para jugar', 160, 145, '#ffd23f'); } }
    else { panel(96, 134, 128, 32, 'rgba(40,20,10,0.88)', '#ffd23f');
    ['Aventura', 'Carreras (prueba)'].forEach((o, i) => { const sel = i === this.op, on = !sel || Math.floor(this.t * 3) % 3; drawTextCenter((sel ? '> ' : '  ') + o + (sel ? ' <' : '  '), 160, 138 + i * 13, sel ? (on ? '#ffd23f' : '#fff3c0') : '#c8a070'); }); }
  }
};
// ---------- Elegir capítulo en el mapa del océano (el del primer juego) ----------
const ISLAS_MAPA = [
  { n: 'Isla de Chocolate', x: 62, y: 52, cap: 1 }, { n: 'Isla de Helado', x: 143, y: 55, cap: 2 }, { n: 'Isla Arcoíris', x: 213, y: 55, cap: 3 },
  { n: 'Isla de los Dinosaurios', x: 50, y: 97, cap: 4 }, { n: 'Isla de los Globos', x: 193, y: 97, cap: 5 }, { n: 'Isla de las Estrellas', x: 128, y: 103, cap: 6 },
  { n: 'Isla Musical', x: 70, y: 147, cap: 7 }, { n: 'Isla de Cristal', x: 273, y: 100, cap: 8 }, { n: 'Isla Tortuga', x: 140, y: 150, cap: 9 },
  { n: 'Isla de las Nubes', x: 222, y: 150, cap: 10 }];
const capListo = is => !!is.cap && !!CAPS[is.cap];
let mapaIsla = 0;
SCENES.avMapa = {
  enter() {
    this.t = 0; this.sub = null; playSong('titulo');
    // arranca en el último capítulo que tiene partida guardada
    for (let i = 0; i < ISLAS_MAPA.length; i++) if (capListo(ISLAS_MAPA[i]) && cargarAv(ISLAS_MAPA[i].cap)) mapaIsla = i;
    const is = ISLAS_MAPA[mapaIsla]; this.bx = is.x + 16; this.by = is.y - 4;
  },
  update(dt) {
    this.t += dt;
    const is = ISLAS_MAPA[mapaIsla];
    this.bx += (is.x + 16 - this.bx) * Math.min(1, dt * 6); this.by += (is.y - 4 - this.by) * Math.min(1, dt * 6);
    if (this.sub === null) {
      if (inp.p.right || inp.p.down) { mapaIsla = (mapaIsla + 1) % ISLAS_MAPA.length; SFX.move(); }
      if (inp.p.left || inp.p.up) { mapaIsla = (mapaIsla + ISLAS_MAPA.length - 1) % ISLAS_MAPA.length; SFX.move(); }
      if ((inp.p.a || inp.p.start) && this.t > 0.3) {
        if (!capListo(is)) { SFX.back(); return; }
        SFX.ok();
        if (cargarAv(is.cap)) this.sub = 0; else this.empezar(is.cap, false);
      }
      if (inp.p.b) { SFX.back(); go('avTitulo'); }
    } else {
      if (inp.p.up || inp.p.down) { this.sub = 1 - this.sub; SFX.move(); }
      if (inp.p.b) { this.sub = null; SFX.back(); }
      if (inp.p.a) { SFX.ok(); this.empezar(is.cap, this.sub === 0); }
    }
  },
  empezar(n, seguir) {
    E = seguir ? Object.assign(nuevoEstado(n), cargarAv(n)) : nuevoEstado(n);
    E.cap = n; sumarAnteriores(E); usarCap(n); guardarAv(); go('aventura');
  },
  draw() {
    ctx.drawImage(IMG.mapa_oceano, 0, 0);
    ISLAS_MAPA.forEach(is => {
      if (!capListo(is)) {
        ctx.globalAlpha = 0.35; ctx.fillStyle = '#2a2030'; ctx.fillRect(is.x - 22, is.y - 18, 44, 34); ctx.globalAlpha = 1;
        ctx.drawImage(IMG.candado, is.x - 4, is.y - 4);
      }
    });
    const is = ISLAS_MAPA[mapaIsla], p = Math.floor(T * 3) % 2;
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(is.x - 24 - p, is.y - 20 - p, 4, 1); ctx.fillRect(is.x - 24 - p, is.y - 20 - p, 1, 4);
    ctx.fillRect(is.x + 21 + p, is.y - 20 - p, 4, 1); ctx.fillRect(is.x + 24 + p, is.y - 20 - p, 1, 4);
    ctx.fillRect(is.x - 24 - p, is.y + 18 + p, 4, 1); ctx.fillRect(is.x - 24 - p, is.y + 15 + p, 1, 4);
    ctx.fillRect(is.x + 21 + p, is.y + 18 + p, 4, 1); ctx.fillRect(is.x + 24 + p, is.y + 15 + p, 1, 4);
    ctx.drawImage(IMG.barquito, Math.round(this.bx), Math.round(this.by + Math.sin(T * 3) * 1.5));
    const abajo = is.y > 120;   // si la isla está abajo, el cartel va arriba para no taparla
    if (this.sub === null) {
      const y = abajo ? 2 : 148;
      panel(60, y, 200, 31, 'rgba(40,20,10,0.9)', '#ffd23f');
      drawTextCenter(is.n, 160, y + 4, '#ffd23f');
      drawTextCenter(capListo(is) ? 'Capítulo ' + is.cap + ' - A: zarpar' : '¡Muy pronto!', 160, y + 17, capListo(is) ? '#9dffa0' : '#ffb0b0');
    } else {
      const y = abajo ? 40 : 112;
      panel(60, y, 200, 64, 'rgba(40,20,10,0.92)', '#ffd23f');
      drawTextCenter(is.n, 160, y + 6, '#ffd23f');
      ['Continuar', 'Empezar de nuevo'].forEach((o, i) => drawTextCenter((i === this.sub ? '> ' : '  ') + o + (i === this.sub ? ' <' : '  '), 160, y + 24 + i * 13, i === this.sub ? '#ffd23f' : '#c8a070'));
      drawTextCenter('B para volver', 160, y + 53, '#a08060');
    }
    drawText(VERSION, W - textWidth(VERSION) - 3, 2, '#ffffff', 1, '#0a2040');
  }
};
