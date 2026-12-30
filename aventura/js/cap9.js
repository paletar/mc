'use strict';
// ================= CAPÍTULO 9: LA ISLA TORTUGA =================
// La isla es Tula, una tortuga gigante. El Capitán Tormenta la ató con tres sogas de algas y una cadena con un ancla.
// Cata bucea (SCENES.buceo9): unta las sogas con la pasta de Nico y los peces se las comen, como en Pinocho. La cadena se
// suelta con una bomba de burbujas (caracola vacía + pez globo + medusa). Al final aparece el Capitán en persona y Tula
// escapa nadando (SCENES.persecucion9). Todo lo del capítulo está en este archivo.

// ---------- Imágenes: una sola tabla con las medidas de cada cuadro ----------
const HOJAS9 = {
  cata: [30, 20], tula_abajo: [220, 110], tula: [100, 56], soga: [16, 32], soga_pasta: [16, 32], cadena: [16, 32], ancla: [56, 64], planta: [18, 26],
  almeja: [28, 22], pez: [14, 9], globo: [30, 28], medusa: [18, 24], caracola: [16, 14], bomba: [22, 22], erizo: [20, 18], pezote: [28, 18], red_grande: [96, 84], ancla_grande: [112, 128], alga: [40, 66], tula_cabeza: [132, 80], rocas: [16, 16],
  barco: [140, 84], red: [24, 24], anclita: [16, 20], mar1: [320, 180], mar2: [320, 180], mar3: [320, 180], mar_superficie: [320, 120],
};
for (const n in HOJAS9) ASSETS_CAP.push(['u_' + n, 'assets/c9/' + n + '.png']);
ASSETS_CAP.push(['fondo_u_caparazon', 'assets/c9/caparazon.png'], ['c6_tormenta', 'assets/c6/tormenta.png']);
['pasta', 'caracolita', 'medusita', 'pezglobo', 'bombaburbuja'].forEach(n => ASSETS_CAP.push(['ico_' + n, 'assets/c9/ico_' + n + '.png']));
['tula_contento', 'tula_riendo', 'tula_triste', 'tormenta_enojado', 'tormenta_contento', 'tormenta_sorprendido'].forEach(n => ASSETS_CAP.push(['cara_' + n, 'assets/caras/' + n + '.png']));
// dibuja un cuadro centrado en (x, y); o = { izq, esc, ang, alfa }
function spr9(n, f, x, y, o) {
  const im = IMG['u_' + n]; if (!im) return; const [w, h] = HOJAS9[n];
  if (!o) { ctx.drawImage(im, f * w, 0, w, h, Math.round(x - w / 2), Math.round(y - h / 2), w, h); return; }
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (o.alfa != null) ctx.globalAlpha = o.alfa;
  if (o.izq) ctx.scale(-1, 1); if (o.ang) ctx.rotate(o.ang); const k = o.esc || 1; if (k !== 1) ctx.scale(k, k);
  ctx.drawImage(im, f * w, 0, w, h, -w / 2, -h / 2, w, h); ctx.restore();
}
const lienzo9 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
const azar9 = (a, b) => a + Math.random() * (b - a);
const lim9 = (v, a, b) => Math.max(a, Math.min(b, v));

Object.assign(NOMBRE_ESC, { ucubierta: 'Barco', ucaparazon: 'Isla Tortuga', ucamarote: 'Barco' });
Object.assign(NOMBRES, { tula: 'Tula', tormenta: 'Capitán Tormenta' });
Object.assign(VOZ, { tula: 240, tormenta: 130 });
Object.assign(ITEMS, {
  brujula9: { n: 'Nueve fragmentos de brújula', d: 'Ya tengo nueve. ¡Falta uno solo!', icono: ['brujula'] },
  pasta: { n: 'Pasta riquísima', d: 'La pasta de Nico. ¡A los peces les encanta!' },
  caracolita: { n: 'Caracola vacía', d: 'Para guardar las burbujas de la bomba.' },
  pezglobo: { n: 'Pez globo gruñón', d: '¡El mejor inflador de burbujas del mar!' },
  medusita: { n: 'Medusa brillante', d: 'Brilla como una mecha, pero no quema.' },
  bombaburbuja: { n: 'Bomba de burbujas', d: 'Hace ¡PUM! y sale muchísima espuma.' },
});
SPR.tormenta = { img: 'c6_tormenta', fw: 34, fh: 44, q: [0], habla: [1, 0], enojado: [2, 0], sorprendido: [3], vel: 3 };

// ================= LOS LUGARES DEL FONDO DEL MAR =================
// Medidas en casilleros de 16. r = rocas [x, y, ancho, alto]; cava = huecos (solo en la fosa); base = fila de la arena.
const SUP9 = 72;   // dónde está la superficie del agua
const ZONAS9 = {
  1: { n: 'Arrecife de colores', w: 44, h: 28, base: 26, mar: 'mar1', musica: 'tortuga', tinte: 'rgba(255,170,120,0.22)', oscuro: 0,
    r: [[0, 6, 4, 22], [41, 6, 3, 22], [10, 16, 7, 3], [18, 21, 6, 6], [33, 14, 5, 3], [36, 20, 6, 7], [21, 12, 4, 2]],
    soga: { x: 29, y1: 26 }, ini: 10,
    plantas: [[13, 16], [25.5, 26], [35, 14], [15.5, 26]], almejas: [[6, 26], [33, 26], [20.5, 21]], erizos: [[23, 21], [38, 20], [16, 16]],
    bichos: [['medusa', 26, 9, 3], ['pez', 23, 18.5, 4], ['medusa', 32.5, 21.5, 2.5]], corr: [], grupos: [] },
  2: { n: 'Bosque de algas', w: 54, h: 36, base: 34, mar: 'mar2', musica: 'tortuga', tinte: 'rgba(30,120,90,0.35)', oscuro: 0, algas: true,
    r: [[0, 6, 3, 30], [51, 6, 3, 30], [3, 14, 12, 3], [21, 10, 7, 3], [23, 21, 3, 14], [10, 23, 8, 3], [31, 16, 8, 3], [31, 28, 6, 7], [45, 25, 6, 3]],
    soga: { x: 42, y1: 34 }, ini: 12,
    plantas: [[9, 14], [24.5, 10], [14, 23], [20.5, 34], [35, 16], [34, 28], [47, 25], [39.5, 34], [6, 34]], almejas: [[12, 34], [24.5, 21], [48.5, 34]],
    erizos: [[6, 14], [16.5, 23], [37.5, 16], [32, 28], [17.5, 34]],
    bichos: [['medusa', 19, 14, 4], ['pez', 29.2, 24, 2.3], ['medusa', 40, 12, 4], ['pez', 45, 30, 4], ['pez', 7.5, 28, 3]],
    corr: [[39, 18, 12, 5, -1, 0], [26, 13, 5, 21, 0, -1], [3, 17, 5, 15, 0, -1]], grupos: [[8, 21], [20, 30.5], [47.5, 32]],
    globo: [13.5, 31], rutaGlobo: [[20, 27.5], [20, 19], [18, 11], [18, 3]] },
  3: { n: 'La fosa oscura', w: 50, h: 46, base: 44, mar: 'mar3', musica: 'noche', tinte: 'rgba(40,40,110,0.4)', oscuro: 0.88,
    r: [[0, 6, 3, 40], [47, 6, 3, 40], [3, 14, 44, 31]],
    cava: [[6, 13, 6, 12], [5, 21, 16, 9], [19, 24, 10, 5], [27, 22, 8, 5], [36, 13, 6, 10], [32, 20, 14, 9], [8, 29, 5, 8], [37, 28, 5, 9], [6, 35, 38, 9], [18, 31, 14, 12]],
    soga: { x: 25, y0: 31.5, y1: 44 }, ini: 9,
    plantas: [[16.5, 30], [34.5, 29], [12, 44], [21, 44], [38, 44], [30, 14]], almejas: [[6.5, 30], [44, 29], [30, 44], [16, 44]], erizos: [[14, 30], [42, 29], [33.5, 44], [9, 44], [24, 29]],
    bichos: [['medusa', 9, 18, 3], ['medusa', 39, 19, 3], ['pez', 25, 26, 4], ['pez', 14, 39, 4], ['medusa', 34, 39, 3]], corr: [], grupos: [[18.5, 26.5], [44, 25], [41, 41]],
    rutaMedusa: [[14, 25.5], [23, 26.5], [30, 24.5], [38, 25], [39.5, 32], [39.5, 38], [33, 39], [25, 38], [12, 39.5], [10.5, 32]] },
  4: { n: 'El ancla gigante', w: 40, h: 40, base: 38, mar: 'mar3', musica: 'cristal', tinte: 'rgba(40,60,120,0.35)', oscuro: 0.45,
    r: [[0, 8, 4, 32], [36, 8, 4, 32], [4, 18, 7, 3], [27, 15, 9, 3], [9, 28, 6, 3], [28, 27, 8, 3]],
    cadena: { x: 20, y1: 31 }, ini: 11,
    plantas: [[8, 18], [30, 15], [12, 28], [31, 27], [8, 38], [28, 38]], almejas: [[33, 38], [13.5, 38]], erizos: [[5.5, 18], [34, 27], [24.5, 38]],
    bichos: [['medusa', 15, 14, 4], ['pez', 24, 23, 4], ['medusa', 25, 31, 3]], corr: [], grupos: [] },
};
const OBJ9 = { soga: 'soga', cadena: 'cadena', bomba: 'bomba', caracola: 'caracola', globo: 'globo', medusa: 'medusa', paseo: 'paseo' };

function armarTiles9(z) {   // la grilla de rocas y su dibujo entero, una sola vez
  const Z = ZONAS9[z], g = new Uint8Array(Z.w * Z.h), p = (x, y, v) => { if (x >= 0 && y >= 0 && x < Z.w && y < Z.h) g[y * Z.w + x] = v; };
  for (const [x, y, w, h] of Z.r) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, 1);
  for (const [x, y, w, h] of Z.cava || []) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, 0);
  for (let y = Z.base; y < Z.h; y++) for (let x = 0; x < Z.w; x++) p(x, y, 2);
  const [c, x2] = lienzo9(Z.w * 16, Z.h * 16), im = IMG.u_rocas, s = (x, y) => x < 0 || x >= Z.w || y >= Z.h || (y >= 0 && g[y * Z.w + x] > 0);
  for (let y = 0; y < Z.h; y++) for (let x = 0; x < Z.w; x++) {
    const v = g[y * Z.w + x]; if (!v) continue; const X = x * 16, Y = y * 16, arr = !s(x, y - 1);
    if (im) x2.drawImage(im, (v === 2 ? 3 : 0) * 16, 0, 16, 16, X, Y, 16, 16);
    if (im && v === 1 && arr) x2.drawImage(im, ((x * 7 + y) % 5 === 0 ? 2 : 1) * 16, 0, 16, 16, X, Y, 16, 16);
    if (Z.tinte) { x2.fillStyle = Z.tinte; x2.fillRect(X, Y, 16, 16); }
    const jag = k => (x * 31 + y * 17 + k * 13) % 7 % 3; x2.fillStyle = 'rgba(10,14,40,0.5)';   // orilla gastada: cada pedacito entra 0, 1 o 2 puntos
    if (v === 1) for (let k = 0; k < 4; k++) {
      const j = jag(k), q = k * 4; if (!s(x - 1, y)) { x2.clearRect(X, Y + q, j, 4); x2.fillRect(X + j, Y + q, 2, 4); } if (!s(x + 1, y)) { x2.clearRect(X + 16 - j, Y + q, j, 4); x2.fillRect(X + 14 - j, Y + q, 2, 4); }
      if (!s(x, y + 1)) { x2.clearRect(X + q, Y + 16 - j, 4, j); x2.fillRect(X + q, Y + 13 - j, 4, 3); }
    }
    for (const [dx, dy, cx, cy] of [[-1, -1, 0, 0], [1, -1, 1, 0], [-1, 1, 0, 1], [1, 1, 1, 1]]) if (!s(x + dx, y) && !s(x, y + dy)) for (let k = 0; k < 5; k++) x2.clearRect(X + (cx ? 16 - (5 - k) : 0), Y + (cy ? 15 - k : k), 5 - k, 1);
  }
  // adentro de la roca se oscurece de a poco: una sombra de un punto por casillero, agrandada y suavizada
  const [m, xm] = lienzo9(Z.w, Z.h); let hay = (x, y) => s(x, y) || y < 0;
  for (let y = 0; y < Z.h; y++) for (let x = 0; x < Z.w; x++) { if (g[y * Z.w + x] !== 1) continue; let d = 2; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (!hay(x + i, y + j)) d = Math.min(d, Math.max(Math.abs(i), Math.abs(j)) - 1); if (d) { xm.fillStyle = `rgba(8,12,36,${d === 1 ? 0.16 : 0.36})`; xm.fillRect(x, y, 1, 1); } }
  x2.imageSmoothingEnabled = true; x2.globalCompositeOperation = 'source-atop'; x2.drawImage(m, 0, 0, c.width, c.height); x2.globalCompositeOperation = 'source-over';
  return { g, img: c };
}
let luz9 = null;
function luzRedonda9() { if (luz9) return luz9; const [c, x] = lienzo9(64, 64); for (let i = 6; i >= 1; i--) { x.fillStyle = 'rgba(0,0,0,0.3)'; x.beginPath(); x.arc(32, 32, 32 * i / 6, 0, 7); x.fill(); } return (luz9 = c); }
const espejos9 = {};   // fondos de agua repetidos en espejo (para el parallax)
function espejado9(n) { if (espejos9[n]) return espejos9[n]; const im = IMG['u_' + n]; if (!im) return null; const [c, x] = lienzo9(640, im.height); x.drawImage(im, 0, 0); x.translate(640, 0); x.scale(-1, 1); x.drawImage(im, 0, 0); return (espejos9[n] = c); }
function dibujarParallax9(n, off, y) { const c = espejado9(n); if (!c) return; const o = ((Math.floor(off) % 640) + 640) % 640; ctx.drawImage(c, -o, y); if (o > 320) ctx.drawImage(c, 640 - o, y); }
const ALTO9 = 140, altos9 = {};   // fondo de buceo: el agua se alarga, así la arena aparece recién abajo de todo
function fondoAlto9(n) {
  if (altos9[n]) return altos9[n]; const im = espejado9(n); if (!im) return null; const [c, x] = lienzo9(640, 180 + ALTO9), k = { mar1: 74, mar2: 74, mar3: 66 }[n], luz = { mar1: 0.2, mar2: 0.13, mar3: 0.05 }[n];
  // el color del dibujo, promediado por franjas (se lee una sola vez)
  const [m, xm] = lienzo9(1, 9); xm.imageSmoothingEnabled = true; const col = i => { xm.drawImage(im, 0, i * 20, 640, 20, 0, i, 1, 1); return `rgb(${[...xm.getImageData(0, i, 1, 1).data].slice(0, 3).join(',')})`; };
  x.drawImage(im, 0, k, 640, 180 - k, 0, k + ALTO9, 640, 180 - k); const alto = k + ALTO9 + 30, G = x.createLinearGradient(0, 0, 0, alto), C = n === 'mar3' ? ['rgb(46,52,118)', 'rgb(33,38,94)', 'rgb(23,27,74)', 'rgb(16,20,58)'] : [0, 1, 2, 3].map(col);
  C.forEach((q, i) => G.addColorStop(i / (C.length - 1) * (k + ALTO9) / alto, q)); G.addColorStop(1, C[C.length - 1].replace('rgb', 'rgba').replace(')', ',0)')); x.fillStyle = G; x.fillRect(0, 0, 640, alto);
  for (let i = 0; i < 15; i++) {   // rayitos que bajan en diagonal y se apagan
    const a = 8 + (i * 43) % 640, w = 5 + (i * 7) % 14, L = 120 + (i * 53) % 120, R = x.createLinearGradient(0, 0, 0, L); R.addColorStop(0, `rgba(235,255,255,${luz})`); R.addColorStop(1, 'rgba(235,255,255,0)'); x.fillStyle = R;
    for (const o of [-640, 0, 640]) for (const e of [0, w * 0.3]) { x.beginPath(); x.moveTo(a + o + e, 0); x.lineTo(a + o + w - e, 0); x.lineTo(a + o + w * 2.1 - e + (i % 5 - 2) * 16, L); x.lineTo(a + o + e - w * 0.6 + (i % 5 - 2) * 16, L); x.fill(); }
  }
  return (altos9[n] = c);
}
// saca el bordecito fucsia que les quedó a algunos dibujos (una sola vez por dibujo)
const limpios9 = {};
function limpio9(n, col) {
  if (limpios9[n]) return limpios9[n]; const im = IMG['u_' + n]; if (!im) return null; const [c, x] = lienzo9(im.width, im.height); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, c.width, c.height), q = D.data;
  for (let i = 0; i < q.length; i += 4) if (q[i + 3] && q[i] > q[i + 1] + 25 && q[i + 2] > q[i + 1] + 12) { q[i] = col[0]; q[i + 1] = col[1]; q[i + 2] = col[2]; }
  x.putImageData(D, 0, 0); return (limpios9[n] = c);
}
// Algas largas del bosque: el dibujo del alga encadenado en tres plantas altas, una sola vez; después se mecen por rebanadas
let algas9 = null; const ALGA9 = [44, 420];
function hojasAlga9() {
  if (algas9) return algas9; const im = limpio9('alga', [22, 58, 40]); if (!im) return null; const [w, h] = ALGA9, [aw, ah] = HOJAS9.alga;
  return (algas9 = ['rgba(14,74,92,0.42)', 'rgba(12,86,80,0.28)', 'rgba(16,56,96,0.52)'].map((tinte, n) => {
    const [c, x] = lienzo9(w, h); for (let y = Math.floor((h - ah) / 52) * 52, i = n; y >= 0; y -= 52, i++) { const f = i % 2, e = (i >> 1) % 2; x.save(); x.translate(w / 2 + (e ? 1 : -1) * (f ? -3 : 1), y); if (e) x.scale(-1, 1); x.drawImage(im, f * aw, 0, aw, ah, -aw / 2, 0, aw, ah); x.restore(); }
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = tinte; x.fillRect(0, 0, w, h); return c;
  }));
}
let peces9 = null;   // peces de tres colores, para los dos lados
function hojasPez9() {
  if (peces9) return peces9; peces9 = [];
  for (const h of [null, 0.13, 0.85, 0.76]) {
    const base = recolorear(IMG.u_pez, h === null ? [] : [{ h, t: (a, s) => s > 0.25 }]), [izq, x] = lienzo9(base.width, base.height), [w, hh] = HOJAS9.pez;
    for (let f = 0; f < 2; f++) { x.save(); x.translate(f * w + w, 0); x.scale(-1, 1); x.drawImage(base, f * w, 0, w, hh, 0, 0, w, hh); x.restore(); }
    peces9.push([base, izq]);
  }
  return peces9;
}
function pez9(x, y, c, izq, f, k = 1) { const [w, h] = HOJAS9.pez; ctx.drawImage(hojasPez9()[c][izq ? 1 : 0], f * w, 0, w, h, Math.round(x - w * k / 2), Math.round(y - h * k / 2), Math.round(w * k), Math.round(h * k)); }
const dibus9 = {};
const redGrande9 = (x, y) => { const im = limpio9('red_grande', [104, 62, 28]); if (im) ctx.drawImage(im, Math.round(x), Math.round(y)); };
function red9(w, h) {   // red de soga gruesa, del tamaño que haga falta
  const k = 'r' + w; if (dibus9[k]) return dibus9[k]; const [c, x] = lienzo9(w, h), P = (a, b, g, col) => { x.fillStyle = col; x.fillRect(Math.round(a - g / 2), Math.round(b - g / 2), g, g); }, m = 5, A = w - m * 2, B = h - m * 2, pt = (u, v) => [m + u * A + Math.sin(v * Math.PI) * (u - 0.5) * -8, m + v * B + Math.sin(u * Math.PI) * (v - 0.5) * -8];
  const nu = Math.round(A / 11), nv = Math.round(B / 11);
  for (const [g, col] of [[3, '#5a3414'], [1, '#f2cf86']]) { for (let i = 0; i <= nu; i++) for (let v = 0; v <= 1; v += 0.4 / B) P(...pt(i / nu, v), g, col); for (let j = 0; j <= nv; j++) for (let u = 0; u <= 1; u += 0.4 / A) P(...pt(u, j / nv), g, col); }
  for (const [g, col] of [[5, '#5a3414'], [3, '#e0a850']]) { for (const e of [0, 1]) { for (let v = 0; v <= 1; v += 0.4 / B) P(...pt(e, v), g, col); for (let u = 0; u <= 1; u += 0.4 / A) P(...pt(u, e), g, col); } }
  for (const a of [0, 1]) for (const b of [0, 1]) { P(...pt(a, b), 9, '#2a2a3a'); P(...pt(a, b), 7, '#8a92a8'); }
  return (dibus9[k] = c);
}
function piedra9(w, h) {   // una roca redondeada con el dibujo de las rocas y pastito arriba (para la soga y la persecución)
  const k = 'p' + w + '_' + h; if (dibus9[k]) return dibus9[k]; const [c, x] = lienzo9(w, h), [t, xt] = lienzo9(w, h), top = [];
  for (let i = 0; i < w; i++) { const u = Math.abs(i + 0.5 - w / 2) / (w / 2); top[i] = Math.round(h * (1 - Math.pow(1 - Math.pow(u, 2.6), 0.5)) * 0.96 + ((i >> 2) * 7 % 3 ? 0 : 1) + (i % 9 < 4 ? 1 : 0)); }
  for (let j = 0; j < h; j += 16) for (let i = 0; i < w; i += 16) xt.drawImage(IMG.u_rocas, 0, 0, 16, 16, i, j, 16, 16);
  for (let i = 0; i < w; i++) { const y = Math.min(h - 1, top[i]); x.drawImage(t, i, y, 1, h - y, i, y, 1, h - y); x.fillStyle = `rgba(16,20,44,${0.12 + 0.4 * i / w})`; x.fillRect(i, y, 1, h - y); x.fillStyle = '#28401c'; x.fillRect(i, y, 1, 1); x.fillStyle = i % 3 ? '#5c9a3c' : '#86c050'; x.fillRect(i, y + 1, 1, 2 + (i * 5) % 3); }
  return (dibus9[k] = c);
}
const medusaRosa9 = () => dibus9.m || (dibus9.m = recolorear(IMG.u_medusa, [{ h: 0.88, s: 1.2, t: (h, s) => s > 0.08 }]));   // las que hacen cosquillas son rosas; la amiga, celeste
const cataAgua9 = () => {   // Cata nadando, con los colores de pañuelo y remera que eligió
  const k = 'u9' + claveRopa(); if (cacheRopa[k]) return cacheRopa[k];
  const R = [], pan = PANUELOS[E.ropa.pan][1], rem = REMERAS[E.ropa.rem][1];
  if (pan !== null) R.push({ h: pan, t: (h, s, v) => esRojo(h, s, v) && v > 0.3 }); if (rem !== null) R.push({ h: rem, t: (h, s, v) => h > 0.48 && h < 0.6 && s > 0.12 && v > 0.7 });
  const im = recolorear(IMG.u_cata, R), [w, h] = HOJAS9.cata, [c, x] = lienzo9(6 * (w + 2), h + 2), [m, xm] = lienzo9(im.width, im.height);   // y un borde clarito, para distinguirla sobre la soga y en lo oscuro
  xm.drawImage(im, 0, 0); xm.globalCompositeOperation = 'source-in'; xm.fillStyle = '#d8f4ff'; xm.fillRect(0, 0, m.width, m.height);
  for (let f = 0; f < 6; f++) { const X = f * (w + 2); if (f < 5) for (const [a, b] of [[0, 1], [2, 1], [1, 0], [1, 2]]) x.drawImage(m, f * w, 0, w, h, X + a, b, w, h); x.drawImage(im, f * w, 0, w, h, X + 1, 1, w, h); }
  return (cacheRopa[k] = c);
};
function boton9(b, x, y, r = 7) { ctx.fillStyle = '#28180f'; ctx.beginPath(); ctx.arc(x, y, r + 1.5, 0, 7); ctx.fill(); ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); drawTextCenter(b.letra, x + 0.5, y - 3, '#fff', 1, '#28180f'); }
function pop9(f = 700) { tone(f, now(), 0.07, 'sine', 0.08, null, f * 1.7); }

// ================= BUCEO =================
SCENES.buceo9 = {
  enter(arg) {
   
    const a = arg || E.f.buc9 || { zona: 1, modo: 'soga' };
    this.z = a.zona; this.modo = a.modo; const Z = this.Z = ZONAS9[a.zona];
    E.f.buc9 = { zona: a.zona, modo: a.modo }; guardarAv();
    this.tl = armarTiles9(a.zona); this.W = Z.w * 16; this.H = Z.h * 16;
    this.c = { x: Z.ini * 16, y: SUP9, vx: 0, vy: 0, ang: 0, izq: false, t: 0, imp: 0, inv: 0, sonar: 0 };
    this.cam = { x: 0, y: 0 }; this.foco = null; this.t = 0; this.aire = 100; this.flota = 0; this.pausa = null; this.g = null; this.cmd = null;
    this.ondas = []; this.burb = []; this.txts = []; this.cartel = null; this.brilla = 0; this.claro = 0; this.quieta = 0; this.tObj = 0; this.fin = false; this.verObj = 5; this.tiempo = 0;
    this.plantas = Z.plantas.map(([x, y]) => ({ x: x * 16, y: y * 16, r: 0 }));
    this.almejas = Z.almejas.filter(q => !(this.modo === 'caracola' && q[0] < 18 && q[1] === Z.base)).map(([x, y]) => ({ x: x * 16, y: y * 16, ab: 0, r: 0 }));
    this.erizos = Z.erizos.map(([x, y]) => ({ x: x * 16, y: y * 16 - 6 }));
    this.bichos = Z.bichos.map(([k, x, y, amp], i) => ({ k, x0: x * 16, y0: y * 16, x: x * 16, y: y * 16, amp: amp * 16, f: i * 1.7 }));
    this.campos = {}; this.guC = null; this.enSoga = false; this.plaf = 0; this.tironTula = 0; this.comiendo = false; this.rastro = []; this.peces = []; this.gordos = 1; this.grupos = []; this.soga = null; this.cadena = null; this.bomba = null; this.espuma = null; this.libre = false; this.globo = null; this.med = null; this.trile = null;
    const g9 = E.f.prog9 && E.f.prog9.z === this.z ? E.f.prog9 : (E.f.prog9 = { z: this.z, gr: [], pint: false });
    if (this.modo === 'soga') {
      const S = Z.soga, y0 = S.y0 ? S.y0 * 16 : SUP9 + 32, y1 = S.y1 * 16, n = Math.floor((y1 - y0) / 8);
      this.soga = { x: S.x * 16 + 8, y0, y1, n, c: new Uint8Array(n), com: new Uint8Array(n) }; if (g9.pint) this.soga.c.fill(1);
      this.grupos = Z.grupos.map(([x, y], i) => ({ x: x * 16, y: y * 16, ok: !!g9.gr[i] }));
      this.grupos.forEach((q, i) => { for (let k = 0; k < 8; k++) this.peces.push({ g: i, x: q.ok ? this.c.x - k * 6 : q.x + azar9(-20, 20), y: q.ok ? SUP9 + 20 : q.y + azar9(-10, 10), vx: 0, vy: 0, c: (i + k) % 4, f: Math.random() * 6, izq: k % 2 }); });
    }
    if (this.modo === 'paseo') for (let k = 0; k < 14; k++) this.peces.push({ g: -1, x: this.c.x - k * 6, y: SUP9 + 20, vx: 0, vy: 0, c: k % 4, f: Math.random() * 6, izq: k % 2 });
    if (Z.cadena) this.cadena = { x: Z.cadena.x * 16 + 8, y0: SUP9 + 32, y1: Z.cadena.y1 * 16 };
    if (this.modo === 'globo') { const [x, y] = Z.globo; this.globo = { x: x * 16, y: y * 16, vx: 0, vy: 0, inf: 0, veces: 0, izq: false, ruta: 0, gr: 0 }; }
    if (this.modo === 'medusa') { const [x, y] = Z.rutaMedusa[0]; this.med = { x: x * 16, y: y * 16, i: 1, m: 0, cerca: false, visto: false }; }
    if (this.modo === 'caracola') this.trile = { a: [110, 160, 210], con: 1, fase: 'espera', t: 0, ronda: 0, falla: 0, y: Z.base * 16, sw: null, ab: [0, 0, 0] };
    this.cam.x = lim9(this.c.x - 160, 0, this.W - W); this.cam.y = 0;
    playSong(Z.musica); noise(now(), 0.4, 0.12, 500);
    this.correr(this.intro());
  },
  salir(ok) { E.f.buc9 = null; if (ok) E.f.prog9 = null; E.esc = 'ucaparazon'; E.x = 236; E.dir = -1; guardarAv(); go('aventura'); this.fin = true; },
  correr(g) { this.g = g; this.cmd = null; this.paso(); },
  paso(v) { for (;;) { const r = this.g.next(v); v = undefined; if (r.done) { this.g = null; this.cmd = null; this.foco = null; return; } if (r.value && r.value.update) { this.cmd = r.value; if (this.cmd.init) this.cmd.init(); return; } } },
  *intro() {
    const S = this, vez = 'vioz9' + this.z + this.modo;
    this.cartel = { txt: this.Z.n, t: 2.5 };
    if (F(vez)) return; setF(vez);
    if (this.modo === 'soga' && this.z === 1) {
      yield D('cata', 'riendo', '¡Qué linda está el agua! Ahí se ve la primera soga.');
      yield D('narrador', '', 'Nadá con la palanca y seguí la flecha. Arriba está tu aire: se llena en la superficie y con las burbujas.');
    }
    if (this.modo === 'soga' && this.z === 2) { yield D('cata', 'contento', 'Acá los peces duermen la siesta en grupitos. ¡Los despierto con la caracola!'); }
    if (this.modo === 'soga' && this.z === 3) { yield D('cata', 'sorprendido', 'Uy, qué oscuro está abajo... Menos mal que tengo la lucecita de Iony.'); yield D('narrador', '', 'La caracola (Y) ilumina la fosa un ratito y abre las almejas que tienen aire.'); }
    if (this.modo === 'cadena') yield D('cata', 'contento', 'Es lo último que ata a Tula. ¡A ver qué hay abajo!');
    if (this.modo === 'bomba') yield D('cata', 'contento', 'Llevo la bomba de burbujas. ¡A la cadena, donde está el ancla!');
    if (this.modo === 'caracola') yield D('cata', 'contento', 'Mia dice que unas almejas traviesas esconden una caracola vacía. ¡A buscarlas al fondo!');
    if (this.modo === 'globo') yield D('cata', 'contento', 'El pez globo gruñón vive abajo de todo. Si se infla, ¡flota como un globo!');
    if (this.modo === 'medusa') yield D('cata', 'contento', 'En la fosa hay una medusa que brilla. Dicen que le encanta bailar.');
    S.verObj = 6;
  },
  solido(x, y) { const i = Math.floor(x / 16), j = Math.floor(y / 16); if (i < 0 || i >= this.Z.w || j >= this.Z.h) return true; return j >= 0 && this.tl.g[j * this.Z.w + i] > 0; },
  choca(x, y, rx, ry) { return this.solido(x - rx, y - ry) || this.solido(x + rx, y - ry) || this.solido(x - rx, y + ry) || this.solido(x + rx, y + ry); },
  mover(o, dt, rx, ry, reb = 0) { const nx = o.x + o.vx * dt; if (this.choca(nx, o.y, rx, ry)) o.vx *= -reb; else o.x = nx; const ny = o.y + o.vy * dt; if (this.choca(o.x, ny, rx, ry)) o.vy *= -reb; else o.y = ny; },
  corriente(o, dt, k = 1) { for (const [x, y, w, h, dx, dy] of this.Z.corr) if (o.x > x * 16 && o.x < (x + w) * 16 && o.y > y * 16 && o.y < (y + h) * 16) { o.vx += dx * 130 * k * dt; o.vy += dy * 130 * k * dt; } },
  burbuja(x, y, n = 1, d = 4) { for (let i = 0; i < n && this.burb.length < 70; i++) this.burb.push({ x: x + azar9(-d, d), y: y + azar9(-d, d), r: Math.random() < 0.3 ? 2 : 1, t: azar9(0.8, 2) }); },
  decirAca(s, x, y, t = 1.2) { this.txts.push({ s, x, y, t }); if (this.txts.length > 8) this.txts.shift(); },
  avanzo() { this.tObj = 0; },
  aireMax() { return 1 + Math.min(0.8, (E.f.desmayo9 || 0) * 0.2); },   // si se quedó sin aire varias veces, le dura más
  // ---- objetivo: qué hacer ahora y hacia dónde ----
  objetivo() {
    const c = this.c, cerca = L => L.reduce((m, q) => (!m || Math.hypot(q.x - c.x, q.y - c.y) < Math.hypot(m.x - c.x, m.y - c.y) ? q : m), null);
    if (this.modo === 'soga') {
      const s = this.soga, d = this.grupos.filter(q => !q.ok);
      if (d.length) { const q = cerca(d); return { x: q.x, y: q.y, txt: `Despertá a los peces con la caracola (${this.grupos.length - d.length}/${this.grupos.length})`, b: 3 }; }
      if (!this.pintada()) { let m = null, md = 1e9; for (let i = 0; i < s.n; i++) if (!s.c[i]) { const y = s.y0 + i * 8 + 4, q = Math.hypot(c.x - s.x, y - c.y); if (q < md) { md = q; m = y; } } return { x: s.x, y: m, txt: 'Untá la soga: mantené A y nadá por la soga', b: 0 }; }
      return { x: s.x, y: lim9(c.y, s.y0 + 20, s.y1 - 20), txt: '¡Llamá a los peces con la caracola!', b: 3 };
    }
    if (this.modo === 'cadena') return { x: this.cadena.x, y: this.cadena.y1 - 40, txt: 'Bajá hasta el ancla' };
    if (this.modo === 'bomba') {
      if (!this.bomba) return { x: this.cadena.x, y: this.cadena.y1 - 30, txt: 'Llevá la bomba a la cadena y apretá A', b: 0 };
      if (!this.bomba.on) return { x: this.bomba.x, y: this.bomba.y, txt: 'Prendé la mecha con la caracola', b: 3 };
      return { x: c.x < this.bomba.x ? 90 : this.W - 90, y: c.y, txt: '¡Alejate nadando!' };
    }
    if (this.modo === 'caracola') { const t = this.trile; return { x: t.a[1], y: t.y - 22, txt: t.fase === 'espera' ? 'Buscá a las almejas traviesas en el fondo' : t.fase === 'elegir' ? '¿Dónde está? Acercate y apretá A' : '¡Seguí la caracola con la mirada!', b: t.fase === 'elegir' ? 0 : null, sinF: t.fase !== 'espera' }; }
    if (this.modo === 'globo') { const p = this.globo; return p.inf > 0 ? { x: p.x, y: p.y, txt: '¡Empujalo hasta la superficie!' } : { x: p.x, y: p.y, txt: Math.hypot(p.x - c.x, p.y - c.y) < 100 ? 'Asustalo con la caracola: ¡BUU!' : 'Buscá al pez globo gruñón', b: Math.hypot(p.x - c.x, p.y - c.y) < 100 ? 3 : null }; }
    if (this.modo === 'medusa') return { x: this.med.x, y: this.med.y, txt: this.med.visto ? 'Nadá pegadita a la medusa' : 'Buscá a la medusa que brilla' };
    return null;
  },
  // camino por el agua (no en línea recta contra las rocas): distancias desde el destino, casillero por casillero
  campo(tag, clave, fuentes) {
    const K = this.campos || (this.campos = {}); if (K[tag] && K[tag].clave === clave) return K[tag].d; const w = this.Z.w, h = this.Z.h, d = new Int16Array(w * h).fill(-1), Q = [];
    for (let [i, j] of fuentes) { i = lim9(i, 0, w - 1); j = lim9(j, 4, h - 1); if (this.tl.g[j * w + i]) { let m = null, md = 99; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const x = i + a, y = j + b; if (x >= 0 && x < w && y >= 4 && y < h && !this.tl.g[y * w + x] && Math.abs(a) + Math.abs(b) < md) { md = Math.abs(a) + Math.abs(b); m = [x, y]; } } if (!m) continue; [i, j] = m; } if (d[j * w + i] < 0) { d[j * w + i] = 0; Q.push(j * w + i); } }
    for (let q = 0; q < Q.length; q++) { const n = Q[q], x = n % w; for (const k of [x ? n - 1 : -1, x < w - 1 ? n + 1 : -1, n >= w * 5 ? n - w : -1, n + w < w * h ? n + w : -1]) if (k >= 0 && d[k] < 0 && !this.tl.g[k]) { d[k] = d[n] + 1; Q.push(k); } }
    K[tag] = { clave, d }; return d;
  },
  libre2(x1, y1, corta = 0) { const c = this.c, L = Math.hypot(x1 - c.x, y1 - c.y), n = Math.ceil(L / 6); for (let i = 1; i <= n; i++) { const k = i / n; if (L * (1 - k) < corta) break; if (this.choca(c.x + (x1 - c.x) * k, c.y + (y1 - c.y) * k, 6, 5)) return false; } return true; },
  bajar(d) {   // hasta dónde se ve derecho siguiendo el camino
    const w = this.Z.w, c = this.c; let i = Math.floor(c.x / 16), j = Math.max(4, Math.floor(c.y / 16)), n = j * w + i, p = null; if (d[n] < 0) return null;
    for (let k = 0; k < 16 && d[n] > 0; k++) { let m = n; for (const q of [n - 1, n + 1, n - w, n + w]) if (d[q] >= 0 && d[q] < d[m]) m = q; if (m === n) break; n = m; const x = (n % w) * 16 + 8, y = Math.max(SUP9 + 2, Math.floor(n / w) * 16 + 8); if (this.libre2(x, y)) p = { x, y }; else if (p && k > 2) break; }
    return p;
  },
  guia(ob) {
    const u = this.guC; if (u && u.t > this.t - 0.12 && u.t <= this.t) return u.directo ? { x: ob.x, y: ob.y, directo: true } : u;
    const directo = this.libre2(ob.x, ob.y, 22), i = Math.floor(ob.x / 16), j = Math.floor(ob.y / 16), p = directo ? null : this.bajar(this.campo('ob', i + ',' + j, [[i, j]])), q = p || { x: ob.x, y: ob.y };
    this.guC = { x: q.x, y: q.y, t: this.t, directo }; return this.guC;
  },
  guiaAire() {   // la burbuja más cercana, o la superficie
    const F9 = []; let k = ''; this.plantas.forEach((p, i) => { if (!p.r) { k += i + ','; F9.push([Math.floor(p.x / 16), Math.floor((p.y - 18) / 16)]); } }); for (let i = 0; i < this.Z.w; i++) if (!this.tl.g[4 * this.Z.w + i]) F9.push([i, 4]);
    return this.bajar(this.campo('aire', k, F9)) || { x: this.c.x, y: this.c.y - 40 };
  },
  // botón que sirve AHORA MISMO acá: se dibuja arriba de Cata (para jugar sin leer)
  botonYa(ob) {
    const c = this.c; if (!ob || ob.b == null || this.flota || (ob.b === 3 && c.sonar > 0)) return null; const D = Math.hypot(ob.x - c.x, ob.y - c.y);
    if (this.modo === 'soga') return ob.b === 0 ? (this.enSoga ? 0 : null) : this.pintada() ? (Math.abs(c.x - this.soga.x) < 105 ? 3 : null) : D < 118 ? 3 : null;
    if (this.modo === 'bomba') return ob.b === 0 ? (Math.abs(c.x - this.cadena.x) < 26 && c.y > this.cadena.y1 - 100 ? 0 : null) : D < 85 ? 3 : null;
    if (this.trile) return this.trile.a.some(x => Math.hypot(x - c.x, this.trile.y - 12 - c.y) < 28) ? 0 : null;
    return ob.b;
  },
  pintada() { const s = this.soga; let n = 0; for (const v of s.c) n += v; return n >= s.n * 0.93; },
  // ---- cada cuadro ----
  update(dt) {
    if (this.fin) return;
    if (this.pausa) { this.updatePausa(); return; }
    this.t += dt; this.brilla = Math.max(0, this.brilla - dt); this.claro = Math.max(0, this.claro - dt); this.verObj = Math.max(0, this.verObj - dt);
    if (this.cartel && (this.cartel.t -= dt) <= 0) this.cartel = null;
    for (const b of this.burb) { b.t -= dt; b.y -= (18 + b.r * 8) * dt; b.x += Math.sin(this.t * 6 + b.y * 0.1) * 6 * dt; } this.burb = this.burb.filter(b => b.t > 0 && b.y > SUP9);
    for (const q of this.txts) { q.t -= dt; q.y -= 10 * dt; } this.txts = this.txts.filter(q => q.t > 0);
    this.moverMundo(dt);
    if (this.g) { this.c.vx *= 1 - 3 * dt; this.c.vy *= 1 - 3 * dt; if (!this.flota) { this.mover(this.c, dt, 7, 6); this.c.y = Math.max(SUP9, this.c.y); } this.c.t += dt; if (!this.cmd || this.cmd.update(dt)) { const v = this.cmd && this.cmd.valor; this.paso(v); } this.camara(dt); return; }
    if (inp.p.start) { this.pausa = { i: 0 }; SFX.move(); return; }
    if (inp.p.bRojo) { this.verObj = 5; this.brilla = Math.max(this.brilla, 3); SFX.blip(); }
    this.tiempo += dt; this.tObj += dt;
    if (this.tObj > 40) { this.tObj = 0; this.verObj = 8; this.brilla = 6; const o = this.objetivo(); if (o) this.cartel = { txt: '¡Cra! ' + o.txt + '. ¡Seguí la flechita!', t: 5, coco: true }; }
    this.nadar(dt); if (!this.fin && !this.g) this.jugar(dt);
    this.camara(dt);
  },
  updatePausa() {
    const n = 3; if (inp.p.up) { this.pausa.i = (this.pausa.i + n - 1) % n; SFX.move(); } if (inp.p.down) { this.pausa.i = (this.pausa.i + 1) % n; SFX.move(); }
    if (inp.p.start || inp.p.bRojo) { this.pausa = null; SFX.back(); return; }
    if (inp.p.a) { const i = this.pausa.i; this.pausa = null; SFX.ok(); if (i === 1) this.salir(false); if (i === 2) { guardarAv(); this.fin = true; go('avMapa'); } }
  },
  camara(dt) {
    const f = this.foco || { x: this.c.x + this.c.vx * 0.35, y: this.c.y + this.c.vy * 0.3 }, k = Math.min(1, dt * (this.foco ? 2.5 : 4));
    this.cam.x += (lim9(f.x - 160, 0, this.W - W) - this.cam.x) * k; this.cam.y += (lim9(f.y - 90, 0, this.H - H) - this.cam.y) * k;
  },
  nadar(dt) {
    const c = this.c; c.t += dt; c.inv = Math.max(0, c.inv - dt); c.imp = Math.max(0, c.imp - dt); c.sonar = Math.max(0, c.sonar - dt);
    if (this.flota) {   // se quedó sin aire: sube solita en una burbuja, sin perder nada
      this.flota += dt; c.vx = c.vy = 0; c.ang = 0; c.y -= 130 * dt; if (Math.random() < 0.3) this.burbuja(c.x, c.y + 10);
      if (c.y <= SUP9) { c.y = SUP9; this.flota = 0; this.aire = 100; pop9(500); this.cartel = { txt: E.f.desmayo9 > 1 ? '¡A respirar! Ahora el aire te dura más.' : '¡A respirar! Seguís donde estabas.', t: 3 }; }
      return;
    }
    let ix = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), iy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0);
    if (ix && iy) { ix *= 0.75; iy *= 0.75; }
    const s = this.soga, enSoga = s && !this.pintada() && Math.abs(c.x - s.x) < 22 && c.y > s.y0 - 14 && c.y < s.y1 + 8 && this.grupos.every(q => q.ok);
    this.enSoga = !!enSoga; this.untando = enSoga && inp.a;
    if (c.y < SUP9 - 1) { c.vy += 430 * dt; c.vx += ix * 60 * dt; }   // saltito de delfín
    else {
      c.vx += ix * 250 * dt; c.vy += iy * 250 * dt; const r = this.untando ? 4 : 2.7; c.vx -= c.vx * r * dt; c.vy -= c.vy * r * dt;
      if (inp.p.a && !enSoga && c.imp <= 0) { const a = ix || iy ? Math.atan2(iy, ix) : (c.izq ? Math.PI - c.ang : c.ang); c.vx += Math.cos(a) * 135; c.vy += Math.sin(a) * 135; c.imp = 0.42; this.burbuja(c.x, c.y, 6); noise(now(), 0.16, 0.06, 700); pop9(320); }
      this.corriente(c, dt);
      if (this.untando) c.vx += (s.x - c.x) * 6 * dt;
    }
    const antes = c.y; this.mover(c, dt, 7, 6); if (antes >= SUP9 - 1 && c.y < SUP9 - 1 && c.vy < -75) c.vy = Math.max(-185, c.vy * 1.8);
    if ((antes < SUP9 - 1) !== (c.y < SUP9 - 1) && Math.abs(c.vy) > 40) { noise(now(), 0.2, 0.09, 900); for (let i = 0; i < 6; i++) this.burbuja(c.x, SUP9 + 6, 1, 10); }
    if (c.y < SUP9 && c.y > SUP9 - 4 && c.vy > -60 && c.vy < 60 && !inp.down) { c.y += (SUP9 - c.y) * 0.3; c.vy *= 0.8; }
    c.y = Math.max(16, c.y);
    if (ix) c.izq = ix < 0;
    const quiere = Math.hypot(c.vx, c.vy) > 14 ? lim9(Math.atan2(c.vy, Math.abs(c.vx) + 8), -1.3, 1.3) : 0; c.ang += (quiere - c.ang) * Math.min(1, dt * 8);
    // rastro para el cardumen que la sigue
    const u = this.rastro[this.rastro.length - 1]; if (!u || Math.hypot(u.x - c.x, u.y - c.y) > 5) { this.rastro.push({ x: c.x, y: c.y }); if (this.rastro.length > 130) this.rastro.shift(); }
    // aire
    if (c.y < SUP9 + 9) this.aire = Math.min(100, this.aire + 90 * dt);
    else {
      const tranqui = this.modo === 'caracola' && this.trile.fase !== 'espera' ? 0.4 : this.med && this.med.cerca ? 0 : 1;
      const a0 = this.aire; this.aire -= 2.9 * tranqui / this.aireMax() * dt;
      if (a0 > 35 && this.aire <= 35) { tone(520, now(), 0.12, 'sine', 0.1); tone(420, now() + 0.15, 0.16, 'sine', 0.1); this.cartel = { txt: '¡Poco aire! Seguí la flecha celeste.', t: 3 }; }
      if (Math.random() < dt * 1.2) this.burbuja(c.x + (c.izq ? -10 : 10), c.y - 4);
      if (this.aire <= 0) { this.aire = 0; this.flota = 0.01; E.f.desmayo9 = (E.f.desmayo9 || 0) + 1; guardarAv(); pop9(300); this.cartel = { txt: '¡Una burbuja te lleva a la superficie!', t: 2.5 }; return; }
    }
    if (inp.p.y && c.sonar <= 0) this.sonar();
  },
  sonar() {
    const c = this.c; c.sonar = 0.9; c.toca = this.t + 0.5; this.ondas.push({ x: c.x, y: c.y, r: 6, dio: new Set() }); this.brilla = 5; this.claro = 6;
    tone(NOTE('G5'), now(), 0.5, 'sine', 0.12); tone(NOTE('D6'), now() + 0.12, 0.6, 'sine', 0.09); tone(NOTE('G5'), now() + 0.45, 0.5, 'sine', 0.04);
  },
  golpe(x, y, txt) {
    const c = this.c; if (c.inv > 0 || this.flota) return; c.inv = 1.4; const a = Math.atan2(c.y - y, c.x - x); c.vx = Math.cos(a) * 130; c.vy = Math.sin(a) * 130;
    this.aire = Math.max(12, this.aire - 10); SFX.bump(); this.burbuja(c.x, c.y, 8, 6); this.decirAca(txt, c.x, c.y - 16);
  },
  respirar(x, y, cuanto) { this.aire = Math.min(100, this.aire + cuanto); this.burbuja(x, y, 8, 6); [0, 5, 9].forEach((st, i) => tone(500 * Math.pow(2, st / 12), now() + i * 0.06, 0.12, 'sine', 0.09)); this.decirAca('¡Aire!', x, y - 14, 0.9); },
  moverMundo(dt) {
    const c = this.c;
    for (const o of this.ondas) {
      o.r += 170 * dt;
      const pega = (q, id) => { if (o.dio.has(id) || Math.hypot(q.x - o.x, q.y - o.y) > o.r) return false; o.dio.add(id); return true; };
      this.almejas.forEach((a, i) => { if (pega(a, 'a' + i)) { a.ab = 7; pop9(420); } });
      if (this.soga) this.grupos.forEach((q, i) => { if (!q.ok && o.r < 130 && pega(q, 'g' + i)) { q.ok = true; E.f.prog9.gr[i] = true; guardarAv(); this.avanzo(); SFX.ok(); this.decirAca('¡Buen día!', q.x, q.y - 14, 1.8); const f = this.grupos.filter(w => !w.ok).length; this.cartel = { txt: f ? `¡Se despertaron y te siguen! ${f > 1 ? `Faltan ${f} grupitos` : 'Falta un grupito'}.` : '¡Tenés un cardumen! Ahora, a untar la soga.', t: 3.5 }; this.verObj = 5; } });
      if (this.globo && this.globo.inf <= 0 && o.r < 130 && pega(this.globo, 'gl')) this.inflar();
    }
    this.ondas = this.ondas.filter(o => o.r < 230);
    for (const p of this.plantas) { p.r = Math.max(0, p.r - dt); if (!p.r && Math.random() < dt * 1.6) this.burbuja(p.x, p.y - 22, 1, 3); }
    for (const a of this.almejas) { a.ab = Math.max(0, a.ab - dt); a.r = Math.max(0, a.r - dt); }
    for (const b of this.bichos) { const s = Math.sin(this.t * (b.k === 'pez' ? 0.6 : 0.8) + b.f); if (b.k === 'pez') { b.izq = Math.cos(this.t * 0.6 + b.f) < 0; b.x = b.x0 + s * b.amp; b.y = b.y0 + Math.sin(this.t * 2 + b.f) * 3; } else b.y = b.y0 + s * b.amp; }
    // el cardumen
    if (!this.comiendo) this.peces.forEach((p, i) => {
      const q = this.grupos[p.g]; let tx, ty;
      if (q && !q.ok) { p.x += Math.sin(this.t * 1.5 + p.f) * 2 * dt; return; }
      const r = this.rastro[Math.max(0, this.rastro.length - 5 - i * 3)] || c; tx = r.x + Math.sin(this.t * 1.7 + p.f) * 9; ty = Math.max(SUP9 + 8, r.y + Math.cos(this.t * 2.1 + p.f * 2) * 8);
      const vx = (tx - p.x) * 3, vy = (ty - p.y) * 3; p.vx += (lim9(vx, -150, 150) - p.vx) * Math.min(1, dt * 6); p.vy += (lim9(vy, -150, 150) - p.vy) * Math.min(1, dt * 6);
      p.x += p.vx * dt; p.y += p.vy * dt; if (Math.abs(p.vx) > 8) p.izq = p.vx < 0;
    });
    if (this.espuma) { this.espuma.t += dt; for (const p of this.espuma.p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.6 * dt; p.vy = p.vy * (1 - 1.6 * dt) - 26 * dt; } }
  },
  jugar(dt) {
    const c = this.c; if (this.flota) { if (this.globo) this.moverGlobo(dt); return; }
    const d = (q, dy = 0) => Math.hypot(q.x - c.x, q.y + dy - c.y);
    for (const p of this.plantas) if (!p.r && this.aire < 88 && d(p, -18) < 19) { p.r = 4; this.respirar(p.x, p.y - 20, 70); }
    for (const a of this.almejas) if (a.ab > 0 && !a.r && this.aire < 92 && d(a, -10) < 20) { a.r = 6; this.respirar(a.x, a.y - 14, 100); }
    for (const e of this.erizos) if (d(e) < 14) this.golpe(e.x, e.y, '¡Pincha!');
    for (const b of this.bichos) if (d(b) < 15) this.golpe(b.x, b.y, b.k === 'pez' ? '¡Perdón!' : '¡Cosquillas!');
    if (this.modo === 'soga') this.jugarSoga(dt);
    if (this.modo === 'cadena' && Math.abs(c.x - this.cadena.x) < 24 && c.y > this.cadena.y1 - 130) this.correr(this.verCadena());
    if (this.modo === 'bomba') this.jugarBomba(dt);
    if (this.trile) this.jugarTrile(dt);
    if (this.globo) this.moverGlobo(dt);
    if (this.med) this.jugarMedusa(dt);
  },
  // ---- las sogas ----
  jugarSoga(dt) {
    const s = this.soga, c = this.c;
    if (this.untando) {
      let puso = false; for (let i = 0; i < s.n; i++) if (!s.c[i] && Math.abs(s.y0 + i * 8 + 4 - c.y) < 12) { s.c[i] = 1; puso = true; }
      if (puso) { this.avanzo(); tone(300 + Math.random() * 120, now(), 0.06, 'sine', 0.06); if (this.t - (this.plaf || 0) > 0.9) { this.plaf = this.t; this.decirAca('¡Plaf!', c.x + azar9(-30, 30), c.y - 14, 0.7); }
        if (this.pintada()) { s.c.fill(1); E.f.prog9.pint = true; guardarAv(); SFX.victoria(); this.verObj = 8; this.cartel = { txt: '¡Soga lista! Ahora llamá a los peces: caracola (Y).', t: 4 }; } }
    } else if (inp.p.y && this.pintada() && Math.abs(c.x - s.x) < 110 && c.y > s.y0 - 40) this.correr(this.banquete());
  },
  *banquete() {
    const s = this.soga, c = this.c, S = this, faltan = 24 - this.peces.length;
    for (let i = 0; i < faltan; i++) { const izq = i % 2; this.peces.push({ g: -1, x: s.x + (izq ? 1 : -1) * (200 + i * 6), y: lim9(c.y + azar9(-60, 60), SUP9 + 20, s.y1), vx: 0, vy: 0, c: i % 4, f: Math.random() * 6, izq }); }
    this.foco = { x: s.x, y: lim9(c.y, s.y0 + 70, s.y1 - 60) }; this.comiendo = true; const lado = c.x < s.x ? -1 : 1;
    yield D('cata', 'riendo', this.z === 1 ? '¡Pececiiitos! ¡La comida está servida!' : this.z === 2 ? '¡A comer, dormilones!' : '¡La última soga, y con mucho queso!');
    let ult = 0; const dur = 5.2;
    yield { t: 0, update(dt) {
      this.t += dt; const k = this.t < 0.9 ? 0 : lim9((this.t - 0.9) / dur, 0, 1), frente = s.y1 - (s.y1 - s.y0) * k;
      S.foco.y = lim9(frente, s.y0 + 40, s.y1 - 50); c.x += (s.x + lado * 62 - c.x) * dt * 2; if (!S.choca(c.x, frente, 7, 6)) c.y += (lim9(frente, SUP9 + 20, s.y1 - 14) - c.y) * dt * 2; c.izq = lado > 0;
      S.peces.forEach((p, i) => { const tx = s.x + Math.sin(S.t * 7 + p.f * 3) * 14 * (1 + (i % 3) * 0.3), ty = lim9(frente + Math.cos(S.t * 5 + p.f * 5) * 26 - 8, s.y0 + 8, s.y1 - 5); p.x += (tx - p.x) * Math.min(1, dt * 5); p.y += (ty - p.y) * Math.min(1, dt * 5); p.izq = p.x > s.x; });
      for (let i = s.n - 1; i >= 0; i--) if (!s.com[i] && s.y0 + i * 8 > frente && k > 0) { s.com[i] = 1; if (S.t - ult > 0.09) { ult = S.t; noise(now(), 0.05, 0.09, 1800); tone(180 + Math.random() * 90, now(), 0.05, 'square', 0.04); S.burbuja(s.x, s.y0 + i * 8, 2, 8); if (i % 4 === 1) S.decirAca(['¡Ñam!', '¡Qué rico!', '¡Crunch!', '¡Más!', '¡Mío!', '¡Slurp!'][Math.floor(Math.random() * 6)], s.x + (i % 8 > 3 ? 1 : -1) * azar9(40, 60), s.y0 + i * 8, 0.9); } }
      S.gordos = 1 + k * 0.8; return this.t > dur + 1.3;
    } };
    tone(160, now(), 0.5, 'sawtooth', 0.09, null, 70); this.decirAca('¡BUUURP!', s.x, this.foco.y - 6, 2.2); this.burbuja(s.x, this.foco.y, 14, 14); yield ESPERA(1.3);
    this.tironTula = 1; noise(now(), 0.5, 0.1, 150);
    if (this.z === 1) { yield D('cata', 'riendo', '¡Se la comieron entera! ¡Como en Pinocho!'); yield D('cata', 'contento', 'Los peces se comieron la parte de burro y dejaron la madera. ¡Y a Tula no le tocaron ni una uñita!'); }
    if (this.z === 2) yield D('cata', 'riendo', '¡Miren esas panzas! Van a dormir otra siesta. ¡Falta una sola soga!');
    if (this.z === 3) yield D('cata', 'riendo', '¡Ya no quedan sogas! Solo falta la cadena del ancla.');
    setF('soga9' + this.z); yield CARTEL(['', '¡Una soga menos! Faltan dos y la cadena.', '¡Dos sogas menos! Falta una y la cadena.', '¡Las tres sogas! Ahora, la cadena.'][this.z], 2.2);
    this.comiendo = false; this.salir(true); yield ESPERA(2);
  },
  // ---- la cadena y la bomba ----
  *verCadena() {
    const k = this.cadena, S = this; this.foco = { x: k.x, y: k.y1 - 10 };
    yield D('cata', 'sorprendido', '¡Una cadena de metal! ¡Y qué ancla más gigante!');
    yield D('cata', 'contento', 'Pruebo con la pasta, por las dudas...');
    for (let i = 0; i < 6; i++) this.peces.push({ g: -1, x: k.x - 190 - i * 9, y: k.y1 - 50 + i * 5, vx: 0, vy: 0, c: i % 4, f: i, izq: 0 });
    this.comiendo = true;
    yield { t: 0, update(dt) { this.t += dt; S.peces.forEach((p, i) => { p.x += (k.x - 16 - (i % 3) * 8 - p.x) * dt * 2.4; p.y += Math.sin(S.t * 9 + i) * 12 * dt; }); return this.t > 1.9; } };
    for (let i = 0; i < 3; i++) { tone(1500 - i * 120, now(), 0.06, 'square', 0.06); yield ESPERA(0.13); }
    this.decirAca('¡CLONC!', k.x - 20, k.y1 - 56, 1.4); yield ESPERA(0.7); this.decirAca('¡Puaj!', k.x - 36, k.y1 - 40, 1.6);
    yield { t: 0, update(dt) { this.t += dt; S.peces.forEach(p => { p.izq = 1; p.x -= 150 * dt; }); return this.t > 1; } };
    yield D('cata', 'triste', 'Esto no se lo comen los peces. Es puro metal.');
    yield D('cata', 'contento', '¡Pero yo conozco a alguien que inventa de todo! ¡Iony!');
    setF('cadena9'); this.comiendo = false; this.salir(true); yield ESPERA(2);
  },
  jugarBomba(dt) {
    const c = this.c, k = this.cadena;
    if (!this.bomba) { if (inp.p.a && Math.abs(c.x - k.x) < 26 && c.y > k.y1 - 100) { this.bomba = { x: k.x, y: lim9(c.y, k.y1 - 90, k.y1 - 10), on: false, t: 0 }; SFX.ok(); this.avanzo(); this.verObj = 8; this.cartel = { txt: '¡Colocada! Prendé la medusa con la caracola (Y).', t: 4 }; } return; }
    const b = this.bomba;
    if (!b.on) { if (inp.p.y && Math.hypot(c.x - b.x, c.y - b.y) < 90) { b.on = true; b.t = 9; this.verObj = 9; this.cartel = { txt: '¡Se prendió! ¡Alejate!', t: 3 }; } return; }
    const a = Math.ceil(b.t); b.t -= dt; if (Math.ceil(b.t) !== a) tone(500 + (9 - a) * 70, now(), 0.09, 'square', 0.07);
    if (b.t <= 0) this.correr(this.pum());
  },
  *pum() {
    const b = this.bomba, c = this.c, S = this, d = Math.hypot(c.x - b.x, c.y - b.y); this.foco = { x: b.x, y: b.y };
    yield ESPERA(0.5); SFX.boom(); noise(now(), 0.9, 0.2, 90); for (let i = 0; i < 10; i++) tone(400 + Math.random() * 900, now() + i * 0.07, 0.1, 'sine', 0.06);
    this.espuma = { t: 0, x: b.x, y: b.y, p: Array.from({ length: 150 }, () => { const a = Math.random() * 6.28, v = azar9(30, 260); return { x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 3 + Math.floor(Math.random() * 11) }; }) };
    this.libre = true; this.decirAca('¡PUM!', b.x, b.y - 34, 1.5); let v = d < 110 ? 9 : 0;
    if (v) this.decirAca('¡Yujuuu!', c.x, c.y - 14, 1.6);
    yield { t: 0, update(dt) { this.t += dt; if (v) { c.ang = this.t * 9; const nx = c.x + (c.x < b.x ? -1 : 1) * 70 * dt; if (!S.choca(nx, c.y, 7, 6)) c.x = nx; if (this.t > 1.1) { v = 0; c.ang = 0; } } return this.t > 3; } };
    yield D('cata', 'riendo', v || d < 110 ? '¡Quedé llena de espuma! ¡Y la cadena se cortó!' : '¡PUM de espuma! ¡La cadena se cortó!');
    this.tironTula = 1; yield D('tula', 'riendo', '¡Puedo mover las aletas! ¡Soy libre!');
    yield D('tula', 'contento', 'Y mirá lo que había abajo del ancla: ¡algo que brilla! Subí, que te lo cuento.');
    sacar('bombaburbuja'); setF('libre9'); this.salir(true); yield ESPERA(2);
  },
  // ---- desafío 1: las almejas traviesas (¿dónde está la caracola?) ----
  jugarTrile(dt) {
    const q = this.trile, c = this.c; q.t += dt;
    if (q.fase === 'espera') { if (Math.abs(c.x - 160) < 100 && c.y > q.y - 90) { this.avanzo(); this.correr(this.trileIntro()); } return; }
    if (q.fase === 'muestra') { q.ab[q.con] = q.t < 1.8 ? 1 : 0; if (q.t > 2.2) { q.fase = 'mezcla'; q.falta = Math.max(2, (q.ronda ? 5 : 3) - q.falla); q.sw = null; } return; }
    if (q.fase === 'mezcla') {
      if (!q.sw) { if (q.falta-- <= 0) { q.fase = 'elegir'; q.t = 0; this.verObj = 6; SFX.ok(); return; } const i = Math.floor(Math.random() * 3), j = (i + 1 + Math.floor(Math.random() * 2)) % 3; q.sw = { i, j, xi: q.a[i], xj: q.a[j], t: 0 }; pop9(380); }
      const s = q.sw; s.t += dt / ((q.ronda ? 0.62 : 0.8) + q.falla * 0.2); const k = Math.min(1, s.t), e = k * k * (3 - 2 * k); q.a[s.i] = s.xi + (s.xj - s.xi) * e; q.a[s.j] = s.xj + (s.xi - s.xj) * e; if (k >= 1) q.sw = null; return;
    }
    if (q.fase === 'elegir' && inp.p.a) {
      let m = -1; q.a.forEach((x, i) => { if (Math.hypot(x - c.x, q.y - 12 - c.y) < 28 && (m < 0 || Math.abs(x - c.x) < Math.abs(q.a[m] - c.x))) m = i; });
      if (m >= 0) this.correr(this.trileElige(m));
    }
  },
  *trileIntro() {
    const q = this.trile; this.foco = { x: 160, y: q.y - 50 };
    yield D('cata', 'sorprendido', '¡Tres almejas! Y una tiene la caracola vacía adentro.');
    yield D('narrador', '', '¡Quieren jugar! Mirá bien dónde está la caracola, porque se van a mezclar. Después acercate a la que creas y apretá A.');
    q.fase = 'muestra'; q.t = 0;
  },
  *trileElige(m) {
    const q = this.trile; q.ab[m] = 1; pop9(600); this.aire = 100; yield ESPERA(0.7); this.avanzo();
    if (m !== q.con) {
      q.falla++; this.decirAca('¡Nada!', q.a[m], q.y - 30); tone(260, now(), 0.2, 'triangle', 0.08); yield ESPERA(0.5); q.ab[q.con] = 1; yield ESPERA(0.9);
      yield D('cata', 'riendo', q.falla > 1 ? '¡Me engañaron! Otra vez, más despacito.' : '¡Uy, estaba en la otra! ¡Otra vez!'); q.ab = [0, 0, 0]; q.fase = 'muestra'; q.t = 0; return;
    }
    SFX.victoria(); this.decirAca('¡Acá!', q.a[m], q.y - 30);
    if (!q.ronda) { yield D('cata', 'riendo', '¡La encontré! ¿Otra más? Bueno, ¡la última!'); q.ronda = 1; q.ab = [0, 0, 0]; q.fase = 'muestra'; q.t = 0; return; }
    yield D('cata', 'riendo', '¡Las encontré las dos veces! Las almejas aplauden: clap, clap, clap.');
    dar('caracolita'); yield PREMIO('caracolita'); this.salir(true); yield ESPERA(2);
  },
  // ---- desafío 2: el pez globo gruñón ----
  inflar() {
    const p = this.globo; p.inf = 7 + Math.min(5, p.veces); p.veces++; p.vy = -40; this.avanzo(); this.decirAca('¡BUU!', this.c.x, this.c.y - 16, 1); this.decirAca('¡AAAH!', p.x, p.y - 20, 1.3); tone(300, now() + 0.1, 0.4, 'sine', 0.1, null, 900);
    if (p.veces === 1) this.cartel = { txt: '¡Se infló del susto y flota! Empujalo hacia arriba, esquivando las rocas.', t: 5 }; else this.cartel = null; this.verObj = 6;
  },
  moverGlobo(dt) {
    const p = this.globo, c = this.c, dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1;
    if (p.inf > 0) {
      p.inf -= dt; p.vy -= 60 * dt; this.corriente(p, dt, 0.5);
      if (d < 26 && !this.flota) { const f = Math.max(70, Math.hypot(c.vx, c.vy) * 0.9); p.vx += dx / d * f * dt * 9; p.vy += dy / d * f * dt * 6; if (this.t - (p.boing || 0) > 0.4) { p.boing = this.t; tone(220, now(), 0.12, 'sine', 0.09, null, 340); } }
      const R = this.Z.rutaGlobo; while (p.ruta < R.length - 1 && p.y < R[p.ruta][1] * 16 + 10) p.ruta++;
      const ay = 5 + Math.min(45, Math.max(0, this.tiempo - 40) * 0.6); p.vx += lim9(R[p.ruta][0] * 16 - p.x, -30, 30) / 30 * ay * dt * 2;   // ayudita: cada vez busca más el camino libre
      p.vx -= p.vx * 1.5 * dt; p.vy -= p.vy * 1.5 * dt; this.mover(p, dt, 10, 10, 0.5);
      if (p.y < SUP9 + 10) { this.correr(this.globoArriba()); return; }
      if (p.inf <= 0) { this.decirAca('Pfffff...', p.x, p.y - 14, 1.4); noise(now(), 0.6, 0.08, 2500); p.vx = p.vy = 0; this.burbuja(p.x, p.y, 10, 8); this.cartel = { txt: 'Se desinfló. ¡Asustalo otra vez con la caracola (Y)!', t: 3.5 }; }
    } else { p.izq = dx > 0; if (!this.choca(p.x, p.y + 12, 6, 2)) p.y += 5 * dt; if (d < 60 && this.t - p.gr > 4) { p.gr = this.t; this.decirAca(['¡Grrr!', '¡Fuera!', '¡Es MI casa!', '¡Hmpf!'][Math.floor(Math.random() * 4)], p.x, p.y - 16, 1.5); tone(140, now(), 0.2, 'sawtooth', 0.05); } }
  },
  *globoArriba() {
    this.foco = { x: this.globo.x, y: SUP9 + 30 }; SFX.victoria();
    yield D('mia', 'riendo', '¡Lo tengo! Hola, gruñoncito. ¿Querés ayudarnos a soltar a Tula?');
    yield D('narrador', '', 'El pez globo dice: "¡Hmpf! Bueno... pero solo porque me hicieron volar. ¡Fue divertidísimo!"');
    dar('pezglobo'); yield PREMIO('pezglobo'); this.salir(true); yield ESPERA(2);
  },
  // ---- desafío 3: bailar con la medusa ----
  jugarMedusa(dt) {
    const m = this.med, c = this.c, d = Math.hypot(m.x - c.x, m.y - c.y), R = this.Z.rutaMedusa;
    if (!m.visto) { if (d < 80) { m.visto = true; this.avanzo(); this.correr(this.medusaIntro()); } return; }
    m.cerca = d < 50;
    if (m.cerca) { const a = m.m; m.m = Math.min(1, m.m + dt / 13); this.tObj = 0; if (Math.floor(a * 8) !== Math.floor(m.m * 8)) tone(NOTE('C5') * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19][Math.floor(m.m * 8)] / 12), now(), 0.3, 'triangle', 0.1); }
    else m.m = Math.max(0, m.m - dt / 60);
    if (d < 85) { const [x, y] = [R[m.i][0] * 16, R[m.i][1] * 16], q = Math.hypot(x - m.x, y - m.y), v = (this.tiempo > 70 ? 30 : 42) * (0.75 + 0.35 * Math.sin(this.t * 2)); if (q < 6) m.i = (m.i + 1) % R.length; else { m.x += (x - m.x) / q * v * dt; m.y += (y - m.y) / q * v * dt; } }   // si Cata se queda lejos, la espera
    if (m.m >= 1) this.correr(this.medusaFin());
  },
  *medusaIntro() { yield D('cata', 'sorprendido', '¡Qué linda! ¡Brilla como una lamparita!'); yield D('narrador', '', 'La medusa quiere bailar. Nadá pegadita a ella hasta llenar el círculo de luz. Mientras bailás no se te gasta el aire.'); },
  *medusaFin() {
    SFX.victoria(); this.claro = 8; this.burbuja(this.med.x, this.med.y, 16, 16); yield D('cata', 'riendo', '¡Qué bien bailás! ¿Venís conmigo? Necesitamos una lucecita como la tuya.');
    this.decirAca('¡Sí!', this.med.x, this.med.y - 18, 1.5); yield ESPERA(0.9); dar('medusita'); yield PREMIO('medusita'); this.salir(true); yield ESPERA(2);
  },
  // ---- dibujo ----
  draw() {
    const X = Math.round(this.cam.x), Y = Math.round(this.cam.y), Z = this.Z, c = this.c, sup = SUP9 - Y, vis = (x, y, m = 30) => x > X - m && x < X + W + m && y > Y - m && y < Y + H + m;
    const fa = fondoAlto9(Z.mar); if (fa) { const o = Math.floor(X * 0.35) % 640, y0 = Math.max(0, sup), y = y0 - Math.round(ALTO9 * lim9((Y - Math.max(0, SUP9)) / (this.H - H - SUP9), 0, 1)); ctx.drawImage(fa, -o, y); if (o > 320) ctx.drawImage(fa, 640 - o, y); }
    if (sup > 0) { const im = espejado9('mar_superficie'); if (im) { const o = Math.floor(X * 0.2) % 640; ctx.drawImage(im, o, 20, Math.min(320, 640 - o), 80, 0, sup - 80, Math.min(320, 640 - o), 80); if (o > 320) ctx.drawImage(im, 0, 20, o - 320, 80, 640 - o, sup - 80, o - 320, 80); } }
    if (Y > 0 && !Z.oscuro) { ctx.fillStyle = `rgba(8,30,70,${Math.min(0.35, Y / 1100)})`; ctx.fillRect(0, 0, W, H); }
    if (sup > -10) { ctx.fillStyle = 'rgba(235,252,255,0.85)'; for (let x = 0; x < W; x += 8) ctx.fillRect(x, Math.round(sup + Math.sin((x + X) * 0.06 + T * 2) * 1.5), 8, 2); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, sup + 3, W, 3); }
    // algas que se mecen (bosque)
    if (Z.algas && hojasAlga9()) for (let i = 0, A = algas9, aw = ALGA9[0]; i < 19; i++) {
      const ax = 70 + i * 43 + (i * 29) % 17 - X * 0.85; if (ax < -40 || ax > W + 40) continue; const alto = 190 + (i * 67) % 23 * 10, by = this.H - 26 - Y, im = A[i % 3];
      for (let k = 0; k < alto; k += 10) { const yy = by - k - 10; if (yy < sup + 6 || yy < -10 || yy > H) continue; ctx.drawImage(im, 0, alto - k - 10, aw, 10, Math.round(ax - aw / 2 + Math.sin(T * 0.9 + i * 1.7 + k * 0.022) * (2 + k * 0.03)), yy, aw, 10); }
    }
    // las corrientes
    for (const [x, y, w, h, dx, dy] of Z.corr) for (let i = 0; i < 14; i++) { const L = (dx ? w : h) * 16, q = ((i * 53 + T * 95) % L), fx = dx ? (dx > 0 ? q : L - q) : ((i * 37) % (w * 16)), fy = dy ? (dy > 0 ? q : L - q) : ((i * 29) % (h * 16)), sx = x * 16 + fx - X, sy = y * 16 + fy - Y; ctx.fillStyle = i % 3 ? 'rgba(220,250,255,0.4)' : 'rgba(255,255,255,0.65)'; ctx.fillRect(Math.round(sx), Math.round(sy), dx ? 12 : 2, dx ? 2 : 12); }
    // Tula, la soga y la cadena (atrás de las rocas)
    const at = this.soga || this.cadena, tx = at ? at.x : (Z.soga || Z.cadena).x * 16 + 8, tiron = this.tironTula ? Math.sin(T * 5) * 3 - 3 : Math.sin(T * 1.2) * 1.5;
    if (sup > -90) spr9('tula_abajo', 0, tx - X + 26, sup + 12 + tiron);
    if (this.soga) this.dibujarSoga(X, Y);
    if (this.cadena) this.dibujarCadena(X, Y);
    ctx.drawImage(this.tl.img, X, Y, Math.min(W, this.W - X), Math.min(H, this.H - Y), 0, 0, Math.min(W, this.W - X), Math.min(H, this.H - Y));
    if (this.soga && Z.soga.y0) this.dibujarSoga(X, Y, true);
    // cosas del fondo
    const fr = Math.floor(T * 3) % 2;
    for (const p of this.plantas) if (vis(p.x, p.y)) { spr9('planta', p.r ? 0 : fr, p.x - X, p.y - 12 - Y, p.r ? { alfa: 0.55 } : null); if (!p.r) { const bx = Math.round(p.x - X), by = Math.round(p.y - 29 + Math.sin(T * 2.5 + p.x) * 2 - Y); ctx.fillStyle = 'rgba(190,240,255,0.45)'; ctx.beginPath(); ctx.arc(bx, by, 6, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(bx - 3, by - 3, 2, 2); } }
    for (const a of this.almejas) if (vis(a.x, a.y)) spr9('almeja', a.ab > 0 ? 1 : 0, a.x - X, a.y - 10 - Y);
    for (const e of this.erizos) if (vis(e.x, e.y)) spr9('erizo', 0, e.x - X, e.y - 3 - Y);
    for (const b of this.bichos) if (vis(b.x, b.y)) { if (b.k === 'pez') spr9('pezote', Math.floor(T * 5) % 2, b.x - X, b.y - Y, { izq: b.izq }); else { const [w, h] = HOJAS9.medusa; ctx.drawImage(medusaRosa9(), fr * w, 0, w, h, Math.round(b.x - X - w / 2), Math.round(b.y - Y - h / 2), w, h); } }
    if (this.trile) { const q = this.trile; q.a.forEach((x, i) => { const s = q.sw, alto = s && s.i === i ? Math.sin(s.t * Math.PI) * 22 : s && s.j === i ? -Math.sin(s.t * Math.PI) * 0 : 0; spr9('almeja', q.ab[i] ? 1 : 0, x - X, q.y - 11 - alto - Y); if (q.ab[i] && i === q.con) spr9('caracola', 0, x - X, q.y - 15 + Math.sin(T * 5) - Y); if (q.fase === 'elegir' && q.falla > 1 && i === q.con && this.brilla > 0) { tBrillo = T; dibujarBrillo(x - X, q.y - 26 - Y); } }); }
    if (this.globo) { const p = this.globo; spr9('globo', p.inf > 0 ? 2 : Math.hypot(p.x - c.x, p.y - c.y) < 34 ? 1 : 0, p.x - X + (p.inf > 0 && p.inf < 1.5 ? Math.sin(T * 50) * 1.5 : 0), p.y - Y, { izq: p.izq }); }
    if (this.bomba && !this.libre) { const b = this.bomba; spr9('bomba', 0, b.x - X + (b.on ? Math.sin(T * 40) : 0), b.y - Y); if (b.on) { dibujarBrillo(b.x + 6 - X, b.y - 9 - Y); drawTextCenter(String(Math.max(0, Math.ceil(b.t))), b.x - X, b.y - 28 - Y, '#ffd23f', 2, '#28180f'); } }
    for (const p of this.peces) if (vis(p.x, p.y)) { const dorm = p.g >= 0 && !this.grupos[p.g].ok; pez9(p.x - X, p.y - Y, p.c, p.izq, dorm ? 0 : Math.floor(T * 8 + p.f) % 2, this.gordos); }
    for (const q of this.grupos) if (!q.ok && vis(q.x, q.y)) { const k = (T * 0.7 + q.x) % 1; drawText('z', q.x + 10 + k * 8 - X, q.y - 14 - k * 12 - Y, '#e8f8ff'); drawText('Z', q.x + 2 + k * 10 - X, q.y - 22 - k * 12 - Y, '#e8f8ff'); }
    this.dibujarCata(X, Y);
    ctx.fillStyle = 'rgba(225,248,255,0.85)'; for (const b of this.burb) { const x = Math.round(b.x - X), y = Math.round(b.y - Y); if (b.r > 1) { ctx.fillRect(x - 1, y - 2, 3, 1); ctx.fillRect(x - 1, y + 2, 3, 1); ctx.fillRect(x - 2, y - 1, 1, 3); ctx.fillRect(x + 2, y - 1, 1, 3); } else ctx.fillRect(x, y, 2, 2); }
    if (Z.oscuro) this.oscuridad(X, Y);
    if (this.med) this.dibujarMedusa(X, Y);
    // ondas de la caracola
    for (const o of this.ondas) { const k = 1 - o.r / 230; ctx.lineWidth = 2; for (let j = 0; j < 3; j++) { const r = o.r - j * 9; if (r <= 0) continue; ctx.strokeStyle = `rgba(255,${240 - j * 30},${170 + j * 30},${k * (0.9 - j * 0.25)})`; ctx.beginPath(); ctx.arc(o.x - X, o.y - Y, r, 0, 7); ctx.stroke(); } ctx.lineWidth = 1; }
    // después de la caracola, lo que importa brilla
    const ob = !this.g && this.objetivo(); tBrillo = T;
    if (this.brilla > 0) { ctx.globalAlpha = Math.min(1, this.brilla); for (const p of this.plantas) if (!p.r && vis(p.x, p.y)) dibujarBrillo(p.x - X, p.y - 38 - Y); for (const q of this.grupos) if (!q.ok && vis(q.x, q.y)) for (let i = 0; i < 4; i++) dibujarBrillo(q.x + Math.cos(T + i * 1.6) * 24 - X, q.y + Math.sin(T + i * 1.6) * 14 - Y); if (this.soga && !this.pintada()) { const s = this.soga; for (let i = 0; i < s.n; i += 3) if (!s.c[i]) dibujarBrillo(s.x + ((i % 2) ? 8 : -8) - X, s.y0 + i * 8 - Y); } ctx.globalAlpha = 1; }
    if (this.espuma) { const e = this.espuma, a = lim9(3.6 - e.t, 0, 1); if (e.t < 0.12) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(0, 0, W, H); } for (const p of e.p) { ctx.globalAlpha = a * 0.85; ctx.fillStyle = '#e8fbff'; ctx.beginPath(); ctx.arc(p.x - X, p.y - Y, p.r, 0, 7); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(p.x - X - p.r / 2), Math.round(p.y - Y - p.r / 2), 2, 2); } ctx.globalAlpha = 1; }
    for (const q of this.txts) { const w = textWidth(q.s) / 2; drawTextCenter(q.s, lim9(q.x - X, w + 3, W - w - 3), lim9(q.y - Y, 26, H - 44), '#fff6c8', 1, '#28180f'); }
    this.hud(ob, X, Y);
    if (this.cmd && this.cmd.draw) this.cmd.draw();
    if (this.pausa) { ctx.fillStyle = 'rgba(0,10,30,0.55)'; ctx.fillRect(0, 0, W, H); panel(50, 56, 220, 68, 'rgba(40,20,10,0.95)', '#ffd23f'); drawTextCenter('Pausa', 160, 62, '#ffd23f'); ['Seguir nadando', 'Volver con los chicos', 'Salir al mapa'].forEach((o, i) => drawTextCenter((i === this.pausa.i ? '> ' : '  ') + o + (i === this.pausa.i ? ' <' : '  '), 160, 78 + i * 13, i === this.pausa.i ? '#ffd23f' : '#fff')); }
  },
  dibujarSoga(X, Y, delante) {
    const s = this.soga, sx = Math.round(s.x - 8 - X), a = IMG.u_soga, b = IMG.u_soga_pasta; if (!a || sx < -20 || sx > W + 20) return;
    if (!delante && s.y0 > SUP9 + 60) { if (!s.com[0]) for (let y = SUP9 + 32; y < s.y0; y += 32) if (y - Y > -32 && y - Y < H) ctx.drawImage(a, sx, y - Y); return; }   // el tramo que pasa por atrás de las rocas
    for (let i = 0; i < s.n; i++) { if (s.com[i]) continue; const y = s.y0 + i * 8 - Y; if (y < -8 || y > H) continue; ctx.drawImage(s.c[i] && b ? b : a, 0, (i % 4) * 8, 16, 8, sx + Math.round(Math.sin(T * 1.3 + i * 0.25)), y, 16, 8); }
    ctx.drawImage(piedra9(34, 15), sx - 9, s.y1 - 12 - Y); if (!s.com[s.n - 1]) { ctx.fillStyle = '#28401c'; ctx.fillRect(sx - 1, s.y1 - 9 - Y, 18, 6); ctx.fillStyle = '#8a9a4a'; ctx.fillRect(sx, s.y1 - 8 - Y, 16, 1); ctx.fillStyle = '#5f7a34'; ctx.fillRect(sx, s.y1 - 7 - Y, 16, 3); }
  },
  dibujarCadena(X, Y) {
    const k = this.cadena, im = IMG.u_cadena, L = this.libre; if (im) for (let y = k.y0; y < k.y1; y += 32) { if (L && y > k.y1 - 150) continue; if (y - Y > -32 && y - Y < H) ctx.drawImage(im, Math.round(k.x - 8 - X + (L ? Math.sin(T * 2 + y * 0.02) * 4 : 0)), y - Y); }
    const an = IMG.u_ancla_grande; if (an) ctx.drawImage(an, Math.round(k.x - 56 - X), k.y1 - 8 - Y);
    if (L) { tBrillo = T; dibujarBrillo(k.x + 40 - X, this.Z.base * 16 - 8 - Y); }
  },
  dibujarCata(X, Y) {
    const c = this.c, im = cataAgua9(), [w, h] = HOJAS9.cata; if (!im) return; if (c.inv > 0 && Math.floor(c.inv * 12) % 2) return;
    const v = Math.hypot(c.vx, c.vy), f = this.flota ? 5 : c.toca > this.t ? 4 : Math.floor(c.t * (v > 40 ? 8 : 3)) % 4;
    ctx.save(); ctx.translate(Math.round(c.x - X), Math.round(c.y - Y + (v < 20 ? Math.sin(T * 2.5) * 1.5 : 0))); if (c.izq) ctx.scale(-1, 1); if (!this.flota) ctx.rotate(c.ang); ctx.drawImage(im, f * (w + 2), 0, w + 2, h + 2, -w / 2 - 1, -h / 2 - 1, w + 2, h + 2); ctx.restore();
    if (this.modo === 'bomba' && !this.bomba) spr9('bomba', 0, c.x - X, c.y + 15 - Y);
    if (this.untando) { ctx.fillStyle = '#ffdc78'; for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(this.soga.x + azar9(-10, 10) - X), Math.round(c.y + azar9(-6, 10) - Y), 2, 2); }
  },
  dibujarMedusa(X, Y) {
    const m = this.med, x = m.x - X, y = m.y + Math.sin(T * 3) * 3 - Y; if (x < -60 || x > W + 60 || y < -60 || y > H + 60) return;
    ctx.fillStyle = `rgba(255,220,255,${0.14 + 0.05 * Math.sin(T * 4)})`; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fill(); spr9('medusa', Math.floor(T * 3) % 2, x, y);
    if (m.visto) { ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,20,60,0.6)'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.stroke(); ctx.strokeStyle = m.cerca ? '#ffe680' : '#b08ac0'; ctx.beginPath(); ctx.arc(x, y, 30, -1.57, -1.57 + 6.28 * m.m); ctx.stroke(); ctx.lineWidth = 1; }
  },
  oscuridad(X, Y) {   // en chiquito y agrandado: rápido y con aspecto de pixel art
    const o = this.osc || (this.osc = lienzo9(80, 45)), [cv2, x] = o, L = luzRedonda9(), prof = lim9((Y + 90 - 130) / 170, 0, 1), a = this.Z.oscuro * prof * (1 - 0.6 * Math.min(1, this.claro / 2)); if (a < 0.02) return;
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 80, 45); x.fillStyle = `rgba(3,6,24,${a})`; x.fillRect(0, 0, 80, 45); x.globalCompositeOperation = 'destination-out';
    const luz = (px, py, r) => { px = (px - X) / 4; py = (py - Y) / 4; r /= 4; if (px > -r && px < 80 + r && py > -r && py < 45 + r) x.drawImage(L, px - r, py - r, r * 2, r * 2); };
    luz(this.c.x, this.c.y, 74); for (const p of this.plantas) if (!p.r) luz(p.x, p.y - 14, 26); for (const b of this.bichos) luz(b.x, b.y, b.k === 'pez' ? 18 : 26); for (const q of this.ondas) luz(q.x, q.y, q.r); for (const q of this.almejas) if (q.ab) luz(q.x, q.y - 10, 28);
    if (this.med) luz(this.med.x, this.med.y, 60 + this.med.m * 60); if (this.bomba) luz(this.bomba.x, this.bomba.y, 60); if (this.comiendo) luz(this.foco ? this.foco.x : 0, this.foco ? this.foco.y : 0, 130);
    for (const p of this.erizos) luz(p.x, p.y, 13);
    ctx.drawImage(cv2, 0, 0, 80, 45, 0, 0, W, H);
  },
  flecha(g, X, Y, col, o = this.c) {   // al lado de Cata, así no hay que buscarla
    const a = Math.atan2(g.y - o.y, g.x - o.x), r = 34 + Math.sin(T * 6) * 3, px = lim9(o.x - X + Math.cos(a) * r, 14, W - 14), py = lim9(o.y - Y + Math.sin(a) * r, 14, H - 14);
    ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.fillStyle = '#28180f'; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-7, -11); ctx.lineTo(-3, 0); ctx.lineTo(-7, 11); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-4, -8); ctx.lineTo(-1, 0); ctx.lineTo(-4, 8); ctx.fill(); ctx.restore();
  },
  hud(ob, X, Y) {
    const k = this.aire / 100, bajo = this.aire <= 35, R = 13;   // la burbuja de aire
    ctx.fillStyle = 'rgba(10,30,60,0.5)'; ctx.beginPath(); ctx.arc(19, 19, R + 2, 0, 7); ctx.fill();
    if (!(bajo && Math.floor(T * 5) % 2)) { ctx.fillStyle = bajo ? '#ff9a8a' : '#a8ecff'; ctx.beginPath(); ctx.arc(19, 19, 3 + (R - 3) * k, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(Math.round(19 - 5 * k), Math.round(19 - 6 * k), 3, 2); }
    ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(19, 19, R + 2, 0, 7); ctx.stroke(); if (bajo) drawText('Aire', 37, 26, '#ffb0a0', 1, '#28180f');
    if (this.g) return;
    if (ob) {
      if (this.soga && ob.b === 0) { let n = 0; for (const v of this.soga.c) n += v; panel(W - 88, 4, 84, 13, 'rgba(15,30,70,0.8)', '#ffd23f'); ctx.fillStyle = '#ffdc78'; ctx.fillRect(W - 86, 6, Math.round(80 * n / this.soga.n), 9); drawTextCenter('Soga', W - 46, 7, '#fff', 1, '#28180f'); }
      const dx = ob.x - X, dy = ob.y - Y, g = this.guia(ob), fuera = dx < 6 || dx > W - 6 || dy < 6 || dy > H - 6, ya = this.botonYa(ob), pinta = this.enSoga && ob.b === 0; tBrillo = T;
      if (bajo && !this.flota && this.c.y > SUP9 + 9 && !this.trile) this.flecha(this.guiaAire(), X, Y, '#7fe6ff');
      else if (this.flota || ob.sinF);
      else if (this.globo && this.globo.inf > 0 && !fuera) { const p = this.globo, q = this.Z.rutaGlobo[p.ruta]; this.flecha({ x: q[0] * 16, y: Math.min(p.y - 30, q[1] * 16) }, X, Y, '#ffd23f', p); }   // para dónde empujarlo
      else if (fuera || !g.directo || pinta) { if (Math.hypot(g.x - this.c.x, g.y - this.c.y) > 10) this.flecha(g, X, Y, '#ffd23f'); }
      else if (!(this.med && this.med.visto) && ya !== 3 && Math.hypot(ob.x - this.c.x, ob.y - this.c.y) > 36) { const y = Math.round(dy - 30 + Math.sin(T * 5) * 3); ctx.fillStyle = '#28180f'; ctx.beginPath(); ctx.moveTo(dx - 9, y - 1); ctx.lineTo(dx + 9, y - 1); ctx.lineTo(dx, y + 11); ctx.fill(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(dx - 6, y + 1); ctx.lineTo(dx + 6, y + 1); ctx.lineTo(dx, y + 8); ctx.fill(); }
      if (ya != null && !(ya === 0 && this.untando)) { const k = Math.sin(T * 7) > 0 ? 1 : 0, bx = lim9(this.c.x - X, 20, W - 20), by = lim9(this.c.y - Y - 27, 40, H - 40); boton9(BOTONES[ya], bx, by - k * 2, 8 + k); if (pinta) drawTextCenter('¡Mantené!', bx, by - 22, '#fff', 1, '#28180f'); }
    }
    if (this.cartel) { const L = wrapLines(this.cartel.txt, 36), h = L.length * 11 + 6; panel(10, H - h - 4, 300, h, 'rgba(15,30,70,0.88)', '#ffd23f'); L.forEach((l, i) => drawTextCenter(l, 160, H - h + i * 11, '#ffe6a0')); }
    else if (ob && this.verObj > 0 && !this.flota) { const conB = ob.b != null, L = wrapLines(ob.txt, conB ? 33 : 36), h = Math.max(conB ? 18 : 0, L.length * 11 + 6); panel(10, H - h - 4, 300, h, 'rgba(15,30,70,0.88)', '#8fd4f5'); if (conB) boton9(BOTONES[ob.b], 22, H - 4 - h / 2, 6); L.forEach((l, i) => drawTextCenter(l, conB ? 168 : 160, H - h - 4 + (h - L.length * 11) / 2 + 2 + i * 11, '#fff')); }
    else if (this.modo === 'paseo' || this.tiempo < 40) {   // los botones, con su color y su fondito
      const L = [[0, 'impulso'], [3, 'caracola'], this.modo === 'paseo' ? [null, 'Start: volver'] : [1, 'ayuda']]; let w = 6; for (const [b, t] of L) w += (b == null ? 0 : 15) + textWidth(t) + 8; let x = Math.round(160 - w / 2); panel(x, H - 19, w, 16, 'rgba(15,30,70,0.8)', '#8fd4f5'); x += 5;
      for (const [b, t] of L) { if (b != null) { ctx.fillStyle = BOTONES[b].c; ctx.beginPath(); ctx.arc(x + 6, H - 11, 6.5, 0, 7); ctx.fill(); drawTextCenter(BOTONES[b].letra, x + 6.5, H - 14, b === 3 ? '#28180f' : '#fff'); x += 15; } drawText(t, x + 1, H - 14, '#fff'); x += textWidth(t) + 8; }
    }
  },
};

// ================= LA PERSECUCIÓN =================
// De costado: Tula nada con todos arriba y el barco volador tira anclas y redes. En los momentos grandes, un botón de color.
const TRAMOS9 = [
  { dur: 24, vel: 85, cada: 1.9, vent: 3.4, qte: [6, 12, 18], tipos: ['red', 'ancla', 'cardumen'], que: ['ancla', 'ancla', 'roca', 'ancla', 'roca'], punt: 0.75, txt: '¡Movete! Donde hay luz roja cae un ancla.' },
  { dur: 25, vel: 100, cada: 1.7, vent: 3, qte: [5, 10.5, 16, 21], tipos: ['remolino', 'red', 'ancla', 'cardumen'], que: ['red', 'ancla', 'roca'], punt: 0.7, txt: '¡Ahora también tira redes!' },
  { dur: 26, vel: 120, cada: 1.45, vent: 2.6, qte: [4.5, 9.5, 14.5, 19.5], tipos: ['ancla', 'remolino', 'red', 'cardumen'], que: ['ancla', 'red', 'roca', 'red', 'ancla'], punt: 0.65, txt: '¡Allá hay niebla! ¡Ya casi!' },
];
const QTE9 = { red: '¡Una red gigante! ¡Saltá!', ancla: '¡El ancla más grande! ¡Bajá!', remolino: '¡Un remolino! ¡Girá!', cardumen: '¡Los peces ayudan! ¡Turbo!' };
const MAR9 = 84;   // superficie del agua en la pantalla
SCENES.persecucion9 = {
  enter() {
    this.tramo = lim9((E.f.persec9 || 1) - 1, 0, 2); this.ayuda = E.f.ayuda9 || 0; this.perl = E.f.perlas9 || 0; this.fase = 'intro'; this.tf = 0; this.sc = 0; this.pausa = null; this.ult = []; this.bx = -160; this.niebla = 0; this.reiniciar(); playSong('dinos');
    E.f.persec9 = this.tramo + 1; guardarAv();
  },
  reiniciar() { this.tt = 0; this.x = 130; this.y = 122; this.vx = this.vy = 0; this.enr = 0; this.inv = 0; this.cosas = []; this.prox = 1.5; this.proxP = 0.6; this.qi = 0; this.nq = 0; this.turbo = 0; this.turboC = 0; this.sinMover = 0; this.qte = null; this.acc = null; this.cartel = null; this.gotas = []; },
  color() { let c; do { c = Math.floor(Math.random() * 4); } while (this.ult.slice(-1)[0] === c); this.ult.push(c); if (this.ult.length > 3) this.ult.shift(); return c; },
  enredo(txt) {
    if (this.inv > 0) return; this.enr++; this.inv = 1.7; if (this.sinMover > 3) txt = '¡Mové la palanca para esquivar!'; SFX.bump(); noise(now(), 0.2, 0.1, 500); this.cartel = { txt, t: 1.8 };
    if (this.enr >= 4) { if (this.ayuda >= 3) { this.enr = 3; return; } this.fase = 'atrapados'; this.tf = 0; this.qte = null; this.cartel = null; this.ayuda++; E.f.ayuda9 = this.ayuda; guardarAv(); }   // después de tres intentos ya no los atrapa más
  },
  update(dt) {
    if (this.pausa) { if (inp.p.up || inp.p.down) { this.pausa.i = 1 - this.pausa.i; SFX.move(); } if (inp.p.start || inp.p.bRojo) { this.pausa = null; return; } if (inp.p.a) { if (this.pausa.i) go('avMapa'); this.pausa = null; } return; }
    const tr = TRAMOS9[this.tramo]; this.tf += dt;
    if (this.fase === 'intro') { this.sc += 50 * dt; this.bx += (-20 - this.bx) * dt; if (this.tf > 1 && inp.p.a) { this.fase = 'juego'; this.cartel = { txt: tr.txt, t: 3 }; SFX.ok(); } return; }
    if (this.fase === 'atrapados') { if (this.tf > 3 || (this.tf > 1 && inp.p.a)) { this.reiniciar(); this.fase = 'juego'; this.cartel = { txt: '¡Otra vez este tramo! Ahora van más despacio.', t: 3 }; } return; }
    if (this.fase === 'entre') { this.sc += 70 * dt; this.moverTula(dt); if (this.tf > 2.2) { this.fase = 'juego'; this.cartel = { txt: tr.txt, t: 3 }; } return; }
    if (this.fase === 'fin') { this.sc += 60 * dt; this.niebla = Math.min(1, this.niebla + dt * 0.5); this.x += (160 - this.x) * dt; this.y += (150 - this.y) * dt; if (this.tf > 2) this.bx += 45 * dt; if (this.tf > 6 || (this.tf > 3 && inp.p.a)) { E.f.persec9 = null; E.f.perlas9 = this.perl; E.f.escape9 = true; E.esc = 'ucaparazon'; E.x = 150; E.dir = 1; guardarAv(); this.fase = 'chau'; go('aventura'); } return; }
    if (this.fase !== 'juego') return;
    if (inp.p.start) { this.pausa = { i: 0 }; return; }
    const lento = 1 - Math.min(0.42, this.ayuda * 0.14), v = tr.vel * lento; this.tt += dt; this.sc += v * dt; this.inv = Math.max(0, this.inv - dt);
    if (this.cartel && (this.cartel.t -= dt) <= 0) this.cartel = null;
    if (this.acc && (this.acc.t += dt) > 1) this.acc = null;
    this.moverTula(dt); this.bx += (this.x - 125 + Math.sin(this.tt * 0.6) * 45 - this.bx) * Math.min(1, dt * 1.1);
    this.momentos(dt, tr, lento); if (this.fase !== 'juego') return; this.obstaculos(dt, tr, v, lento);
    if (this.tramo === 2) this.niebla = lim9((this.tt - tr.dur + 5) / 10, 0, 0.45);
    if (this.fase === 'juego' && this.tt > tr.dur && !this.qte) { this.tf = 0; this.cosas = this.cosas.filter(c => c.k === 'perla'); this.cartel = null; if (this.tramo < 2) { this.tramo++; E.f.persec9 = this.tramo + 1; E.f.perlas9 = this.perl; guardarAv(); const { x, y } = this; this.reiniciar(); this.x = x; this.y = y; this.fase = 'entre'; SFX.victoria(); } else { this.fase = 'fin'; this.cosas = []; SFX.victoria(); } }
  },
  moverTula(dt) {
    const ix = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), iy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0), k = Math.min(1, dt * 5);
    this.sinMover = ix || iy ? 0 : this.sinMover + dt; this.turboC = Math.max(0, this.turboC - dt);
    if (this.turbo > 0) { this.turbo -= dt; this.x += this.tx * 150 * dt; this.y += this.ty * 120 * dt; this.gotas.push({ x: this.x - 40, y: this.y + azar9(-6, 18), t: 0.9 }); }
    else if (this.fase === 'juego' && inp.p.a && !this.qte && !this.acc && this.turboC <= 0) { this.turbo = 0.32; this.turboC = 0.9; this.tx = ix || (iy ? 0 : 1); this.ty = iy; noise(now(), 0.2, 0.08, 700); pop9(300); }   // con A, un envión de aletas
    this.vx += (ix * 105 - this.vx) * k; this.vy += (iy * 85 - this.vy) * k; this.x = lim9(this.x + this.vx * dt, 54, 262); this.y = lim9(this.y + this.vy * dt, MAR9 + 8, 150);
    if (Math.random() < dt * 14) this.gotas.push({ x: this.x - 44, y: this.y + azar9(0, 18), t: 0.9 }); for (const g of this.gotas) { g.t -= dt; g.x -= 80 * dt; g.y -= 12 * dt; } this.gotas = this.gotas.filter(g => g.t > 0 && g.y > MAR9);
  },
  momentos(dt, tr, lento) {
    if (!this.qte && this.qi < tr.qte.length && this.tt >= tr.qte[this.qi]) { const d = tr.vent / lento; this.qte = { tipo: tr.tipos[this.qi], b: this.color(), t: d, dur: d, gracia: 0.35 }; this.qi++; this.cosas = this.cosas.filter(c => c.k === 'perla'); this.cartel = null; tone(1200, now(), 0.08, 'square', 0.06); tone(1600, now() + 0.09, 0.08, 'square', 0.06); }
    const q = this.qte; if (!q) return; q.t -= dt; q.gracia -= dt; const ap = BOTONES.findIndex(b => inp.p[b.btn]);
    if (ap === q.b) { this.acc = { tipo: q.tipo, t: 0 }; this.qte = null; this.inv = Math.max(this.inv, 1); this.prox = 1; [0, 4, 7, 12].forEach((st, i) => tone(NOTE('C5') * Math.pow(2, st / 12), now() + i * 0.05, 0.12, 'triangle', 0.08)); if (q.tipo === 'cardumen') this.tt += 0.8; }
    else if (ap >= 0 && q.gracia < 0) { q.mal = 0.6; tone(200, now(), 0.12, 'square', 0.05); }   // otro botón: avisa y deja seguir probando
    else if (q.t <= 0) { this.qte = null; this.prox = 1.2; if (q.tipo === 'cardumen') this.cartel = { txt: '¡Los peces siguieron de largo!', t: 1.6 }; else this.enredo({ red: '¡Uy, nos enredó la red!', ancla: '¡Uy, qué chapuzón!', remolino: '¡Uy, qué mareo!' }[q.tipo]); }
    if (q.mal) q.mal = Math.max(0, q.mal - dt);
  },
  obstaculos(dt, tr, v, lento) {
    if (!this.qte && this.tt < tr.dur - 2 && (this.prox -= dt) <= 0) {
      this.prox = tr.cada / lento * azar9(0.85, 1.15); const k = tr.que[this.nq++ % tr.que.length], punt = Math.random() < tr.punt * (1 - Math.min(0.75, this.ayuda * 0.25));   // la mayoría va derecho a Tula: hay que moverse. Con ayuda, cada vez menos
      if (k === 'ancla') this.cosas.push({ k, x: lim9(this.x + (punt ? azar9(-14, 14) : azar9(45, 75) * (Math.random() < 0.5 ? -1 : 1)), 46, 278), y: -34, t: 1.15 / lento });
      if (k === 'red') { const ox = lim9(this.bx + 90, 40, 280), t = 1.6 / lento, X = this.x + (punt ? 0 : azar9(-90, 90)); this.cosas.push({ k, x: ox, y: 56, vx: (X - ox) / t, vy: (this.y - 56) / t, g: 0 }); tone(700, now(), 0.2, 'triangle', 0.06, null, 300); }
      if (k === 'roca') this.cosas.push({ k, x: W + 34, y: H, an: [58, 70, 82][this.nq % 3], alto: [42, 50, 58][Math.floor(Math.random() * 3)] });
    }
    if ((this.proxP -= dt) <= 0) { this.proxP = azar9(1.3, 2.2); const y = this.y > 122 ? azar9(MAR9 + 14, 112) : azar9(138, 158); for (let i = 0; i < 4; i++) this.cosas.push({ k: 'perla', x: W + 10 + i * 13, y: lim9(y + Math.sin(i * 0.9) * 8, MAR9 + 10, 164) }); }
    for (const c of this.cosas) {
      if (c.k === 'ancla') { if (c.t > 0) { c.t -= dt; if (c.t <= 0) tone(900, now(), 0.3, 'sine', 0.06, null, 250); } else { const a = c.y; c.y += 190 * lento * dt; c.x -= v * 0.25 * dt; if (a < MAR9 && c.y >= MAR9) noise(now(), 0.25, 0.1, 700); } }
      else if (c.k === 'red') { c.x += c.vx * dt; c.y += c.vy * dt; c.g += dt * 3; }
      else c.x -= v * dt;
      const dx = Math.abs(c.x - this.x), dy = c.y - this.y;
      if (c.k === 'perla') { if (dx < 46 && Math.abs(dy) < 17) { c.fuera = true; this.perl++; tone(NOTE('E6') * (1 + (this.perl % 5) * 0.12), now(), 0.08, 'triangle', 0.07); if (this.perl % 18 === 0 && this.enr > 0) { this.enr--; this.cartel = { txt: '¡18 perlitas! Un enredo menos.', t: 1.8 }; } } }
      else if (this.inv <= 0 && !this.qte && !this.acc) {
        if (c.k === 'ancla' && c.t <= 0 && dx < 40 && Math.abs(dy) < 34) { c.fuera = true; this.enredo('¡Toing! ¡Un ancla en el caparazón!'); }
        if (c.k === 'red' && dx < 40 && Math.abs(dy) < 24) { c.fuera = true; this.enredo('¡Uy, una red!'); }
        if (c.k === 'roca' && dx < 28 + c.an * 0.36 && this.y + 13 > H - c.alto) { c.fuera = true; this.enredo('¡Ay, una roca! ¡Subí un poquito!'); }
      }
      if (this.fase !== 'juego') return;
    }
    this.cosas = this.cosas.filter(c => !(c.fuera && c.k !== 'roca') && c.x > -60 && c.y < H + 40);
  },
  draw() {
    const t2 = this.tramo; dibujarParallax9('mar_superficie', this.sc * 0.2, MAR9 - 100);
    if (t2) { ctx.fillStyle = t2 === 1 ? 'rgba(60,50,110,0.38)' : 'rgba(40,40,90,0.5)'; ctx.fillRect(0, 0, W, MAR9); }
    dibujarParallax9(t2 === 2 ? 'mar2' : 'mar1', this.sc * 0.45, MAR9);
    if (t2) { ctx.fillStyle = 'rgba(30,40,100,0.22)'; ctx.fillRect(0, MAR9, W, H - MAR9); }
    // el barco volador y el Capitán
    if (this.fase !== 'chau') { const bx = Math.round(this.bx), by = Math.round(-6 + Math.sin(T * 1.6) * 3), fe = this.fase === 'fin'; if (IMG.u_barco) ctx.drawImage(IMG.u_barco, bx, by); if (IMG.c6_tormenta) ctx.drawImage(IMG.c6_tormenta, (fe ? 3 : Math.floor(T * 2) % 2 ? 2 : 1) * 34, 0, 34, 36, bx + 84, by + 16, 34, 36); }
    ctx.fillStyle = '#e8fbff'; for (let x = 0; x < W; x += 8) ctx.fillRect(x, Math.round(MAR9 + Math.sin((x + this.sc) * 0.07) * 1.6), 8, 2);
    for (const c of this.cosas) if (c.k === 'roca') { const im = piedra9(c.an, c.alto + 4); ctx.drawImage(im, Math.round(c.x - c.an / 2), H - c.alto); }
      else if (c.k === 'perla') { ctx.fillStyle = '#7a86b0'; ctx.fillRect(Math.round(c.x) - 3, Math.round(c.y) - 3, 6, 6); ctx.fillStyle = '#fff4f8'; ctx.fillRect(Math.round(c.x) - 2, Math.round(c.y) - 3, 4, 6); ctx.fillRect(Math.round(c.x) - 3, Math.round(c.y) - 2, 6, 4); ctx.fillStyle = '#ffc8dc'; ctx.fillRect(Math.round(c.x), Math.round(c.y), 2, 2); }
    ctx.fillStyle = 'rgba(230,250,255,0.8)'; for (const g of this.gotas) ctx.fillRect(Math.round(g.x), Math.round(g.y), 2, 2);
    this.dibujarTula();
    for (const c of this.cosas) {
      if (c.k === 'ancla') { if (c.t > 0) { if (Math.floor(T * 10) % 3) { ctx.fillStyle = 'rgba(255,70,60,0.28)'; ctx.fillRect(Math.round(c.x) - 24, MAR9, 48, H - MAR9); drawTextCenter('!', c.x, MAR9 - 18, '#ff5a4a', 2, '#fff'); } } else { ctx.fillStyle = 'rgba(80,80,100,0.8)'; ctx.fillRect(Math.round(c.x), 0, 2, Math.max(0, Math.round(c.y) - 30)); spr9('ancla', 0, c.x, c.y); } }
      if (c.k === 'red') { ctx.save(); ctx.translate(Math.round(c.x), Math.round(c.y)); ctx.rotate(Math.sin(c.g) * 0.35); ctx.drawImage(red9(52, 40), -26, -20); ctx.restore(); }
    }
    if (this.qte) this.dibujarMomento();
    if (this.niebla) { ctx.fillStyle = `rgba(232,240,250,${this.niebla * 0.75})`; ctx.fillRect(0, 0, W, H); ctx.fillStyle = `rgba(255,255,255,${this.niebla * 0.5})`; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(((i * 71 - T * 14) % 420 + 420) % 420 - 50, 30 + (i * 47) % 140, 60, 16, 0, 0, 7); ctx.fill(); } }
    this.hud();
  },
  dibujarTula() {
    let x = this.x, y = this.y, ang = lim9(this.vy * 0.002, -0.2, 0.2) + Math.sin(T * 4) * 0.02, a = this.acc, solo = false;
    if (a) { const k = Math.sin(a.t * Math.PI); if (a.tipo === 'red') { y += (MAR9 - 34 - y) * k; ang = (a.t - 0.5) * 0.9; } if (a.tipo === 'ancla') y += (156 - y) * k; if (a.tipo === 'remolino') { ang = a.t * 6.28; solo = true; } if (a.tipo === 'cardumen') { x += k * 40; for (let i = 0; i < 12; i++) pez9(x - 46 - (i % 4) * 11, y - 12 + (i % 5) * 8, i % 4, false, Math.floor(T * 12 + i) % 2); } }
    if (this.fase === 'atrapados') y -= 6 + Math.sin(T * 12) * 3;
    if (this.inv > 0 && !a && this.fase === 'juego' && Math.floor(this.inv * 10) % 3 === 0) return;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(ang);
    // la tripulación, bien agarrada al caparazón
    const g = (im, w, h, px, py) => { if (im) ctx.drawImage(im, 0, 0, w, h, px, py + Math.round(Math.sin(T * 7 + px) * 0.8), w, h); };
    const f = Math.floor(T * (a ? 12 : 7)) % 4;   // DY: los cuadros vienen a distinta altura; así el caparazón queda parejo y nadie se despega
    ctx.drawImage(IMG.u_tula, f * 100, 0, 100, 56, -50, -28 + [-6, 7, -3, 4][f], 100, 56);
    g(IMG.chip, 21, 49, -46, -51); g(IMG.nico, 18, 31, -33, -37); g(IMG.mia, 17, 25, -22, -32); g(IMG.iony, 15, 25, -12, -32); g(IMG.caro, 16, 25, -3, -31); g(cataCuerpo(), 16, 24, 8, -29);
    if (y > MAR9 + 22) { ctx.fillStyle = 'rgba(210,245,255,0.16)'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-12, -26, 42, 27, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(-42, -40, 3, 5); }   // van adentro de una burbuja
    ctx.restore();
    if (this.fase === 'atrapados') redGrande9(x - 54, y - 50);
  },
  dibujarMomento() {
    const q = this.qte, k = q.t / q.dur, x = this.x + 60 + k * 230;
    if (q.tipo === 'red') redGrande9(x - 36, 88);
    if (q.tipo === 'ancla' && IMG.u_ancla_grande) ctx.drawImage(IMG.u_ancla_grande, Math.round(this.x - 56), Math.round(-108 + (1 - k) * 78));
    if (q.tipo === 'remolino') { ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.strokeStyle = i % 2 ? '#ffffff' : '#9adcf0'; ctx.beginPath(); ctx.ellipse(x, 104 + i * 18, 40 - i * 9, 9 - i, 0, T * 9 + i, T * 9 + i + 4.6); ctx.stroke(); } ctx.lineWidth = 1; }
    if (q.tipo === 'cardumen') for (let i = 0; i < 14; i++) pez9(this.x - 60 - k * 160 - (i % 5) * 13, 100 + (i * 17) % 60, i % 4, false, Math.floor(T * 9 + i) % 2);
    const b = BOTONES[q.b], cy = 46, r = 20; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(160, cy, r + 4 + Math.max(0, k) * 20, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = '#28180f'; ctx.beginPath(); ctx.arc(160, cy, r + 3, 0, 7); ctx.fill(); ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(160, cy, r, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(154, cy - 7, 7, 0, 7); ctx.fill(); drawTextCenter(b.letra, 160, cy - 7, '#fff', 2, '#28180f');
    ctx.fillStyle = 'rgba(40,24,15,0.85)'; ctx.beginPath(); ctx.arc(226, cy, 23, 0, 7); ctx.fill(); [[0, 13], [13, 0], [-13, 0], [0, -13]].forEach(([dx, dy], i) => { const on = i === q.b; ctx.fillStyle = on ? BOTONES[i].c : '#7a6a5e'; ctx.beginPath(); ctx.arc(226 + dx, cy + dy, on ? 8 + (Math.floor(T * 6) % 2) : 5, 0, 7); ctx.fill(); });   // dónde está ese botón en el joystick
    const tx = q.mal ? `¡Ese no! Es ${b.letra}, el ${b.k}` : QTE9[q.tipo]; panel(40, 160, 240, 15, 'rgba(40,20,10,0.9)', b.c); drawTextCenter(tx, 160, 164, '#fff');
  },
  hud() {
    if (this.fase !== 'intro') {
      panel(4, 4, 92, 13, 'rgba(40,20,10,0.8)', '#ffd23f'); drawText('Enredos', 7, 7, '#fff'); for (let i = 0; i < 4; i++) { ctx.fillStyle = i < this.enr ? '#ff7a5a' : '#6a5a4a'; ctx.fillRect(66 + i * 7, 7, 5, 7); }
      const pr = (this.tramo + (this.fase === 'fin' ? 1 : lim9(this.tt / TRAMOS9[this.tramo].dur, 0, 1))) / 3; panel(W - 90, 4, 86, 13, 'rgba(40,20,10,0.8)', '#ffd23f'); ctx.fillStyle = '#8a7a6a'; ctx.fillRect(W - 84, 10, 74, 2); ctx.fillStyle = '#e8f0ff'; ctx.fillRect(W - 14, 7, 7, 7); ctx.fillStyle = '#fff'; ctx.fillRect(W - 84 + 24, 8, 1, 6); ctx.fillRect(W - 84 + 48, 8, 1, 6); ctx.fillStyle = '#3cb44b'; ctx.fillRect(W - 86 + Math.round(pr * 72), 7, 5, 7);
      if (!this.qte) drawText('Perlitas ' + this.perl, W - 5 - textWidth('Perlitas ' + this.perl), 20, '#fff', 1, '#28180f');
    }
    if (this.cartel && !this.qte) { const L = wrapLines(this.cartel.txt, 34), h = L.length * 11 + 5; panel(16, H - h - 3, 288, h, 'rgba(40,20,10,0.88)', '#ffd23f'); L.forEach((l, i) => drawTextCenter(l, 160, H - h + i * 11, '#ffd23f')); }
    if (this.fase === 'intro') { panel(24, 26, 272, 124, 'rgba(40,20,10,0.94)', '#ffd23f'); drawTextCenter('¡A escapar con Tula!', 160, 33, '#ffd23f'); ['Mové a Tula con la palanca:', 'esquivá anclas, redes y rocas.', 'Con A pega un envión.', 'Las perlitas la desenredan.', 'Si ves un botón de color,', '¡apretalo antes de que se cierre!'].forEach((s, i) => drawTextCenter(s, 160, 46 + i * 11, '#fff')); BOTONES.forEach((b, i) => boton9(b, 100 + i * 40, 122, 8)); if (Math.floor(T * 2) % 2) drawTextCenter('Apretá A para empezar', 160, 137, '#ffd23f'); }
    if (this.fase === 'entre') { panel(70, 60, 180, 32, 'rgba(40,20,10,0.92)', '#ffd23f'); drawTextCenter('¡Muy bien!', 160, 66, '#9dffa0'); drawTextCenter(`Tramo ${this.tramo + 1} de 3`, 160, 78, '#fff'); }
    if (this.fase === 'atrapados') { panel(14, 130, 292, 42, 'rgba(40,20,10,0.92)', '#ffd23f'); drawTextCenter('¡Quedamos enredados!', 160, 135, '#fff'); drawTextCenter('Mr. Chip rompe la red de un tirón.', 160, 147, '#fff'); drawTextCenter('¡Probemos este tramo otra vez!', 160, 159, '#ffd23f'); }
    if (this.fase === 'fin') { panel(24, 134, 272, 32, 'rgba(40,20,10,0.92)', '#ffd23f'); drawTextCenter(this.tf < 2.6 ? '¡Nos metimos en la niebla!' : 'Capitán: "¿Eh? ¿Dónde están?"', 160, 139, '#ffd23f'); drawTextCenter(this.tf < 2.6 ? 'Shhh... silencio todos.' : '¡Lo perdimos!', 160, 152, '#fff'); }
    if (this.pausa) { ctx.fillStyle = 'rgba(0,10,30,0.55)'; ctx.fillRect(0, 0, W, H); panel(60, 60, 200, 54, 'rgba(40,20,10,0.95)', '#ffd23f'); drawTextCenter('Pausa', 160, 66, '#ffd23f'); ['Seguir', 'Salir al mapa'].forEach((o, i) => drawTextCenter((i === this.pausa.i ? '> ' : '  ') + o + (i === this.pausa.i ? ' <' : '  '), 160, 82 + i * 13, i === this.pausa.i ? '#ffd23f' : '#fff')); }
  },
};

// ================= ESCENAS DE COSTADO =================
const tripu9 = () => [{ id: 'nico', x: 72, dir: 1 }, { id: 'iony', x: 138, dir: 1 }, { id: 'caro', x: 180, dir: -1 }, { id: 'mia', x: 202, dir: 1 }, { id: 'chip', x: 112, dir: 1, capa: -1 }, { id: 'coco', x: 222, y: 0, dir: -1 }];
const COSAS_BOMBA9 = ['caracolita', 'pezglobo', 'medusita'];
const cuantas9 = () => COSAS_BOMBA9.filter(tiene).length;
ESC.ucubierta = {
  fondo: 'cubierta', piso: 170, inicio: 60, musica: 'historieta',
  actores: () => [{ id: 'nico', x: 150, dir: -1 }, { id: 'caro', x: 180, dir: -1 }, { id: 'chip', x: 215, dir: -1 }, { id: 'mia', x: 248, dir: -1 }, { id: 'iony', x: 272, dir: -1 }, { id: 'coco', x: 87, y: 23, capa: 1 }],
  entrar: function* () {
    if (F('intro9')) { yield IR('ucaparazon', 40); return; }
    yield ESPERA(0.5);
    yield D('caro', 'contento', 'Los fragmentos apuntan acá. ¡Pero esta isla ayer estaba en otro lado!');
    yield D('mia', 'riendo', '¡Porque no es una isla! ¡Es Tula, la tortuga gigante!');
    yield D('cata', 'riendo', '¡Tula! ¡Mi amiga! ¡Hace un montón que no la veo!');
    yield D('chip', 'sorprendido', 'Che... ¿y por qué está tan triste?');
    setF('intro9'); setF('intro'); yield CARTEL('El Estrella del Mar llega a la Isla Tortuga...', 2.8); yield IR('ucaparazon', 40);
  },
};
ASSETS_CAP.push(['u_tula_cabeza_triste', 'assets/c9/tula_cabeza_triste.png']);
const cabezas9 = {};
function cabezaTula9(triste) {   // Tula asomando la cabeza, dada vuelta para mirar a los chicos
  const k = triste ? 't' : 'c'; if (cabezas9[k]) return cabezas9[k]; const im = IMG.u_tula_cabeza; if (!im) return null;
  if (triste && IMG.u_tula_cabeza_triste) { const [c2, z] = lienzo9(132, 80); z.save(); z.translate(132, 0); z.scale(-1, 1); z.drawImage(IMG.u_tula_cabeza_triste, 0, 0); z.restore(); return (cabezas9[k] = c2); }
  const [c, x] = lienzo9(132, 80); x.save(); x.translate(132, 0); x.scale(-1, 1); x.drawImage(im, 0, 0); x.restore();
  x.clearRect(56, 63, 34, 17); { const G = x.createLinearGradient(0, 60, 0, 80); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = G; x.fillRect(86, 60, 46, 20); x.globalCompositeOperation = 'source-over'; }   // la aleta se pierde en el agua, sin corte recto
  if (triste) { x.fillStyle = '#1e3320'; x.fillRect(25, 13, 5, 2); x.fillRect(29, 11, 6, 2); x.fillRect(34, 9, 6, 2); x.fillStyle = '#5ab4e0'; x.fillRect(29, 32, 5, 8); x.fillRect(30, 30, 3, 11); x.fillStyle = '#bfeeff'; x.fillRect(30, 33, 3, 5); x.fillStyle = '#fff'; x.fillRect(30, 33, 1, 3); }
  return (cabezas9[k] = c);
}
const charlas9 = {
  nico: function* () {
    if (!F('idea9')) return;
    if (!tiene('pasta') && !F('fin9')) { yield D('nico', 'riendo', '¡Pasta riquísima con salsa y muchísimo queso! Hasta a mí me dan ganas de nadar.'); dar('pasta'); yield PREMIO('pasta'); yield D('nico', 'contento', 'Untala bien por toda la soga. ¡A los peces les va a encantar!'); return; }
    yield D('nico', 'riendo', F('fin9') ? '¡Hice pasta para festejar! Y sobró para los peces.' : F('soga93') ? 'Los peces piden la receta. ¡Es un secreto de chef!' : 'La olla no se acaba nunca. ¡Untá todo lo que quieras!');
  },
  mia: function* () {
    if (F('soga91') && !F('soga92')) { yield D('mia', 'contento', 'En el bosque hay tres grupitos de peces durmiendo. ¡Despertalos con la caracola!'); setF('mia9'); return; }
    if (F('lista9') && !F('bomba9') && cuantas9() < 3) { yield D('mia', 'contento', !tiene('pezglobo') ? 'El pez globo es un gruñón, pero en el fondo es bueno. Si se asusta, se infla y flota. ¡Yo lo espero arriba!' : !tiene('medusita') ? 'La medusa brillante es tímida. Si bailás pegadita a ella, se hace amiga.' : 'Las almejas son unas traviesas: les encanta jugar a las escondidas.'); return; }
    yield D('mia', 'riendo', F('fin9') ? '¡Tula dice que somos la mejor carga que llevó en su vida!' : 'Los peces dicen que tienen hambre. ¡Mucha hambre!');
  },
  iony: function* () {
    if (F('cadena9') && !F('lista9')) { yield* listaIony9(); return; }
    if (F('soga92') && !F('soga93')) { if (!F('casco9')) { yield D('iony', 'riendo', '¡Tomá! Le puse una lucecita a tu pañuelo. Allá abajo está más oscuro que un bolsillo.'); setF('casco9'); SFX.gorro(); yield D('iony', 'contento', 'Y si tocás la caracola, su sonido ilumina todo un ratito.'); } else yield D('iony', 'contento', '¿Funciona la lucecita? ¡Es resistente al agua!'); return; }
    if (F('lista9') && !F('bomba9')) { if (cuantas9() === 3) { yield* armarBomba9(); return; } yield D('iony', 'contento', 'Para la bomba de burbujas me falta: ' + COSAS_BOMBA9.filter(i => !tiene(i)).map(i => ({ caracolita: 'una caracola vacía', pezglobo: 'el pez globo', medusita: 'la medusa que brilla' }[i])).join(', ') + '.'); return; }
    yield D('iony', 'riendo', F('fin9') ? '¡La bomba de burbujas fue mi mejor invento! Bueno, hasta mañana.' : F('bomba9') ? '¡Poné la bomba en la cadena, prendela con la caracola y alejate!' : 'Estoy pensando un invento con burbujas. ¡Muchas burbujas!');
  },
  caro: function* () { yield D('caro', 'contento', F('fin9') ? '¿Cómo hago el mapa de una isla que se mueve? ¡Le dibujo aletas!' : 'Hice un mapa del fondo del mar: ' + (F('soga93') ? 'el ancla está abajo de todo, justo en el medio.' : F('soga92') ? 'en la fosa hay dos bajadas, una a cada lado.' : F('soga91') ? 'en el bosque de algas hay corrientes que te llevan para arriba.' : 'el arrecife es bajito, y la soga está a la derecha.') + ' Seguí la flechita dorada.'); },
  chip: function* () { yield D('chip', F('fin9') ? 'riendo' : 'sorprendido', F('fin9') ? '¡Rompí las redes de un tirón! ¿Vieron qué fuerte?' : '¿Al agua? Yo... eh... mejor cuido la olla. Alguien tiene que cuidar la olla.'); },
  coco: function* () { yield* pistaCoco(true); },
  tula: function* () { yield D('tula', F('libre9') ? 'riendo' : F('soga91') ? 'contento' : 'triste', F('fin9') ? '¡Qué lindo es nadar! Gracias, Cata.' : F('soga93') ? 'Solo me queda la cadena. ¡Ya casi puedo nadar!' : F('soga92') ? '¡Ya muevo dos aletas! Me hacen cosquillas tus peces.' : F('soga91') ? '¡Una soga menos! Ya puedo mover una aletita.' : 'No me puedo mover, Cata. Extraño nadar.'); },
};
function* listaIony9() {
  yield D('cata', 'contento', 'Iony, es una cadena de metal. ¡Los peces casi se quedan sin dientes!');
  yield D('iony', 'riendo', '¡Entonces necesitamos... una BOMBA DE BURBUJAS! Hace ¡PUM! y sale espuma. No lastima a nadie.');
  yield D('iony', 'contento', 'Me faltan tres cosas: una caracola vacía, un pez globo que sople y una medusa brillante.');
  yield D('mia', 'contento', '¡Yo sé dónde están! La caracola está en el arrecife.'); yield D('mia', 'riendo', 'El pez globo, en el bosque de algas. ¡Y la medusa, en la fosa oscura!');
  setF('lista9'); yield D('narrador', '', 'Zambullite y elegí a dónde ir. ¡En el orden que quieras!');
}
function* armarBomba9() {
  yield D('iony', 'riendo', '¡Están las tres cosas! A ver... la caracola acá, el pez globo sopla por acá...');
  yield D('narrador', '', 'Pfff, pfff, pfff... El pez globo sopla dentro de la caracola: "¡Hmpf! ¡Miren qué burbujas hago!"');
  for (let i = 0; i < 6; i++) { pop9(400 + i * 90); yield ESPERA(0.15); }
  COSAS_BOMBA9.forEach(sacar); dar('bombaburbuja'); setF('bomba9'); yield PREMIO('bombaburbuja');
  yield D('iony', 'contento', 'Ponela en la cadena, tocá la caracola y se prende. ¡Y ahí nadá lejos!');
}
function* bucear9(zona, modo) { ACT.coco && (ACT.coco.dir = 1); noise(now(), 0.3, 0.1, 600); go('buceo9', { zona, modo }); yield ESPERA(2); }
function* zambullirse9() {
  if (F('fin9')) { const r = yield ELIGE(['Nadar en el arrecife', 'Nadar en el bosque de algas', 'Nadar en la fosa oscura', 'Todavía no']); if (r < 3) yield* bucear9(r + 1, 'paseo'); return; }
  if (!tiene('pasta')) { yield D('cata', 'contento', 'Antes de tirarme al agua, le pido la pasta a Nico.'); return; }
  if (F('bomba9')) { yield D('cata', 'contento', '¡A poner la bomba en la cadena! ¿Vamos?'); if ((yield ELIGE(['¡Al agua!', 'Todavía no'])) === 0) yield* bucear9(4, 'bomba'); return; }
  if (F('lista9')) {
    const L = [['caracolita', 1, 'caracola', 'Arrecife: la caracola vacía'], ['pezglobo', 2, 'globo', 'Bosque de algas: el pez globo'], ['medusita', 3, 'medusa', 'Fosa oscura: la medusa']].filter(q => !tiene(q[0]));
    if (!L.length) { yield D('cata', 'contento', '¡Ya tengo las tres cosas! Se las llevo a Iony.'); return; }
    const r = yield ELIGE(L.map(q => q[3]).concat(['Todavía no'])); if (r < L.length) yield* bucear9(L[r][1], L[r][2]); return;
  }
  if (F('cadena9')) { yield D('cata', 'contento', 'Primero le cuento a Iony lo de la cadena.'); return; }
  const n = !F('soga91') ? 1 : !F('soga92') ? 2 : !F('soga93') ? 3 : 4;
  if (n === 2 && !F('mia9')) { yield D('cata', 'contento', 'Mia sabe dónde están los peces de acá abajo. Le pregunto a Mia.'); return; }
  if (n === 3 && !F('casco9')) { yield D('cata', 'contento', 'Está muy oscuro allá abajo. Seguro que Iony tiene alguna idea.'); return; }
  yield D('cata', 'contento', ['', 'Abajo está el arrecife, con la primera soga.', 'Ahora, el bosque de algas. Es más hondo.', 'La fosa oscura. ¡Con cuidado!', 'Abajo de todo está la cadena.'][n]);
  if ((yield ELIGE(['¡Al agua!', 'Todavía no'])) === 0) yield* bucear9(n, n === 4 ? 'cadena' : 'soga');
}
ESC.ucaparazon = {
  fondo: 'u_caparazon', piso: 166, inicio: 40, xmin: 10, xmax: 286, musica: () => F('fin9') ? 'fiesta' : 'tortuga', actores: tripu9,
  nada: ['Pasto, flores... ¡y abajo, una tortuga!', 'El caparazón de Tula es más grande que una plaza.'],
  update(dt) { this.t = (this.t || 0) + dt; if (this.barco) this.barco.x += (this.barco.a - this.barco.x) * Math.min(1, dt * 1.4); },
  dibujarFondo() {
    if (this.barco && IMG.u_barco) { ctx.fillStyle = 'rgba(30,24,60,0.4)'; ctx.fillRect(0, 0, W, H); ctx.drawImage(IMG.u_barco, Math.round(this.barco.x), Math.round(8 + Math.sin(T * 1.5) * 3)); }
    { const c = cabezaTula9(!F('soga91')); if (c) ctx.drawImage(c, 214, Math.round(74 + Math.sin(T * 1.3) * 1.5)); }
    // la olla de Nico
    ctx.fillStyle = Math.floor(T * 6) % 2 ? '#ffb03a' : '#ff7a2a'; ctx.fillRect(86, 160, 3, 5); ctx.fillRect(91, 158, 3, 7); ctx.fillRect(96, 160, 3, 5); ctx.fillStyle = '#28180f'; ctx.fillRect(82, 145, 21, 14); ctx.fillStyle = '#7a8498'; ctx.fillRect(83, 146, 19, 12); ctx.fillStyle = '#a8b4c8'; ctx.fillRect(84, 147, 3, 9); ctx.fillStyle = '#ffdc78'; ctx.fillRect(84, 142, 17, 4); ctx.fillStyle = '#e8463a'; ctx.fillRect(90, 141, 4, 3); ctx.fillStyle = 'rgba(255,255,255,0.6)'; for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(87 + i * 5 + Math.sin(T * 2 + i) * 2), Math.round(138 - ((T * 9 + i * 6) % 16)), 2, 2);
    // la mesa de Iony
    ctx.fillStyle = '#28180f'; ctx.fillRect(147, 147, 24, 5); ctx.fillStyle = '#b07a44'; ctx.fillRect(148, 148, 22, 3); ctx.fillStyle = '#7a5028'; ctx.fillRect(149, 152, 3, 14); ctx.fillRect(166, 152, 3, 14); ctx.fillStyle = '#5ac8f0'; ctx.fillRect(151, 141, 5, 6); ctx.fillStyle = '#e8f8ff'; ctx.fillRect(152, 142, 1, 3); ctx.fillStyle = '#e8463a'; ctx.fillRect(160, 143, 7, 4); ctx.fillStyle = '#ffd23f'; ctx.fillRect(163, 140, 2, 3);
    if (F('lista9') && !F('bomba9')) COSAS_BOMBA9.filter(tiene).forEach((id, i) => dibujarIcono(id, 148 + i * 9, 134));
    // el trampolín
    ctx.fillStyle = '#7a5028'; ctx.fillRect(238, 158, 3, 9); ctx.fillStyle = '#28180f'; ctx.fillRect(232, 155, 36, 4); ctx.fillStyle = '#f0c070'; ctx.fillRect(233, 156, 34, 2);
    if (this.nube) { ctx.fillStyle = '#6a6e92'; const a = ACT.tormenta; if (a) for (const [dx, dy, r] of [[-14, 0, 8], [0, 3, 10], [14, 0, 8]]) { ctx.beginPath(); ctx.arc(a.x + dx, piso() - a.y + dy + 4, r, 0, 7); ctx.fill(); } }
  },
  entrar: function* () {
    const S = ESC.ucaparazon; if (!F('capitan9') || F('escape9')) { S.barco = null; S.nube = false; }
    if (E.f.persec9 && !F('escape9')) { go('persecucion9'); yield ESPERA(2); return; }
    if (E.f.buc9) { go('buceo9', E.f.buc9); yield ESPERA(2); return; }
    if (!F('idea9')) { yield* llegadaTula9(); return; }
    if (F('escape9') && !F('fin9')) { yield* finalCap9(); return; }
    if (F('libre9') && !F('fin9')) { yield* apareceTormenta9(); return; }
    if (F('soga91') && !F('festejo91')) { setF('festejo91'); yield D('tula', 'riendo', '¡Una soga menos! ¡Puedo mover una aletita! Ji, ji, tus peces me hicieron cosquillas.'); yield D('mia', 'contento', 'La segunda está en el bosque de algas. Vení, que te cuento cómo son los peces de ahí.'); return; }
    if (F('soga92') && !F('festejo92')) { setF('festejo92'); yield D('tula', 'riendo', '¡Dos aletas! ¡Miren cómo saludo!'); yield D('iony', 'contento', 'La última soga está en la fosa oscura. Hablá conmigo: ¡tengo un invento!'); return; }
    if (F('soga93') && !F('festejo93')) { setF('festejo93'); yield D('tula', 'contento', '¡Chau, sogas! Solo queda algo frío y pesado, abajo de todo.'); yield D('caro', 'contento', 'Según mi mapa, es el ancla gigante. ¡Bajá a mirar, Cata!'); return; }
    if (F('cadena9') && !F('lista9')) { yield* listaIony9(); return; }
    if (F('lista9') && !F('bomba9') && cuantas9() === 3) yield* armarBomba9();
  },
  llamar: Object.fromEntries(['nico', 'mia', 'iony', 'caro', 'chip'].map(k => [k, () => charlas9[k]()])),
  cosas: [
    { id: 'bote', n: 'Barco', x: 20, y: 136, a: function* () { yield IR('ucamarote', 92); } },
    { id: 'nico', act: 'nico', n: 'Nico', y: 124, a: () => charlas9.nico() }, { id: 'chip', act: 'chip', n: 'Mr. Chip', y: 110, a: () => charlas9.chip() },
    { id: 'iony', act: 'iony', n: 'Iony', y: 128, a: () => charlas9.iony() }, { id: 'caro', act: 'caro', n: 'Caro', y: 128, a: () => charlas9.caro() }, { id: 'mia', act: 'mia', n: 'Mia', y: 128, a: () => charlas9.mia() },
    { id: 'agua', n: 'Zambullirse', x: 250, y: 140, a: () => zambullirse9() },
    { id: 'tula', n: 'Tula', x: 278, y: 92, a: () => charlas9.tula() },
  ],
};
function* llegadaTula9() {
  yield ESPERA(0.4);
  yield D('cata', 'riendo', '¡Tula! ¡Qué alegría verte!');
  yield D('tula', 'triste', 'Hola, Cata... Perdón que no te salude con la aleta. No me puedo mover.');
  yield D('tula', 'triste', 'Un pirata de las nubes me ató con tres sogas y una cadena. Busca algo que brilla acá abajo.');
  yield D('caro', 'sorprendido', '¡El fragmento de la brújula!');
  yield D('chip', 'triste', 'Esas sogas son más gruesas que yo. ¡No las puedo romper!');
  yield D('cata', 'contento', 'A ver, pensemos... ¿Se acuerdan de Pinocho? Cuando era un burro y cayó al mar...');
  yield D('cata', 'riendo', '¡Los peces se comieron la parte de burro y dejaron la madera! ¿Y si los peces se comen las sogas?');
  yield D('mia', 'contento', 'Pero a los peces no les gustan esas algas. Son amargas.');
  yield D('nico', 'riendo', '¡Las untamos con mi pasta riquísima! ¡Nadie le dice que no a mi pasta!');
  setF('idea9'); yield D('narrador', '', 'Pedile la pasta a Nico y después andá al trampolín para zambullirte.');
}
function* apareceTormenta9() {
  const S = ESC.ucaparazon;
  if (!F('capitan9')) {
    yield D('tula', 'riendo', '¡Soy libre! ¡Gracias, amigos! Y mirá, Cata: junté esto que brillaba en el fondo...');
    playSong('jefe'); for (let i = 0; i < 3; i++) { noise(now(), 0.4, 0.15, 90); yield ESPERA(0.35); }
    S.barco = { x: -160, a: 28 }; yield ESPERA(2.2);
    yield D('chip', 'sorprendido', '¡Un barco que VUELA! ¡Yo sabía que no tenía que mirar para arriba!');
    ACT.tormenta = mkAct({ id: 'tormenta', x: 178, y: 130, dir: 1, sinSombra: true, capa: 2 }); S.nube = true; yield SUBE('tormenta', 58, 50); setF('capitan9');
  } else { S.barco = { x: 28, a: 28 }; S.nube = true; ACT.tormenta = mkAct({ id: 'tormenta', x: 178, y: 58, dir: 1, sinSombra: true, capa: 2 }); }
  const a = ACT.tormenta; cata.x = 226; cata.dir = -1;
  yield D('tormenta', 'enojado', '¡RAYOS Y TRUENOS! ¿Quién soltó a mi tortuga?');
  yield D('cata', 'sorprendido', '¡Es el Capitán Tormenta! ¡El de las estrellas!');
  a.anim = 'enojado'; yield D('tormenta', 'enojado', '¡El mismo! Y vos tenés mi brújula. Con ella completa, ¡TODOS los mares van a ser míos!');
  yield D('cata', 'enojado', '¡No es tuya! ¿Dónde está mi papá?');
  yield D('tormenta', 'contento', 'En mi barco. Está sano y come galletitas. ¡Dame la brújula y te lo devuelvo!');
  yield D('cata', 'triste', 'Papá...'); yield D('cata', 'enojado', '¡Lo voy a rescatar yo, y sin darte nada!');
  a.anim = 'enojado'; yield D('tormenta', 'enojado', '¿Ah, sí? ¡Entonces me los llevo a todos! ¡Anclas! ¡Redes!');
  yield D('tula', 'contento', '¡Agárrense fuerte de mi caparazón! ¡Hace mucho que no nado rápido!');
  E.f.persec9 = E.f.persec9 || 1; guardarAv(); go('persecucion9'); yield ESPERA(2);
}
function* finalCap9() {
  yield ESPERA(0.4);
  yield D('chip', 'contento', '¿Ya se fue? ¿Puedo abrir los ojos?');
  yield D('caro', 'riendo', '¡Lo perdimos en la niebla! ¡Tula, nadás más rápido que un delfín!');
  yield D('tula', 'riendo', '¡Y ustedes son la tripulación más valiente del mar!'); yield D('tula', 'contento', 'Cata, esto es tuyo. Lo guardé debajo de la lengua. ¡Perdón por la baba!');
  sacar('brujula8'); sacar('pasta'); dar('brujula9'); yield PREMIO('brujula9');
  yield D('cata', 'riendo', '¡El noveno fragmento! ¡Falta uno solo!');
  yield D('tula', 'contento', E.f.perlas9 > 5 ? `Y con las ${E.f.perlas9} perlitas que juntamos nadando, te hice un regalo.` : 'Y con las perlitas del mar te hice un regalo.');
  ganarAcc('perlitas'); yield PREMIO('perlitas', true);
  yield D('cata', 'triste', 'Papá está allá arriba, en ese barco...');
  yield D('mia', 'contento', 'Y nosotros vamos a ir a buscarlo. Todos juntos.');
  yield D('cata', 'riendo', '¡A las nubes, tripulación!');
  setF('fin9'); playSong('fiesta'); yield CARTEL('Fin del Capítulo 9', 3);
  yield CARTEL(`Ropa encontrada: ${E.acc.length} de ${TOTAL_ROPA}. ¡Probátela en el espejo del barco!`, 4);
  E.esc = 'ucamarote'; E.x = 150; guardarAv(); go('avMapa'); yield ESPERA(2);
}
ESC.ucamarote = {
  fondo: 'camarote', piso: 168, inicio: 92, xmin: 8, xmax: 312, adentro: true, musica: 'historieta',
  cosas: [
    { id: 'escalera', n: 'Escalera', x: 86, y: 108, a: function* () { yield IR('ucaparazon', 40); } },
    { id: 'baul', n: 'Baúl', x: 158, y: 134, a: ['Ropa, ropa y más ropa. ¡Y una patita de rana!'] },
    { id: 'espejo', n: 'Espejo', x: 302, y: 110, a: function* () { yield D('cata', 'riendo', '¡A ver qué me pongo hoy!'); go('vestidor'); yield ESPERA(1); } },
  ],
};

// ---------- Pistas de Coco y libreta ----------
const CAP9_PISTA = () => {
  if (!F('idea9') || F('fin9')) return null; const u = 'ucaparazon', al = 'En el trampolín, a la derecha, apretá A para zambullirte.';
  if (!tiene('pasta')) return { k: 'pasta', esc: u, p: ['Nico está al lado de la olla. ¡Pedile la pasta!'] };
  if (!F('soga91')) return { k: 's1', esc: u, p: [al, 'Mantené A y nadá a lo largo de la soga para untarla.', 'Con toda la soga untada, tocá la caracola (Y) y vienen los peces.'] };
  if (!F('soga92')) return { k: 's2', esc: u, p: [F('mia9') ? al : 'Hablá con Mia: ella conoce a los peces.', 'Despertá a los tres grupitos con la caracola (Y), y después untá la soga.'] };
  if (!F('soga93')) return { k: 's3', esc: u, p: [F('casco9') ? al : '¡Qué oscuro está abajo! Hablá con Iony.', 'La caracola ilumina la fosa. ¡Y abre almejas con aire!'] };
  if (!F('cadena9')) return { k: 'cad', esc: u, p: ['Bajá a mirar el ancla gigante desde el trampolín.'] };
  if (!F('lista9')) return { k: 'lista', esc: u, p: ['Hablá con Iony, la inventora.'] };
  if (!F('bomba9')) return cuantas9() === 3 ? { k: 'arma', esc: u, p: ['¡Llevale las tres cosas a Iony!'] } : { k: 'tres' + cuantas9(), esc: u, p: ['Zambullite y elegí a dónde ir.', !tiene('pezglobo') ? 'Al pez globo asustalo con la caracola, y empujalo hasta arriba.' : !tiene('medusita') ? 'Nadá pegadita a la medusa hasta llenar el círculo.' : 'Mirá bien en qué almeja queda la caracola.'] };
  if (!F('libre9')) return { k: 'bomba', esc: u, p: ['Llevá la bomba a la cadena, abajo de todo.', 'Con A la ponés, con Y la prendés. ¡Y a nadar lejos!'] };
  return null;
};
const CAP9_LIBRETA = () => [
  [tiene('pasta') || F('fin9'), 'Pedirle la pasta a Nico'],
  [F('soga93'), `Que los peces se coman las sogas (${[1, 2, 3].filter(i => F('soga9' + i)).length}/3)`],
  F('soga93') ? [F('cadena9'), 'Mirar qué hay abajo de todo'] : null,
  F('lista9') ? [F('bomba9'), `Juntar las cosas para la bomba (${F('bomba9') ? 3 : cuantas9()}/3)`] : null,
  F('bomba9') ? [F('libre9'), 'Poner la bomba en la cadena'] : null,
  F('libre9') ? [F('escape9'), 'Escapar del Capitán Tormenta'] : null,
];
const llama9 = (id, cara, txt) => () => (function* () { yield LLAMA(id); yield D(id, cara, txt); yield SEVA(id); })();
CAPS[9] = { PISTA: CAP9_PISTA, TOCAR: (m) => (m === 'cuna' && E.esc === 'ucaparazon' ? (function* () { yield D('tula', 'contento', 'Mmm... qué linda canción. Me la cantaba mi mamá tortuga, hace doscientos años.'); })() : null), TRIPU_NO: null, LIBRETA: CAP9_LIBRETA, LUGARES: [], MAPA: 'c5_mapa', TOTAL: 22,
  LLAMAR: { chip: llama9('chip', 'contento', '¡Acá en el barco sí que estoy tranquilo! Sequito.') } };
