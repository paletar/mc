'use strict';
// ================= CAPÍTULO 10: LA ISLA DE LAS NUBES (FINAL DEL JUEGO) =================
// Arriba de todo está el barco volador del Capitán Tormenta, con Papá encerrado. Cata guía a los Nimbitos (nubecitas
// distraídas) por 5 caminos de nubes al estilo Lemmings. Ellos le pasan a escondidas la décima pieza, la brújula completa
// se encastra con la caracola y forma la Llave de los Mares. Después, la persecución con Papá al timón, y la fiesta.
//   SCENES.nubes10       = los niveles de los Nimbitos
//   SCENES.persecucion10 = la carrera por el cielo
// ---------- Imágenes: si el dibujo definitivo cambia de medida, se toca SOLO esta tabla ----------
const HOJAS10 = {          // nombre: [archivo, ancho del cuadro, alto, cuadros]
  n_cielo: ['cielo', 320, 180, 1], n_tiles: ['tiles', 16, 16, 4], n_muneco: ['muneco', 18, 22, 8], n_entrada: ['entrada', 30, 32, 1],
  n_salida: ['salida', 34, 36, 1], n_llave: ['llave', 28, 28, 1], n_celda: ['celda', 60, 72, 2], n_barco: ['barco', 100, 90, 2],
  n_barco_lado: ['barco_lado', 130, 90, 1], n_pirata: ['pirata_atras', 100, 90, 4], n_tormenta: ['tormenta', 48, 32, 1], n_rayo: ['rayo', 18, 60, 1],
  n_burbuja: ['burbuja', 14, 14, 1], n_estrellita: ['estrellita', 12, 12, 1], n_sombrero: ['sombrero', 26, 20, 1],
  n_capitan_prov: ['capitan_prov', 34, 44, 4], n_pirata_lado: ['pirata_lado_prov', 140, 84, 1],
};
for (const n in HOJAS10) ASSETS_CAP.push([n, 'assets/c10/' + HOJAS10[n][0] + '.png']);
ASSETS_CAP.push(...['triste', 'contento', 'riendo'].map(c => ['cara_tormentab_' + c, 'assets/caras/tormentab_' + c + '.png']));   // el Capitán sin sombrero
NOMBRES.tormentab = 'Capitán Tormenta'; VOZ.tormentab = 150;
ASSETS_CAP.push(['n_torta', 'assets/c10/torta.png']);
ASSETS_CAP.push(['fondo_n_puerto', 'assets/c10/puerto.png'], ['fondo_n_pirata', 'assets/c10/pirata.png'], ['ico_llave10', 'assets/c10/ico_llave.png'],
  ['c6_tormenta', 'assets/c6/tormenta.png'], ['u_barco', 'assets/c9/barco.png'],
  ...['contento', 'riendo', 'triste'].map(c => ['cara_nimbo_' + c, 'assets/c10/cara_nimbo_' + c + '.png']),
  ...['enojado', 'contento', 'sorprendido'].map(c => ['cara_tormenta_' + c, 'assets/caras/tormenta_' + c + '.png']));
const RAYO10 = [27, 33];   // el dibujo del rayo ocupa solo la parte de abajo de su cuadro: desde qué fila y cuánto
function hoja10(n, f, x, y, k = 1, flip = false) {   // dibuja un cuadro, x = centro, y = apoyo de abajo
  const im = IMG[n]; if (!im) return; const [, fw, fh] = HOJAS10[n], w = Math.max(1, Math.round(fw * k)), h = Math.max(1, Math.round(fh * k));
  if (flip) { ctx.save(); ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); ctx.drawImage(im, f * fw, 0, fw, fh, -w >> 1, Math.round(y - h), w, h); ctx.restore(); }
  else ctx.drawImage(im, f * fw, 0, fw, fh, Math.round(x - w / 2), Math.round(y - h), w, h);
}
const barcoPirata10 = (x, y) => { const im = IMG.u_barco || IMG.n_pirata_lado; if (im) ctx.drawImage(im, 0, 0, 140, 84, Math.round(x - 70), Math.round(y - 84), 140, 84); };

Object.assign(NOMBRE_ESC, { ncubierta: 'Barco', npuerto: 'Puerto de nubes', npirata: 'Barco pirata', nfiesta: 'Casa', ncamarote: 'Barco' });
Object.assign(NOMBRES, { nimbo: 'Nimbo', tormenta: 'Capitán Tormenta' });
Object.assign(VOZ, { nimbo: 1450, tormenta: 140 });
if (!ITEMS.brujula9) ITEMS.brujula9 = { n: 'Nueve fragmentos de brújula', d: 'Ya tengo nueve. ¡Falta uno solo!', icono: ['brujula'] };
Object.assign(ITEMS, {
  brujula10: { n: '¡La brújula completa!', d: 'Las diez piezas juntas. ¡Brilla solita!', icono: ['brujula'] },
  llave10: { n: 'La Llave de los Mares', d: 'La brújula y la caracola, juntas. ¡Abre cualquier cosa!' },
});
SPR.nimbo = { img: 'n_muneco', fw: HOJAS10.n_muneco[1], fh: HOJAS10.n_muneco[2], q: [0], c: [0, 1, 2, 3], fiesta: [7, 0], paraguas: [4], vel: 5 };
SPR.capitan10 = { get img() { return IMG.c6_tormenta ? 'c6_tormenta' : 'n_capitan_prov'; }, fw: 34, fh: 44, q: [0], habla: [1, 0], enojado: [2, 0], rendido: [3], vel: 3 };
// el Capitán sin sombrero (se le voló en la persecución): el cuadro "rendido" con el sombrero borrado
SPR.capitan10sin = { get img() {
  if (!IMG.n_cap_sin && IMG[SPR.capitan10.img]) { const c = document.createElement('canvas'); c.width = 34; c.height = 44; const g = c.getContext('2d'); g.drawImage(IMG[SPR.capitan10.img], 102, 0, 34, 44, 0, 0, 34, 44); g.clearRect(0, 0, 34, 8); g.clearRect(0, 8, 12, 3); IMG.n_cap_sin = c; }
  return 'n_cap_sin'; }, fw: 34, fh: 44, q: [0], habla: [0] };
// Wagner, "La cabalgata de las valkirias" (1870), dominio público: la persecución por el cielo
SONGS.persecucion10 = { e: 0.125, bar: 3, lead: 'square', vol: 0.06, drums: true, respiro: false,
  mel: ['B4:1.5 F#4:0.5 B4:1', 'D5:3', 'B4:3', 'D5:1.5 B4:0.5 D5:1', 'F#5:3', 'D5:3', 'F#5:1.5 D5:0.5 F#5:1', 'A5:3', 'A4:3', 'D5:1.5 A4:0.5 D5:1', 'F#5:3', 'R:3',
        'D5:1.5 A4:0.5 D5:1', 'F#5:3', 'D5:3', 'F#5:1.5 D5:0.5 F#5:1', 'A5:3', 'F#5:3', 'A5:1.5 F#5:0.5 A5:1', 'C#6:3', 'C#5:3', 'F#5:1.5 C#5:0.5 F#5:1', 'A#5:3', 'R:3'],
  ch: [['B2', 'F#3'], ['B2', 'F#3'], ['B2', 'F#3'], ['B2', 'F#3'], ['B2', 'F#3'], ['B2', 'F#3'], ['D3', 'A3'], ['D3', 'A3'], ['A2', 'E3'], ['D3', 'A3'], ['D3', 'A3'], ['D3', 'A3'],
       ['D3', 'A3'], ['D3', 'A3'], ['D3', 'A3'], ['F#2', 'C#3'], ['F#2', 'C#3'], ['F#2', 'C#3'], ['A2', 'E3'], ['A2', 'E3'], ['A2', 'E3'], ['F#2', 'C#3'], ['F#2', 'C#3'], ['F#2', 'C#3']] };

/* =====================================================================
   LOS NIMBITOS (estilo Lemmings)
   Terreno en grilla de 4 px. Los Nimbitos caminan solos; Cata elige una tarea con L1/R1 y la da con A.
   Nadie se lastima: el que se cae al vacío o de muy alto vuelve flotando a la puertita.
   ===================================================================== */
const G10 = 4, GC10 = 80, GF10 = 45;                 // celda, columnas, filas
const NUBE10 = 1, DURA10 = 2;                        // 3 y 4 = las dos mitades de un ladrillito de puente
const SEGURO10 = 60;                                 // px que puede caer sin marearse
const LADRILLOS10 = 14;
const TAREAS10 = {
  puente:   { n: 'Puente',   f: 5, d: 'Arma una escalerita para cruzar los huecos.' },
  paraguas: { n: 'Paraguas', f: 4, d: 'Cae despacito, sin marearse. ¡Le dura para siempre!' },
  frenador: { n: 'Frenador', f: 6, d: 'Se queda quieto y los demás dan la vuelta. Otra A y sigue.' },
  cavador:  { n: 'Cavador',  f: 5, d: 'Hace un pozo en la nube blanca. ¡La gris es muy dura!' },
};
// sol = la solución, paso a paso: sirve para la marca de ayuda y para el bot que prueba los niveles.
// t: tarea, c: columna ideal, v: columnas que también sirven, r: fila del piso, d: hacia dónde camina, tras: paso anterior necesario, todos: cuántos la necesitan
const NIVELES10 = [null,
  { t: 'Los primeros huecos', total: 6, meta: 4, da: { puente: 4 }, nueva: 'puente', guia: true, puerta: [5, 30, 1], salida: [73, 30],
    arma(R) { R(0, 30, 26, 39, 1); R(37, 30, 55, 39, 1); R(64, 30, 79, 39, 1); },
    sol: [{ t: 'puente', c: 23, v: [12, 26], r: 30, d: 1 }, { t: 'puente', c: 52, v: [40, 55], r: 30, d: 1, tras: 0 }] },
  { t: 'La gran bajada', total: 6, meta: 4, da: { paraguas: 6, puente: 4 }, nueva: 'paraguas', guia: true, puerta: [5, 14, 1], salida: [70, 38],
    arma(R) { R(0, 14, 27, 17, 1); R(20, 38, 45, 39, 1); R(55, 38, 79, 39, 1); },
    sol: [{ t: 'paraguas', c: 17, v: [6, 32], r: 14, d: 1, todos: 4 }, { t: 'puente', c: 41, v: [29, 45], r: 38, d: 1 }] },
  { t: '¡Para el otro lado!', total: 7, meta: 5, da: { frenador: 3, puente: 3 }, nueva: 'frenador', guia: true, puerta: [42, 16, 1], salida: [4, 30],
    arma(R) { R(30, 16, 64, 18, 1); R(20, 30, 40, 39, 1); R(0, 30, 10, 39, 1); },
    sol: [{ t: 'frenador', c: 58, v: [46, 64], r: 16, d: 1 }, { t: 'puente', c: 24, v: [20, 29], r: 30, d: -1, tras: 0 }] },
  { t: 'Cucharitas a la obra', total: 7, meta: 5, da: { cavador: 4, puente: 4 }, nueva: 'cavador', guia: true, puerta: [12, 12, 1], salida: [8, 36],
    arma(R) { R(4, 12, 75, 14, 2); R(4, 5, 5, 11, 2); R(74, 5, 75, 11, 2); R(22, 12, 32, 14, 1); R(54, 12, 66, 14, 1);
      R(40, 24, 72, 26, 2); R(40, 18, 41, 23, 2); R(71, 18, 72, 23, 2); R(45, 24, 54, 26, 1); R(0, 36, 30, 39, 1); R(40, 36, 79, 39, 1); },
    sol: [{ t: 'cavador', c: 60, v: [55, 65], r: 12, d: 0 }, { t: 'cavador', c: 50, v: [46, 53], r: 24, d: 0, tras: 0 }, { t: 'puente', c: 44, v: [40, 48], r: 36, d: -1, tras: 1 }] },
  { t: 'El castillo de nubes', total: 8, meta: 5, da: { cavador: 3, frenador: 3, puente: 5, paraguas: 8 }, marcas: true, puerta: [26, 12, -1], salida: [46, 38],
    arma(R) { R(5, 12, 32, 14, 2); R(5, 5, 6, 11, 2); R(31, 5, 32, 11, 2); R(13, 12, 22, 14, 1); R(5, 22, 38, 24, 1); R(52, 22, 72, 24, 1); R(40, 38, 79, 39, 1); },
    sol: [{ t: 'cavador', c: 18, v: [14, 21], r: 12, d: 0 }, { t: 'frenador', c: 8, v: [6, 13], r: 22, d: -1, tras: 0 }, { t: 'puente', c: 34, v: [25, 38], r: 22, d: 1, tras: 0 },
          { t: 'paraguas', c: 62, v: [5, 78], r: 22, d: 1, todos: 5, tras: 2 }] },
];
const FRASES10 = {   // cartelito de arriba en los niveles guiados: [condición, texto de hasta 33 letras]
  1: [[S => !S.k[0], 'Cuando pase por la marca, ¡A!'], [S => !S.k[1], '¡Otro hueco! Hacé otro puente.'], [() => true, '¡Muy bien! Ahora caminan solitos.']],
  2: [[S => S.k[0] < 4, S => `Un paraguas para cada uno: ${S.k[0]}/4`], [S => !S.k[1], 'Abajo falta un puente (con R1).'], [() => true, '¡Miralos volar! ¡A la puertita!']],
  3: [[S => !S.k[0], 'Ahí no hay nada. ¡Un frenador!'], [S => !S.k[1], 'Ahora un puente abajo (con R1).'], [() => true, '¡Eso! ¡Todos para el otro lado!']],
  4: [[S => !S.k[0], '¡Encerrados! Cavá en la marca.'], [S => !S.k[1], '¡Otra vez encerrados! A cavar.'], [S => !S.k[2], '¡Ahora un puente! (con R1)'], [() => true, '¡Eso! ¡A la puertita!']],
  5: [[S => !S.k[0], 'Caro: ¡Cavá en la marca!'], [S => !S.k[1], 'Chip: ¡Un frenador a la izquierda!'], [S => !S.k[2], 'Iony: ¡Un puente a la derecha!'], [S => S.k[3] < 5, S => `Mia: ¡Paraguas para todos! ${S.k[3]}/5`], [() => true, '¡Muy bien! ¡A la puertita!']],
};

SCENES.nubes10 = {
  enter(arg) {
    this.n = (arg && arg.n) || 1; this.repite = !!(arg && arg.repite); this.armar(); this.fase = 'pres'; this.tf = 0; this.menu = null; playSong('nubes');
  },
  fallas() { const f = E.f.fallas10 || (E.f.fallas10 = {}); return f[this.n] || 0; },
  armar() {
    const N = this.N = NIVELES10[this.n];
    this.g = new Uint8Array(GC10 * GF10);
    N.arma((a, b, c, d, t) => { for (let r = b; r <= d; r++) for (let q = a; q <= c; q++) this.g[r * GC10 + q] = t; });
    this.L = []; this.malos = []; this.quiere = 0; this.salieron = 0; this.enCasa = 0; this.tick = 0; this.acum = 0; this.resto = Object.assign({}, N.da);
    if (this.fallas() >= 3) for (const t in this.resto) this.resto[t]++;   // si costó mucho, una ayudita más de cada una
    this.tareas = Object.keys(N.da); this.sel = 0;
    this.k = N.sol.map(() => 0); this.sinAvance = 0; this.ayuda = !!N.guia || this.fallas() >= 2;
    this.cx = N.puerta[0] * G10 + 20; this.cy = N.puerta[1] * G10 - 8; this.blanco = null; this.pausa = false; this.txt = []; this.msg = null; this.quieto = 0;
    this.capa = document.createElement('canvas'); this.capa.width = W; this.capa.height = H; this.cg = this.capa.getContext('2d'); this.cg.imageSmoothingEnabled = false;
    for (let c = 0; c < GC10; c++) this.pintarCol(c, 0, GF10 - 1);
  },
  // ---------- terreno ----------
  cel(c, r) { return r < 0 || r >= GF10 || c < 0 || c >= GC10 ? 0 : this.g[r * GC10 + c]; },
  nube(c, r) { if (c < 0 || c >= GC10) return true; const t = this.cel(c, r); return t === 1 || t === 2; },
  tabla(c, r) { return this.cel(c, r) >= 3; },
  piso(c, r) { return this.nube(c, r) || this.tabla(c, r); },
  poner(c, r, t) { if (c < 0 || c >= GC10 || r < 0 || r >= GF10) return; this.g[r * GC10 + c] = t; this.pintarCol(c, r - 1, r + 4); },
  pintarCol(c, r0, r1) {
    const g = this.cg, im = IMG.n_tiles; r0 = Math.max(0, r0); r1 = Math.min(GF10 - 1, r1);
    g.clearRect(c * 4, r0 * 4, 4, (r1 - r0 + 1) * 4); if (!im) return;
    for (let r = r0; r <= r1; r++) {
      const t = this.cel(c, r); if (!t) continue;
      if (t >= 3) { g.drawImage(im, 48 + (t - 3) * 8, 0, 8, 16, c * 4, r * 4, 4, 4); continue; }
      if (t === DURA10) { g.drawImage(im, 32 + (c % 4) * 4, (r % 4) * 4, 4, 4, c * 4, r * 4, 4, 4); continue; }
      let h = 0; while (h < 4 && this.cel(c, r - h - 1) === t) h++;
      g.drawImage(im, (h < 4 ? 16 : 0) + (c % 4) * 4, (h < 4 ? h : r % 4) * 4, 4, 4, c * 4, r * 4, 4, 4);
    }
  },
  // ---------- los Nimbitos ----------
  decir(m, t, c = '#fff') { this.txt.push({ x: m.x, y: m.y - 18, t: 0, s: t, c }); },
  aviso(s, t = 2) { this.msg = { s, t }; },
  paso() {   // un paso fijo de 1/60 s: siempre da el mismo resultado
    this.tick++; this.sinAvance++;
    const N = this.N, [pc, pr, pd] = N.puerta;
    const cada = this.n === 5 ? 130 : 110;   // en el último, Mia les pide que salgan más separados
    if (this.salieron < N.total && this.tick >= 60 + this.salieron * cada) {
      this.L.push({ id: this.salieron, x: pc * G10 + 2, y: pr * G10 - 8, dir: pd, e: 'cae', h: 0, par: false, t: 0, n: 0, esp: 0 }); this.salieron++;
      tone(700 + Math.random() * 200, now(), 0.08, 'sine', 0.05);
    }
    for (const m of this.L) { m.t++; this['e_' + m.e](m); }
    for (const q of this.malos) {
      if (!q.fin) { if (q.m.e !== 'construye' && q.m.e !== 'cava') q.fin = this.tick + 200; continue; }
      if (this.tick < q.fin) continue; q.ya = true;
      if (q.t === 'frenador') { if (q.m.e !== 'frena' || q.m.mal !== q) continue; q.m.e = 'camina'; this.decir(q.m, '¡Me cansé!', '#ffe6a0'); }
      for (const [c, r, t] of q.L) this.poner(c, r, t);
      if (q.t === 'cavador') for (const m of this.L) while (['camina', 'cae', 'frena', 'mareado'].includes(m.e) && m.y > 8 && this.nube(Math.floor(m.x / G10), Math.ceil(m.y / G10) - 1)) m.y = (Math.ceil(m.y / G10) - 1) * G10;
      this.resto[q.t]++; if (q.t !== 'frenador') { this.aviso(this.ayuda || N.marcas ? '¡Puf! Probá justo en la marca.' : '¡Puf! Probá en otro lugar.'); tone(420, now(), 0.2, 'sine', 0.05, null, 700); }
    }
    this.malos = this.malos.filter(q => !q.ya);
  },
  caer(m) { m.e = 'cae'; m.h = 0; m.t = 0; },
  vuelve(m) { m.e = 'flota'; m.t = 0; m.x0 = Math.max(6, Math.min(W - 6, m.x)); m.y0 = Math.min(m.y, 158); this.decir({ x: m.x0, y: m.y0 }, '¡Uy!', '#ffe6a0'); tone(500, now(), 0.4, 'sine', 0.05, null, 1000); },
  e_camina(m) {
    if (m.esp > 0) { m.esp--; return; }
    const c = Math.floor(m.x / G10), nx = m.x + m.dir * 0.37, c2 = Math.floor(nx / G10); let r = m.y / G10;
    for (const o of this.L) if (o.e === 'frena' && Math.abs(o.y - m.y) < 10) { const d = o.x - m.x; if (Math.abs(d) < 9 && Math.sign(d) === m.dir) { m.dir = -m.dir; return; } }
    if (c2 !== c) {
      const alto = this.nube(c2, r - 2) || this.nube(c2, r - 3);
      if (alto || (this.nube(c2, r - 1) && this.nube(c2, r - 4))) { m.dir = -m.dir; return; }
      if (this.nube(c2, r - 1) || this.tabla(c2, r - 1)) { m.y -= G10; r--; }
    }
    m.x = nx;
    if (!this.piso(c2, r)) { if (this.piso(c2, r + 1)) m.y += G10; else if (this.piso(c2, r + 2)) m.y += 2 * G10; else { this.caer(m); return; } }
    this.fijarseSalida(m);
  },
  fijarseSalida(m) {
    const [sc, sr] = this.N.salida;
    if (Math.abs(m.x - sc * G10 - 2) < 4 && Math.abs(m.y - sr * G10) < 6) {
      m.e = 'sale'; m.t = 0; this.enCasa++; this.sinAvance = 0; this.decir(m, ['¡Yupi!', '¡Gracias!', '¡Llegué!'][m.id % 3], '#9dffa0');
      [0, 4, 7].forEach((st, i) => tone(NOTE('C5') * Math.pow(2, (st + this.enCasa) / 12), now() + i * 0.06, 0.12, 'triangle', 0.08));
    }
  },
  e_cae(m) {
    const c = Math.floor(m.x / G10);
    for (let k = m.par && m.h > 8 ? (m.t % 3 ? 1 : 0) : 2; k > 0; k--) {
      m.y++; m.h++;
      if (m.y % G10 === 0 && this.piso(c, m.y / G10)) {
        if (m.h > SEGURO10 && !m.par) { m.e = 'mareado'; m.t = 0; SFX.bump(); this.decir(m, '¡Boing!', '#ffe6a0'); } else m.e = 'camina';
        return;
      }
    }
    if (m.y > H - 4) this.vuelve(m);
  },
  e_mareado(m) { if (m.t > 80) this.vuelve(m); },
  e_flota(m) {
    const k = Math.min(1, m.t / 110), s = k * k * (3 - 2 * k), px = this.N.puerta[0] * G10 + 2, py = this.N.puerta[1] * G10 - 10;
    m.x = m.x0 + (px - m.x0) * s; m.y = Math.round(m.y0 + (py - m.y0) * s - Math.sin(k * Math.PI) * 14);
    if (k >= 1) { m.x = px; m.y = py - py % G10; m.dir = this.N.puerta[2]; this.caer(m); }
  },
  e_sale(m) { if (m.t > 40) m.e = 'fuera'; },
  e_fuera() {},
  e_frena(m) { if (!this.piso(Math.floor(m.x / G10), m.y / G10)) this.caer(m); },
  profundidad(c, r) { for (let k = 0; k < 14; k++) if (this.nube(c, r + k)) return k; return 99; },
  e_construye(m) {
    if (m.t % 20) return;
    const c = Math.floor(m.x / G10), r = m.y / G10, a = c + m.dir, b = c + 2 * m.dir;
    if ([a, b].some(q => this.nube(q, r - 1) || this.nube(q, r - 2) || this.nube(q, r - 3) || this.nube(q, r - 4))) { m.e = 'camina'; return; }
    [a, b].forEach((q) => { if (!this.cel(q, r - 1)) { if (m.mal) m.mal.L.push([q, r - 1, 0]); this.poner(q, r - 1, 3 + (q & 1)); } });
    m.x = b * G10 + 2; m.y -= G10; m.n++;
    tone(520 + m.n * 35, now(), 0.06, 'triangle', 0.07);
    const p = this.profundidad(b, r - 1);
    // cuando ya cruzó el hueco (o llegó arriba de otra nube), termina solito
    if ((m.hueco && p < 99) || p < m.prof - 3) { m.e = 'camina'; this.decir(m, '¡Listo!', '#9dffa0'); return; }
    if (p === 99) m.hueco = true; m.prof = p;
    if (m.n >= LADRILLOS10) { m.e = 'camina'; m.esp = 50; }
  },
  e_cava(m) {
    if (m.t % 15) return;
    const c = Math.floor(m.x / G10), r = m.y / G10, Q = [c - 1, c, c + 1];
    if (Q.some(q => this.cel(q, r) === DURA10)) { m.e = 'camina'; this.decir(m, '¡Muy dura!'); return; }
    if (m.mal) for (const q of Q) m.mal.L.push([q, r, this.cel(q, r)]); Q.forEach(q => this.poner(q, r, 0)); m.y += G10; noise(now(), 0.07, 0.05, 1200);
    if (!Q.some(q => this.piso(q, r + 1))) this.caer(m);
  },
  // ---------- dar una tarea ----------
  puede(m, t) {
    if (m.e === 'frena') return t === 'frenador' && m.t > 100;   // solo con Frenador elegido; recién puesto no se suelta: así un A de más no lo desarma
    if (t === 'paraguas') return !m.par && ['camina', 'cae', 'construye', 'cava', 'mareado', 'flota'].includes(m.e);
    return m.e === 'camina';
  },
  asignar(m, t) {
    if (m.e === 'frena') { this.N.sol.forEach((s, i) => { if (s.t === 'frenador' && !m.mal) this.k[i] = 0; }); m.e = 'camina'; m.dir = -m.dir; this.resto.frenador++;   // si suelta al que servía, vuelve la marca (y el frenador se puede usar de nuevo)
      this.decir(m, '¡Sigo!'); SFX.jump(); return true; }
    if (!this.resto[t]) { this.aviso(`¡No quedan más de ${TAREAS10[t].n}!`); SFX.back(); return false; }
    const c = Math.floor(m.x / G10), r = m.y / G10;
    if (t === 'cavador' && [c - 1, c, c + 1].some(q => this.cel(q, r) !== NUBE10)) { this.aviso(this.cel(c, r) === DURA10 ? '¡Muy dura! Cavá en la nube blanca' : 'Cavá más al medio de lo blanco.'); SFX.back(); return false; }
    if (t === 'puente' && [1, 2].some(q => this.nube(c + q * m.dir, r - 1) || this.nube(c + q * m.dir, r - 3))) { this.aviso('¡Una pared! Probá más lejos.'); SFX.back(); return false; }
    if (t === 'puente') {   // que no se gaste donde no sirve
      const tab = [1, 2, 3].some(q => this.tabla(c + q * m.dir, r - 1) || this.tabla(c + q * m.dir, r)) || this.tabla(c, r); let hueco = false;
      for (let q = 1; q <= 14 && !hueco; q++) { const k = c + q * m.dir; if (this.cel(k, r - 1) === NUBE10 || this.cel(k, r - 1) === DURA10) break; hueco = k >= 0 && k < GC10 && !this.piso(k, r); }
      if (tab || !hueco) { this.aviso(tab ? '¡Ahí ya hay un puente!' : 'Ahí no hay hueco. ¡Más adelante!'); SFX.back(); return false; }
    }
    this.resto[t]--; SFX.ok(); this.quieto = 0;
    let sirve = t === 'paraguas';
    this.N.sol.forEach((s, i) => {   // ¿era uno de los pasos de la ayuda?
      if (s.t !== t || this.k[i] >= (s.todos || 1) || (s.d && s.d !== m.dir && t !== 'paraguas') || (s.tras != null && !this.k[s.tras])) return;
      if (t === 'paraguas' || (Math.abs(r - s.r) <= 1 && c >= s.v[0] && c <= s.v[1])) { this.k[i]++; this.sinAvance = 0; sirve = true; }
    });
    m.mal = null; if (!sirve) this.malos.push(m.mal = { m, t, L: [], fin: t === 'frenador' ? this.tick + 540 : 0 });   // lo que no sirve se deshace solo y se devuelve: así probar no traba el camino
    if (t !== 'paraguas') m.t = 0;
    if (t === 'paraguas') { m.par = true; this.decir(m, '¡Qué lindo!', '#ffb0d0'); return true; }
    if (t === 'puente') { m.e = 'construye'; m.n = 0; m.hueco = false; m.prof = this.profundidad(c, r); }
    if (t === 'frenador') { m.e = 'frena'; this.decir(m, '¡Alto!', '#ffe6a0'); }
    if (t === 'cavador') m.e = 'cava';
    return true;
  },
  marcas() { const L = []; this.N.sol.forEach((s, i) => { if (this.k[i] < (s.todos || 1) && (s.tras == null || this.k[s.tras])) L.push(s); }); return L; },   // lo que conviene hacer ahora
  // ---------- cuadro a cuadro ----------
  update(dt) {
    this.tf += dt; if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
    if (this.menu) { if (this.menu.espera > 0) { this.menu.espera -= dt; return; } this.menuUpdate(); return; }   // se abre solo: que un A de más no reinicie
    if (this.fase === 'pres') { if (this.tf > 0.5 && (inp.p.a || inp.p.start)) { SFX.ok(); this.fase = 'juego'; this.tf = 0; } return; }
    for (const q of this.txt) q.t += dt; this.txt = this.txt.filter(q => q.t < 1.2);
    if (this.fase === 'fin') { if (this.tf > 1.4 && (inp.p.a || inp.p.start)) { SFX.ok(); this.terminar(true); this.fase = 'ido'; } return; }
    if (this.fase === 'ido') return;
    if (inp.p.start) { this.abrirMenu(); return; }
    if (inp.p.x) { this.pausa = !this.pausa; SFX.move(); }
    if (inp.p.r1 || inp.p.l1) { const n = this.tareas.length; this.sel = (this.sel + (inp.p.r1 ? 1 : n - 1)) % n; SFX.move(); if (n === 1) this.aviso('Acá hay una sola tarea.'); }
    this.cursor(dt);
    if (inp.p.a) this.quiere = 0.3;   // si apretó un poquito antes de llegar al Nimbito, también vale
    if (this.quiere > 0) {
      if (this.blanco) { this.quiere = 0; this.asignar(this.blanco, this.tareas[this.sel]); }
      else if ((this.quiere -= dt) <= 0) { SFX.back(); this.aviso(this.porQueNo()); }
    }
    if (!this.pausa) {
      this.acum += Math.min(dt, 0.05) * (inp.gas || inp.y ? 3.5 : 1);
      while (this.acum >= 1 / 60) { this.acum -= 1 / 60; this.paso(); if (this.enCasa >= this.N.meta) break; }
    }
    if (this.enCasa >= this.N.meta) { this.fase = 'fin'; this.tf = 0; this.pausa = false; SFX.victoria(); return; }
    // si hace rato que no pasa nada, aparece la ayuda; si además no quedan tareas, se ofrece empezar de nuevo
    if (this.sinAvance > 60 * 35 && !this.ayuda) { this.ayuda = true; this.aviso('Coco: ¡Cra! ¡Te marco dónde!', 3); }
    if (this.sinAvance > 60 * 20 && this.trabado()) { this.sinAvance = 0; this.menu = { tit: '¿Empezamos de nuevo?', op: 0, espera: 0.8, ops: ['Seguir probando', 'Empezar de nuevo'].concat(this.saltable()) }; SFX.move(); }
  },
  porQueNo() {   // por qué no hay a quién darle la tarea
    const t = this.tareas[this.sel]; let m = null, md = 30; for (const o of this.L) { const d = Math.hypot(o.x - this.cx, o.y - 8 - this.cy); if (d < md && o.e !== 'fuera' && o.e !== 'sale') { md = d; m = o; } }
    return !m ? 'Acercate más a un Nimbito.' : t === 'paraguas' && m.par ? '¡Ese ya tiene paraguas!' : m.e === 'frena' ? 'Para soltarlo, elegí Frenador.' : m.e === 'camina' ? 'Probá con otro Nimbito.' : 'Esperá: ese está ocupado.';
  },
  trabado() {   // ¿falta algún paso y no queda con qué hacerlo?
    if (this.L.some(m => m.e === 'construye' || m.e === 'cava')) return false;
    return Object.values(this.resto).every(v => v === 0) || this.marcas().some(s => !this.resto[s.t]) || this.sinAvance > 60 * 75;
  },
  saltable() { return this.fallas() >= 2 ? ['Saltar este camino'] : []; },
  cursor(dt) {
    const mx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), my = (inp.down && !inp.freno ? 1 : 0) - (inp.up && !inp.gas ? 1 : 0), t = this.tareas[this.sel];
    if (mx || my) { this.vel = Math.min(230, (this.vel || 100) + dt * 320); this.cx = Math.max(4, Math.min(W - 4, this.cx + mx * this.vel * dt)); this.cy = Math.max(16, Math.min(154, this.cy + my * this.vel * dt)); } else this.vel = 100;
    // el más cercano, prefiriendo a los que pueden recibir la tarea elegida (y no a los frenadores)
    let mejor = null, md = 1e9;
    for (const m of this.L) {
      if (!this.puede(m, t)) continue;
      let d = Math.hypot(m.x - this.cx, m.y - 8 - this.cy); if (d > (t === 'paraguas' ? 34 : 26)) continue;
      if (m === this.blanco) d -= 5; if (m.e === 'frena' && t !== 'frenador') d += 14;
      if (d < md) { md = d; mejor = m; }
    }
    this.blanco = mejor;
    if (mejor && !mx && !my) { const k = Math.min(1, dt * (inp.gas || inp.y || mejor.e === 'cae' ? 40 : 14)); this.cx += (mejor.x - this.cx) * k; this.cy += (mejor.y - 8 - this.cy) * k; }
  },
  abrirMenu() { this.menu = { tit: 'Pausa', op: 0, ops: ['Seguir', 'Empezar de nuevo', this.ayuda ? 'Sacar la ayuda' : 'Pedir ayuda a Coco'].concat(this.saltable(), ['Volver al puerto']) }; SFX.ok(); },
  menuUpdate() {
    const m = this.menu;
    if (inp.p.up) { m.op = (m.op + m.ops.length - 1) % m.ops.length; SFX.move(); }
    if (inp.p.down) { m.op = (m.op + 1) % m.ops.length; SFX.move(); }
    if (inp.p.start || inp.p.b) { this.menu = null; SFX.back(); return; }
    if (!inp.p.a) return;
    const o = m.ops[m.op]; this.menu = null; SFX.ok();
    if (o === 'Empezar de nuevo') { this.fallas(); E.f.fallas10[this.n] = this.fallas() + 1; guardarAv(); this.armar(); this.fase = 'juego'; if (this.fallas() === 2) this.aviso('Coco: ¡Cra! ¡Te marco dónde!', 3); if (this.fallas() === 3) this.aviso('Iony: ¡Una ayuda más de cada una!', 3); }
    if (o === 'Pedir ayuda a Coco') { this.ayuda = true; this.aviso('Coco: ¡Cra! ¡Te marco dónde!', 3); }
    if (o === 'Sacar la ayuda') this.ayuda = false;
    if (o === 'Saltar este camino') { this.terminar(true); this.fase = 'ido'; }
    if (o === 'Volver al puerto') { this.terminar(false); this.fase = 'ido'; }
  },
  terminar(gano) { E.f.vuelta10 = { n: this.n, gano, repite: this.repite }; if (gano && !this.repite) E.f.niv10 = Math.max(E.f.niv10 || 0, this.n); guardarAv(); go('aventura'); },
  // ---------- dibujo ----------
  draw() {
    if (IMG.n_cielo) ctx.drawImage(IMG.n_cielo, 0, 0);
    ctx.fillStyle = 'rgba(70,96,176,0.28)'; ctx.fillRect(0, 0, W, H);   // un velo para que se despegue el camino
    const N = this.N;
    hoja10('n_entrada', 0, N.puerta[0] * G10 + 2, N.puerta[1] * G10 + 1); hoja10('n_salida', 0, N.salida[0] * G10 + 2, N.salida[1] * G10 + 1);
    if (Math.floor(T * 3) % 2) dibujarBrillo(N.salida[0] * G10 + 2 + Math.round(Math.sin(T * 2) * 12), N.salida[1] * G10 - 26);
    ctx.drawImage(this.capa, 0, 0);
    if (this.fase === 'juego' && (this.ayuda || N.marcas)) for (const s of this.marcas()) this.dibujarMarca(s);
    for (const m of this.L) this.dibujarNimbito(m);
    for (const q of this.txt) drawTextCenter(q.s, Math.max(30, Math.min(W - 30, q.x)), Math.round(q.y - q.t * 10), q.c, 1, '#28304a');
    if (this.fase === 'juego') this.dibujarCursor();
    this.dibujarHUD();
    if (this.fase === 'pres') this.dibujarPres();
    if (this.fase === 'fin') {
      panel(70, 58, 180, 54, 'rgba(40,24,60,0.92)', '#ffd23f'); drawTextCenter('¡Camino superado!', 160, 65, '#ffd23f');
      for (let i = 0; i < 5; i++) hoja10('n_muneco', Math.floor(T * 4 + i) % 2 ? 7 : 0, 112 + i * 24, 96);
      if (this.tf > 1.4) drawTextCenter('A: seguir', 160, 100, '#fff');
    }
    if (this.menu) {
      const m = this.menu, h = 26 + m.ops.length * 13, y = 88 - h / 2; panel(20, y, 280, h, 'rgba(40,24,60,0.95)', '#ffd23f'); drawTextCenter(m.tit, 160, y + 6, '#ffd23f');
      m.ops.forEach((o, i) => drawTextCenter((i === m.op ? '> ' : '  ') + o + (i === m.op ? ' <' : '  '), 160, y + 21 + i * 13, i === m.op ? '#ffd23f' : '#d8c8f0'));
    }
  },
  dibujarNimbito(m) {
    if (m.e === 'fuera') return;
    const x = m.x, y = m.y + 1, a = Math.floor((this.tick + m.id * 5) / 8);
    if (m.e === 'sale') { ctx.globalAlpha = Math.max(0, 1 - m.t / 40); hoja10('n_muneco', 7, x, y - Math.abs(Math.sin(m.t / 6)) * 6); ctx.globalAlpha = 1; return; }
    if (m.e === 'flota') { hoja10('n_muneco', 0, x, y, 1); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y - 8), 12, 0, 7); ctx.stroke(); return; }
    if (m.e === 'mareado') {
      const b = Math.max(0, 1 - m.t / 40); hoja10('n_muneco', 0, x, y - Math.abs(Math.sin(m.t / 7)) * 9 * b, 1, m.dir < 0);
      for (let i = 0; i < 3; i++) { const q = this.tick * 0.12 + i * 2.1; ctx.fillStyle = '#ffe680'; ctx.fillRect(Math.round(x + Math.cos(q) * 8), Math.round(y - 18 + Math.sin(q) * 2), 2, 2); } return;
    }
    let f = m.esp > 0 ? 0 : a % 4;
    if (m.e === 'cae') f = m.par ? 4 : 7; if (m.e === 'construye') f = m.t % 20 < 10 ? 5 : 0; if (m.e === 'frena') f = 6; if (m.e === 'cava') f = a % 2 ? 5 : 0;
    if (this.fase === 'fin') f = a % 2 ? 7 : 0;
    hoja10('n_muneco', f, x, y, 1, m.dir < 0);
    if (m.par && f !== 4) { const px = Math.round(x), py = Math.round(y) - 17; ctx.fillStyle = '#f06082'; ctx.fillRect(px - 2, py, 5, 1); ctx.fillRect(px - 1, py - 1, 3, 1); }   // un gorrito: ya tiene paraguas
  },
  dibujarMarca(s) {
    const x = s.c * G10 + 2, y = s.r * G10, b = Math.round(Math.sin(T * 5) * 2), act = this.tareas[this.sel] === s.t;
    ctx.globalAlpha = 0.45 + Math.sin(T * 5) * 0.2; ctx.fillStyle = '#ffe65a'; ctx.fillRect(x - 9, y - 20, 18, 20); ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 10, y - 21, 1, 21); ctx.fillRect(x + 9, y - 21, 1, 21);
    const yy = y - 44 + b, top = Math.max(14, yy);
    panel(x - 9, top, 18, 17, act ? '#3a7a3a' : 'rgba(40,24,60,0.9)', '#ffd23f'); this.icono(s.t, x, top + 16);
    ctx.fillStyle = '#ffd23f'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 4 + i, top + 18 + i, 8 - i * 2, 1);
  },
  icono(t, x, y) {   // cada tarea con su dibujo, bien distinto (x = centro, y = apoyo)
    x = Math.round(x); y = Math.round(y); const q = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
    if (t === 'puente') for (const [a, b] of [[-8, -6], [-3, -10], [2, -14]]) { q('#4a2a18', a, b, 7, 5); q('#e09a56', a + 1, b + 1, 5, 3); q('#ffc88a', a + 1, b + 1, 5, 1); }
    if (t === 'paraguas') { q('#28180f', -1, -14, 2, 1); ['#ff5a78', '#ffd23f', '#5ac86a', '#5aa8f0'].forEach((c, i) => { q(c, -8 + i * 4, -10, 4, 3); if (i % 3) q(c, -8 + i * 4, -13, 4, 3); else q(c, i ? 4 : -6, -12, 2, 2); }); q('#e8d8c0', 0, -7, 1, 5); q('#e8d8c0', 0, -2, 3, 1); q('#e8d8c0', 3, -3, 1, 1); }
    if (t === 'frenador') { q('#fff', -4, -15, 8, 14); q('#fff', -7, -12, 14, 8); q('#fff', -6, -14, 12, 12); q('#e8463a', -4, -14, 8, 12); q('#e8463a', -6, -12, 12, 8); q('#e8463a', -5, -13, 10, 10); q('#fff', -4, -9, 8, 3); }
    if (t === 'cavador') { q('#28304a', -4, -9, 8, 8); q('#28304a', -2, -16, 4, 9); q('#c8d0f0', -3, -8, 6, 6); q('#ffffff', -2, -7, 2, 3); q('#c8d0f0', -1, -15, 2, 8); }
  },
  dibujarCursor() {
    const t = this.tareas[this.sel], m = this.blanco, x = Math.round(m ? m.x : this.cx), y = Math.round(m ? m.y - 8 : this.cy), r = m ? 10 : 7, c = m ? '#ffd23f' : '#ffffff';
    for (const [col, o] of [['#28180f', 1], [c, 0]]) { ctx.fillStyle = col; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.fillRect(x + sx * r - (sx > 0 ? 4 : 0) + o, y + sy * r + o, 5, 1); ctx.fillRect(x + sx * r + o, y + sy * r - (sy > 0 ? 4 : 0) + o, 1, 5); } }
    if (m) drawTextCenter(m.e === 'frena' ? 'Soltar' : TAREAS10[t].n, Math.max(34, Math.min(W - 34, x)), y + (y > 130 ? -24 : 13), '#ffd23f', 1, '#28180f');
    else { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  },
  dibujarHUD() {
    ctx.fillStyle = 'rgba(40,24,60,0.9)'; ctx.fillRect(0, 0, W, 12); ctx.fillRect(0, 160, W, 20);
    const N = this.N; let s = `Camino ${this.n}`;
    if (this.fase === 'juego') { const F10 = FRASES10[this.n]; if (this.msg) s = this.msg.s; else if (this.pausa) s = 'PENSANDO: podés dar tareas igual'; else if (N.guia || N.marcas) { const f = F10.find(q => q[0](this))[1]; s = typeof f === 'function' ? f(this) : f; } }
    drawText(s.slice(0, 33), 3, 2, this.msg ? '#ffb0b0' : this.pausa ? '#9fe0ff' : '#fff');
    if (IMG.n_muneco) ctx.drawImage(IMG.n_muneco, 7 * 18, 6, 18, 11, 266, 1, 18, 11); const q = `${this.enCasa}/${N.meta}`; drawText(q, 286, 2, '#9dffa0');
    // las tareas
    const n = this.tareas.length, w = 34, x0 = 160 - n * w / 2, sug = this.ayuda && this.fase === 'juego' ? this.marcas()[0] : null;
    this.tareas.forEach((t, i) => {
      const x = x0 + i * w, sel = i === this.sel, brilla = sug && sug.t === t && !sel && Math.floor(T * 4) % 2;
      panel(x + 1, 161, w - 2, 18, sel ? '#6a4a9a' : 'rgba(20,12,34,0.8)', sel || brilla ? '#ffd23f' : '#6a5a80');
      if (!this.resto[t]) ctx.globalAlpha = 0.35; this.icono(t, x + 10, 178); drawText('' + this.resto[t], x + 21, 167, this.resto[t] ? '#fff' : '#ff9a9a'); ctx.globalAlpha = 1;
    });
    if (n > 1) { drawText('L1', x0 - 19, 166, '#c8b0f0'); drawText('R1', x0 + n * w + 4, 166, '#c8b0f0'); }
    drawText('X pensar', 3, 166, '#9fe0ff'); drawText(n < 4 ? 'RT apurar' : 'RT >>', n < 4 ? 246 : 278, 166, inp.gas || inp.y ? '#ffd23f' : '#c8b0f0');
  },
  dibujarPres() {
    const N = this.N; ctx.fillStyle = 'rgba(20,14,40,0.45)'; ctx.fillRect(0, 12, W, 148);
    panel(30, 32, 260, 112, 'rgba(40,24,60,0.95)', '#ffd23f');
    drawTextCenter(`Camino ${this.n} de 5`, 160, 39, '#c8b0f0'); drawTextCenter(N.t, 160, 51, '#ffd23f');
    drawTextCenter(`Llevá ${N.meta} de ${N.total} a la puertita`, 160, 66, '#fff');
    if (N.nueva) {
      const Q = TAREAS10[N.nueva]; panel(40, 80, 26, 26, '#6a4a9a', '#ffd23f'); this.icono(N.nueva, 53, 102);
      drawText('¡Nuevo! ' + Q.n, 74, 80, '#9dffa0'); wrapLines(Q.d, 26).forEach((l, i) => drawText(l, 74, 92 + i * 10, '#fff'));
    } else { ['Caro marcó el mapa.', 'Iony sumó un puente.', 'Mia les pidió ir despacito.'].forEach((l, i) => drawTextCenter(l, 160, 82 + i * 11, '#fff')); drawTextCenter('¡Toda la tripulación ayuda!', 160, 117, '#9dffa0'); }
    if (Math.floor(this.tf * 2) % 2 === 0) drawTextCenter('A: empezar', 160, 131, '#ffd23f');
  },
};

/* =====================================================================
   LA PERSECUCIÓN: el Estrella del Mar vuela. Vista desde atrás.
   Papá dobla solo. Cata: gatillo derecho (o A) acelera, izquierdo (o B) frena, L1 burbujas, R1 burbuja gigante.
   3 tramos; al final de cada uno se alcanza al barco pirata y se le revienta una vela.
   No se pierde nunca: un rayo hace cosquillas, frena el barco y se lleva dos estrellitas.
   ===================================================================== */
const HOR10 = 74, CAM10 = 100, Z010 = 40;           // horizonte, altura de la cámara, distancia del barco
const V10 = { crucero: 110, max: 200, min: 42 };
const KP10 = 4, VELA10 = 200;                      // tamaño del barco pirata en pantalla y altura de sus velas
const LLENO10 = 8;                                   // estrellitas para la burbuja gigante
// a = arcoíris (acelerar: turbo), m = Nimbito con paraguas (frenar: sube a bordo), e = estrellitas, n = nube que tapa el paso (burbujas), g = rayo que está por caer (acelerar), f = rayo cayendo (frenar)
const TRAMOS10 = [
  { t: 'Tramo 1: ¡A volar!', cosas: 'enaegenemfan', tinte: null },
  { t: 'Tramo 2: La tormenta', cosas: 'efgnemfeagnf', tinte: 'rgba(38,30,92,0.55)' },
  { t: 'Tramo 3: El atardecer', cosas: 'agnemfeangefn', tinte: 'rgba(255,110,60,0.30)' },
];
const CHARLA10 = [   // [avance del tramo, quién, texto]: 2 renglones de 32 como mucho
  [[0.02, 'papa', '¡Mirá, Cata! ¡El Estrella del Mar está volando!'], [0.13, 'cata', '¡Vuela de verdad, Pa!'], [0.24, 'papa', 'Yo doblo. Vos acelerá, frená y tirá burbujas. ¿Equipo?'], [0.36, 'cata', '¡Equipo!'],
    [0.52, 'cata', 'Te busqué por diez islas, Pa.'], [0.66, 'papa', 'Ya sé. Cada vez que tocabas la caracola, yo te escuchaba.'], [0.84, 'cata', '¿Todas las veces?'], [0.92, 'papa', 'Todas, marinera.']],
  [[0.03, 'papa', 'Uy, qué oscuro. ¡Atenta a los rayos!'], [0.2, 'cata', 'Pa... ¿tuviste miedo allá arriba?'], [0.32, 'papa', 'Un poquito. Pero pensaba en vos y se me pasaba.'], [0.48, 'cata', 'Yo también. Y hacía lo mismo.'],
    [0.66, 'papa', '¿Cuándo aprendiste a manejar tan bien?'], [0.8, 'cata', 'Mirándote a vos.']],
  [[0.03, 'cata', '¡Mirá los colores, Pa!'], [0.18, 'papa', '¿Sabés cuál es mi isla preferida?'], [0.29, 'cata', '¿La de Chocolate?'], [0.4, 'papa', 'No. Cualquiera, si estás vos.'],
    [0.58, 'cata', 'La próxima aventura la hacemos juntos.'], [0.7, 'papa', 'Trato hecho. Pero la capitana sos vos.'], [0.88, 'cata', '¡A toda vela!']],
];
const SEP10 = 330;   // distancia entre cosas

SCENES.persecucion10 = {
  enter(arg) {
    this.repite = !!(arg && arg.repite); this.tramo = this.repite ? 0 : Math.min(2, E.f.tramo10 || 0); this.total = 0; this.abordo = 0; this.est = 0; this.menu = null;
    if (!this.cielos) this.prerender();
    this.empezarTramo(); this.fase = 'pres'; this.tf = 0; playSong('persecucion10');
  },
  prerender() {
    // cielo de cada tramo, el doble de ancho y espejado, para que gire sin que se note la costura
    this.cielos = TRAMOS10.map(t => { const c = document.createElement('canvas'); c.width = 640; c.height = HOR10 + 2; const g = c.getContext('2d'), im = IMG.n_cielo;
      if (im) { g.drawImage(im, 0, 30, 320, 150, 0, 0, 320, HOR10 + 2); g.save(); g.translate(640, 0); g.scale(-1, 1); g.drawImage(im, 0, 30, 320, 150, 0, 0, 320, HOR10 + 2); g.restore(); }
      if (t.tinte) { g.fillStyle = t.tinte; g.fillRect(0, 0, 640, HOR10 + 2); } return c; });
    // el mar de nubes: una textura que se repite, dibujada por renglones (perspectiva barata)
    this.mares = TRAMOS10.map((t, k) => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
      const P = [['#c4cbf0', '#dfe3fa', '#ffffff'], ['#4c4a86', '#625f9e', '#7d7ab8'], ['#e2a0a8', '#f6bfb4', '#ffe0c4']][k];
      g.fillStyle = P[0]; g.fillRect(0, 0, 512, 128); let r = 5; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
      for (let i = 0; i < 90; i++) { const x = rnd() * 256, y = rnd() * 128, w = 12 + rnd() * 26, h = 4 + rnd() * 7; for (const [dy, q, m] of [[0, P[1], 1], [-2, P[2], 0.6]]) for (const ox of [-256, 0, 256, 512]) for (const oy of [-128, 0, 128]) { g.fillStyle = q; g.beginPath(); g.ellipse(x + ox, y + oy + dy, w * m, h * m, 0, 0, 7); g.fill(); } }
      return c; });
  },
  empezarTramo() {
    const T1 = TRAMOS10[this.tramo];
    this.s = 0; this.v = V10.crucero; this.x = 0; this.camx = 0; this.giro = 0; this.est = this.est || 0; this.abordo = this.abordo || 0; this.turbo = 0; this.golpes = 0; this.cool = 0; this.sacudir = 0; this.lento = 0; this.arrastre = 0;
    this.cosas = []; this.tiros = []; this.parts = []; this.vela = null; this.dicho = 0; this.charla = null; this.alerta = null; this.final = 0;
    T1.cosas.split('').forEach((c, i) => {
      const s = 500 + i * SEP10, x = this.senda(s);
      if (c === 'e') for (let k = 0; k < 4; k++) this.cosas.push({ t: 'est', s: s + k * 34, x: this.senda(s + k * 34), y: 26 });
      if (c === 'a') this.cosas.push({ t: 'arco', s, x, y: 0 });
      if (c === 'm') this.cosas.push({ t: 'nim', s, x: x + 20, y: 34 });
      if (c === 'n') this.cosas.push({ t: 'nube', s, x, y: 0, hp: 2 });
      if (c === 'g' || c === 'f') this.cosas.push({ t: 'rayo', pide: c, s, x, y: 0, on: c === 'f', reloj: null });
    });
    this.largo = 500 + T1.cosas.length * SEP10;
  },
  senda(s) { return Math.sin(s / 420) * 62 + Math.sin(s / 170 + this.tramo) * 26; },   // por dónde va Papá
  decir(q, s, t) { this.charla = { q, L: wrapLines(s, 32), t: t || Math.max(2.4, s.length * 0.075) }; tone(VOZ[q] || 700, now(), 0.05, 'square', 0.03); },
  avisar(s, t = 1.6, c = '#ffd23f') { this.alerta = { s, t, c }; },
  gas() { return inp.gas || inp.a; }, frenando() { return inp.freno || inp.bRojo; },   // inp.b también se prende con X, que acá tira burbujas
  // ---------- update ----------
  update(dt) {
    this.tf += dt;
    if (this.menu) { this.menuUpdate(); return; }
    if (this.fase === 'pres') { if (this.tf > 0.6 && (inp.p.a || inp.p.start)) { SFX.ok(); this.fase = 'vuela'; this.tf = 0; } return; }
    if (this.fase === 'ido') return;
    if (inp.p.start && this.fase !== 'fin') { this.menu = { op: 0, ops: ['Seguir', 'Empezar el tramo de nuevo', 'Descansar un rato'] }; SFX.ok(); return; }
    if (this.charla && (this.charla.t -= dt) <= 0) this.charla = null;
    if (this.alerta && (this.alerta.t -= dt) <= 0) this.alerta = null;
    this.cool -= dt; if (this.sacudir > 0) this.sacudir -= dt; if (this.lento > 0) this.lento -= dt;
    this.mover(dt); this.moverCosas(dt); this.moverTiros(dt);
    for (const p of this.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; } this.parts = this.parts.filter(p => p.t < p.vida);
    if (this.fase === 'fin') { this.updateFin(dt); return; }
    this.disparar();
    if (this.fase === 'vuela') {
      const C = CHARLA10[this.tramo], u = this.s / this.largo;
      if (this.dicho < C.length && u >= C[this.dicho][0] && !this.charla) { this.decir(C[this.dicho][1], C[this.dicho][2]); this.dicho++; }
      if (this.s > this.largo && (!this.charla || this.s > this.largo + 500)) this.empezarVela();
    } else if (this.fase === 'vela') this.moverVela(dt);
  },
  mover(dt) {
    const g = this.fase !== 'fin' && this.gas(), f = this.fase !== 'fin' && this.frenando() && !g;
    if (this.turbo > 0) this.turbo -= dt; const obj = this.lento > 0 ? 50 : this.turbo > 0 ? 250 : f ? V10.min : g ? V10.max : V10.crucero, a = f || this.lento > 0 || this.turbo > 0 ? 300 : g ? 190 : 90;
    this.v += Math.sign(obj - this.v) * Math.min(Math.abs(obj - this.v), a * dt);
    this.s += this.v * dt; this.total += dt;
    const x = this.senda(this.s + Z010); this.giro += (((this.senda(this.s + 90) - x) * 0.6) - this.giro) * Math.min(1, dt * 4);
    this.x = x; this.camx += (this.x * 0.72 - this.camx) * Math.min(1, dt * 5); this.arrastre += this.giro * dt * 1.4;
  },
  aro(o) { return o.s - this.s; },   // distancia a la cámara
  moverCosas(dt) {
    let aviso = null;
    for (const o of this.cosas) {
      const z = o.s - this.s, d = z - Z010;
      if (o.t === 'est') {
        if (d < 6 && !o.ya) { o.ya = true; if (Math.abs(o.x - this.x) < 40) { o.fuera = true; this.sumar(); this.chispas(o.x, 26, 4, ['#ffd23f', '#fff8c8']); } }
      } else if (o.t === 'nube') {
        if (o.v) { o.s += o.v * dt; o.x += (this.x - o.x) * Math.min(1, dt * 1.5); }
        if (d < 420 && d > 0 && !aviso) aviso = ['¡Burbujas! (L1)', '#9fe0ff'];
        if (d < 8 && !o.ya) { o.ya = true; o.fuera = true; this.golpe('¡Puf! ¡Nubazo!'); this.chispas(o.x, 20, 14, ['#6a68a0', '#9a98cc']); }
      } else if (o.t === 'arco') {
        if (d < 420 && d > 0 && !aviso) aviso = this.v > 150 ? ['¡Así, a fondo!', '#9dffa0'] : ['¡Arcoíris! ¡ACELERÁ! (RT)', '#ffd23f'];
        if (d < 6 && !o.ya) { o.ya = true; this.sumar(); if (this.v > 150) { this.sumar(); this.turbo = 0.9; this.avisar('¡Turbo arcoíris!', 1.4, '#ffb0e0'); SFX.gorro(); } else this.avisar('¡Qué lindo arcoíris!', 1.2, '#ffb0e0'); this.chispas(this.x, 50, 18, ['#ff5a78', '#ffd23f', '#5ac86a', '#5aa8f0', '#c9a8f0']); }
      } else if (o.t === 'nim') {
        if (d < 230 && d > 0 && !aviso) aviso = this.v < 90 ? ['¡Así, despacito!', '#9dffa0'] : ['¡Un Nimbito! ¡FRENÁ! (LT)', '#ff9a8a'];
        if (d < 8 && !o.ya) { o.ya = true; if (this.v < 90) { o.fuera = true; this.abordo++; this.sumar(); this.sumar(); this.avisar('¡Nimbito a bordo!', 1.4, '#9dffa0'); SFX.control(); this.chispas(this.x, 40, 10, ['#ffffff', '#ffd23f']); } else this.avisar('¡Chau, Nimbito!', 1.2, '#9fe0ff'); }
      } else if (o.t === 'rayo') {
        const lejos = this.golpes >= 4 ? 620 : 540;
        if (o.reloj === null && d < lejos) {   // el rayo se programa según la velocidad de crucero: siempre hay tiempo de hacer caso
          const llega = d / V10.crucero; o.reloj = 0; if (o.pide === 'g') { o.cae = llega - (this.golpes >= 4 ? 0.2 : 0.45); o.para = o.cae + 1.8; } else { o.cae = 0; o.para = llega + (this.golpes >= 4 ? 0.2 : 0.7); }
        }
        if (o.reloj !== null) { o.reloj += dt; const antes = o.on; o.on = o.reloj >= o.cae && o.reloj < o.para; o.carga = !o.on && o.reloj < o.cae; if (o.on && !antes) { noise(now(), 0.35, 0.12, 200); } }
        if (d > 0 && o.reloj !== null && !aviso) {
          if (o.on) aviso = d / Math.max(40, this.v) > o.para - o.reloj + 0.1 ? ['¡Así, despacito!', '#9dffa0'] : ['¡FRENÁ! (LT)', '#ff9a8a'];
          else if (o.carga) aviso = d / this.v < o.cae - o.reloj - 0.1 ? ['¡Así, a fondo!', '#9dffa0'] : ['¡ACELERÁ! (RT)', '#ffd23f'];
          else aviso = ['¡Ahora sí, pasá!', '#9dffa0'];
        }
        if (d < 8 && !o.ya) {
          o.ya = true;
          if (o.on) this.golpe('¡Ay, qué cosquillas!');
          else { this.sumar(); this.avisar(['¡Bien ahí!', '¡Genia!', '¡Pasamos!', '¡Qué equipo!'][Math.floor(Math.random() * 4)], 1, '#9dffa0'); tone(784, now(), 0.08, 'triangle', 0.08); tone(1175, now() + 0.08, 0.15, 'triangle', 0.08); }
        }
      }
    }
    this.cosas = this.cosas.filter(o => !o.fuera && o.s - this.s > 14);
    this.consejo = aviso;
  },
  sumar() { const ll = this.est >= LLENO10; this.est = Math.min(LLENO10, this.est + 1); tone(1318 + this.est * 90, now(), 0.09, 'triangle', 0.07); if (!ll && this.est === LLENO10) { this.avisar('¡Burbuja gigante lista! (R1)', 1.8, '#ffb0e0'); SFX.control(); } },
  golpe(s) { this.golpes++; this.lento = 0.7; this.sacudir = 0.5; this.est = Math.max(0, this.est - 2); this.avisar(s, 1.4, '#ffb0b0'); SFX.bump(); noise(now(), 0.3, 0.1, 400); },
  chispas(x, y, n, cols, z = Z010) { for (let i = 0; i < n; i++) this.parts.push({ x, y, z, vx: (Math.random() - 0.5) * 130, vy: (Math.random() - 0.3) * 110, t: 0, vida: 0.5 + Math.random() * 0.4, c: cols[i % cols.length] }); },
  // ---------- burbujas ----------
  blanco() {   // puntería sola: la nube más cercana; si no hay, la vela
    let m = null; for (const o of this.cosas) if (o.t === 'nube' && o.s - this.s > Z010 && o.s - this.s < 480 && (!m || o.s < m.s)) m = o;
    return m || (this.vela && this.vela.dist < 330 && !this.vela.rota ? this.vela : null);
  },
  disparar() {
    if ((inp.l1 || inp.x) && this.cool <= 0) {
      this.cool = 0.26; this.tiros.push({ x: this.x + (this.lado = -(this.lado || 1)) * 26, y: 22, z: Z010 + 4, o: this.blanco(), t: 0 }); tone(900 + Math.random() * 300, now(), 0.09, 'sine', 0.07, null, 1600);
      if (this.vela && this.vela.dist >= 330 && !this.blanco() && !this.alerta) this.avisar('¡Está lejos! ¡Acelerá!', 1.2);
    }
    if (inp.p.r1 || inp.p.y) {
      if (this.est >= LLENO10) {
        this.gigante();
      } else { this.avisar(`Faltan ${LLENO10 - this.est} estrellitas`, 1.2); SFX.back(); }
    }
  },
  gigante() { this.est = 0; this.tiros.push({ x: this.x, y: 34, z: Z010 + 4, o: this.vela && !this.vela.rota && this.vela.dist < 420 ? this.vela : this.blanco(), t: 0, grande: true }); tone(260, now(), 0.5, 'sine', 0.14, null, 900); },
  moverTiros(dt) {
    for (const q of this.tiros) {
      q.t += dt; q.z += (q.grande ? 330 : 430) * dt; const o = q.o;
      if (o && !o.fuera) {
        const oz = o === this.vela ? o.dist : o.s - this.s, k = Math.min(1, dt * 7), ty = o === this.vela ? VELA10 : 26; q.x += (o.x - q.x) * k; q.y += (ty - q.y) * k;
        if (q.z >= oz) {
          q.fin = true;
          if (o === this.vela) this.pegarVela(q.grande); else { o.hp -= q.grande ? 9 : 1; this.chispas(o.x, 28, 5, ['#bfe8ff', '#ffffff'], oz); if (o.hp <= 0) { o.fuera = true; this.chispas(o.x, 26, 14, ['#ffffff', '#bfe8ff', '#ffd6f0'], oz); this.sumar(); tone(600, now(), 0.15, 'sine', 0.08, null, 1200); } }
        }
      }
      if (q.t > 1.6) q.fin = true;
    }
    this.tiros = this.tiros.filter(q => !q.fin);
  },
  // ---------- el barco pirata ----------
  empezarVela() {
    this.fase = 'vela'; this.tf = 0; this.vela = { dist: 520, x: this.x, hp: this.tramo === 2 ? 8 : 6, tira: 3, tv: 0, est: 1 }; this.charla = null;
    this.decir('papa', ['¡Ahí está el Capitán! Acercate y reventale una vela.', '¡Lo alcanzamos otra vez! ¡A la segunda vela!', '¡La última vela es la más dura! ¡Con la burbuja gigante!'][this.tramo], 3.6);
  },
  moverVela(dt) {
    const V = this.vela, C = CHARLA10[this.tramo]; V.tv += dt;
    if (!this.charla && this.dicho < C.length && V.tv > 4) { this.decir(C[this.dicho][1], C[this.dicho][2]); this.dicho++; }   // si vino muy rápido, terminan de charlar acá
    V.x += (this.senda(this.s + 260) + Math.sin(V.tv * 0.6) * 130 - V.x) * Math.min(1, dt * 1.2);
    if (V.rota) {
      V.dist += 260 * dt; V.rota += dt;
      if (V.rota > 2.6) { if (this.tramo >= 2) { this.fase = 'fin'; this.tf = 0; this.cosas = []; this.tiros = []; return; }
        this.tramo++; if (!this.repite) { E.f.tramo10 = this.tramo; guardarAv(); } const e = this.est, tt = this.total; this.empezarTramo(); this.est = e; this.total = tt; this.fase = 'vuela'; this.tf = 0; this.avisar(TRAMOS10[this.tramo].t, 2.2); }
      return;
    }
    // si la burbuja gigante está lista y no se anima a tirarla, Papá la ayuda
    if (this.tramo === 2 && this.est >= LLENO10 && V.dist < 420) { V.espera = (V.espera || 0) + dt; if (V.espera > 9) { V.espera = 0; this.gigante(); this.decir('papa', '¡Esta la tiramos juntos! ¡Ya!', 2.4); } }
    V.dist = Math.max(190, Math.min(560, V.dist + (138 - Math.min(45, V.tv) - this.v) * dt * 1.6));
    // siempre hay estrellitas para llenar la burbuja gigante
    V.est -= dt; if (V.est <= 0) { V.est = 2.3; for (let k = 0; k < 3; k++) { const s = this.s + 420 + k * 34; this.cosas.push({ t: 'est', s, x: this.senda(s), y: 26 }); } }
    V.tira -= dt;
    if (V.tira <= 0 && V.dist < 480 && !this.cosas.some(o => o.t === 'nube')) { V.tira = this.golpes > 3 ? 7 : 5; const s = this.s + V.dist; this.cosas.push({ t: 'nube', s, x: V.x, y: 0, hp: this.golpes > 3 ? 1 : 2, v: 60 }); tone(180, now(), 0.25, 'square', 0.05, null, 90); }
    if (!this.alerta && !this.consejo) this.consejo = V.dist > 330 ? ['¡Acercate! ¡ACELERÁ! (RT)', '#ffd23f'] : this.est >= LLENO10 ? ['¡Burbuja gigante! (R1)', '#ffb0e0'] : this.tramo === 2 && V.hp <= 1 ? ['¡Juntá estrellitas!', '#ffd23f'] : ['¡A la vela! ¡Burbujas! (L1)', '#9fe0ff'];
  },
  pegarVela(grande) {
    const V = this.vela; if (V.rota) return;
    V.hp -= grande ? 9 : 1; this.chispas(V.x, VELA10, grande ? 26 : 5, ['#ffffff', '#bfe8ff', '#ffb0e0'], V.dist); tone(500 + V.hp * 40, now(), 0.1, 'sine', 0.08, null, 900); V.golpe = 0.2;
    if (this.tramo === 2 && !grande && V.hp <= 0) { V.hp = 1; if (!V.dura) { V.dura = true; this.decir('papa', '¡Ya casi! ¡Terminala con la burbuja gigante!', 3); } return; }
    if (V.hp > 0) return;
    V.rota = 0.01; this.sacudir = 0.4; SFX.romper(); SFX.victoria(); this.chispas(V.x, VELA10, 30, ['#7a5a9a', '#ffffff', '#ffd23f'], V.dist); this.cosas = this.cosas.filter(o => o.t !== 'nube');
    this.avisar(['¡Una vela menos!', '¡Dos velas menos!', '¡LA ÚLTIMA VELA!'][this.tramo], 2.2, '#9dffa0');
    this.decir('tormenta', ['¡Mi vela! ¡La acababa de planchar!', '¡Eh! ¡Esa era la del domingo!', '¡Nooo! ¡Me quedé en calzoncillos de barco!'][this.tramo], 2.5);
  },
  updateFin(dt) {
    const p = this.final; this.final += dt;
    if (p < 0.2 && this.final >= 0.2) this.decir('tormentab', '¡Está bien, está bien! ¡Me rindo!', 3);
    if (p < 3.4 && this.final >= 3.4) this.decir('papa', '¡Lo lograste, marinera!', 2.4);
    if (p < 6 && this.final >= 6) this.decir('cata', 'Lo logramos, Pa. Los dos.', 60);
    if (this.final > 7.2 && inp.p.a) { SFX.ok(); this.salir(true); }
  },
  salir(gano) {
    this.fase = 'ido'; if (!this.repite) { E.f.vueltaP10 = { gano }; if (gano) E.f.persec10 = true; } guardarAv(); go('aventura');
  },
  menuUpdate() {
    const m = this.menu;
    if (inp.p.up) { m.op = (m.op + m.ops.length - 1) % m.ops.length; SFX.move(); } if (inp.p.down) { m.op = (m.op + 1) % m.ops.length; SFX.move(); }
    if (inp.p.start || inp.p.b) { this.menu = null; SFX.back(); return; }
    if (!inp.p.a) return; SFX.ok(); this.menu = null;
    if (m.op === 1) { const e = this.est; this.empezarTramo(); this.est = e; this.fase = 'vuela'; this.tf = 0; } if (m.op === 2) this.salir(false);
  },
  // ---------- dibujo ----------
  pro(x, y, z) { const k = Z010 / z; return [160 + this.sh + (x - this.camx) * k + this.giro * (1 - k) * 1.1, HOR10 + (CAM10 - y) * k, k]; },
  draw() {
    this.sh = this.sacudir > 0 ? Math.round((Math.random() - 0.5) * 5) : 0;
    const c = this.cielos[this.tramo], off = ((Math.round(this.arrastre * 0.5) % 640) + 640) % 640;
    ctx.drawImage(c, -off, 0); if (off > 320) ctx.drawImage(c, 640 - off, 0);
    // mar de nubes por renglones
    const mar = this.mares[this.tramo];
    for (let y = HOR10; y < H; y += 2) {
      const z = CAM10 * Z010 / (y - HOR10 + 1.5), w = Math.min(256, 320 * z / Z010 * 0.5), ty = ((Math.floor((this.s + z) * 0.5) % 128) + 128) % 128;
      let tx = (this.camx * 0.5 - this.giro * (z / Z010 - 1) * 0.5) % 256; tx = 128 + (tx + 256) % 256 - w / 2; if (tx < 0) tx += 256; if (tx + w > 512) tx -= 256;
      ctx.drawImage(mar, tx, ty, w, 1, 0, y, W, 2);
    }
    const lista = this.cosas.filter(o => o.s - this.s < 900).map(o => ({ z: o.s - this.s, o })); if (this.vela) lista.push({ z: this.vela.dist, vela: this.vela });
    for (const q of this.tiros) lista.push({ z: q.z, q }); lista.push({ z: Z010, yo: true }); lista.sort((a, b) => b.z - a.z);
    for (const l of lista) if (l.o) this.dibujarCosa(l.o, l.z); else if (l.q) this.dibujarTiro(l.q); else if (l.vela) this.dibujarPirata(l.vela); else this.dibujarBarco();
    for (const p of this.parts) { const [x, y, k] = this.pro(p.x, p.y, p.z), r = Math.max(1, Math.round(3 * Math.min(1, k * 2) * (1 - p.t / p.vida * 0.5))); ctx.fillStyle = p.c; ctx.fillRect(Math.round(x), Math.round(y), r, r); }
    if (this.v > 150) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 8; i++) { const a = i * 0.8 + 0.3, r = 70 + ((T * 260 + i * 47) % 110); ctx.fillRect(Math.round(160 + Math.cos(a) * r * 1.4), Math.round(HOR10 + Math.sin(a) * r), 1 + (r > 120 ? 1 : 0), 1); } }
    this.dibujarHUD();
  },
  dibujarCosa(o, z) {
    const [x, y, k] = this.pro(o.x, o.y, z); if (x < -140 || x > W + 140) return;
    if (o.t === 'est') { if (k > 0.07) hoja10('n_estrellita', 0, x, y + Math.sin(T * 5 + o.s) * 3 * k, k * 1.7); return; }
    if (o.t === 'arco') { ['#ff5a78', '#ffb03a', '#ffe65a', '#5ac86a', '#5aa8f0', '#b48af0'].forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, 6 * k); ctx.beginPath(); ctx.arc(x, y - 6 * k, Math.max(1, (78 - i * 6) * k), Math.PI, 0); ctx.stroke(); }); return; }
    if (o.t === 'nim') { hoja10('n_muneco', 4, x + Math.sin(T * 2) * 6 * k, y + Math.sin(T * 3) * 5 * k, k * 2.6); return; }
    if (o.t === 'nube') { hoja10('n_tormenta', 0, x, y - Math.sin(T * 3) * 4 * k, k * 2.4); return; }
    // rayos: una nube oscura arriba y dos rayos que caen
    const top = this.pro(o.x, 128, z)[1];
    if (o.on) { ctx.globalAlpha = 0.75 + Math.sin(T * 40) * 0.25; for (const d of [-32, 0, 32]) { const [bx] = this.pro(o.x + d, 0, z); const im = IMG.n_rayo, h = Math.round(y - top); if (im && h > 1) { const w = Math.max(1, Math.round(26 * k)), fl = Math.floor(T * 14 + d) % 2; ctx.save(); ctx.translate(Math.round(bx), Math.round(top)); if (fl) ctx.scale(-1, 1); ctx.drawImage(im, 0, RAYO10[0], 18, RAYO10[1], -w >> 1, 0, w, h); ctx.restore(); } } ctx.globalAlpha = 1; }
    else if (o.carga) { const q = Math.max(0, 1 - (o.cae - o.reloj) / 4), n = 2 + Math.floor(q * 5); ctx.fillStyle = '#ffe680'; for (let i = 0; i < n; i++) if (Math.floor(T * 12 + i * 3) % 3) ctx.fillRect(Math.round(x + (Math.sin(i * 9 + Math.floor(T * 9)) * 40) * k), Math.round(top + 6 * k + i % 3 * 5 * k), Math.max(1, Math.round(3 * k)), Math.max(1, Math.round(9 * k))); }
    hoja10('n_tormenta', 0, x - 26 * k, top + 10 * k, k * 2); hoja10('n_tormenta', 0, x + 28 * k, top + 8 * k, k * 2);
  },
  dibujarTiro(q) {
    const [x, y, k] = this.pro(q.x, q.y, q.z); hoja10('n_burbuja', 0, x, y, k * (q.grande ? 4.6 : 1.5));
    if (q.grande) for (let i = 0; i < 4; i++) { const a = T * 5 + i * 1.57; hoja10('n_estrellita', 0, x + Math.cos(a) * 16 * k, y - 26 * k + Math.sin(a) * 14 * k, k * 0.9); }
  },
  dibujarPirata(V) {
    const [x, y, k0] = this.pro(V.x, 0, V.dist), f = Math.min(3, this.tramo + (V.rota ? 1 : 0)), k = k0 * KP10; if (V.golpe > 0) V.golpe -= 1 / 60;
    hoja10('n_pirata', f, x + (V.golpe > 0 ? Math.sin(T * 60) * 2 : 0), y + Math.sin(T * 2) * 2, k);
    if (!V.rota) { const m = this.tramo === 2 ? 8 : 6, h = 32, bx = Math.round(x + 26 * k + 4), by = Math.round(y - 60 * k), q = Math.round(h * Math.max(0, V.hp) / m); ctx.fillStyle = '#28180f'; ctx.fillRect(bx - 1, by - 1, 6, h + 2); ctx.fillStyle = '#ff8ac0'; ctx.fillRect(bx, by + h - q, 4, q); }   // cuánto le falta a la vela
  },
  dibujarBarco() {
    const [x] = this.pro(this.x, 0, Z010), b = Math.sin(T * 2.6) * 2, y = 179 + b - (this.v - V10.crucero) * 0.05;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(Math.max(-0.14, Math.min(0.14, this.giro * 0.012)) + (this.lento > 0 ? Math.sin(T * 30) * 0.04 : 0));
    // el brillo de la brújula: por eso vuela
    if (this.gas() && this.fase !== 'fin') { ctx.fillStyle = 'rgba(255,230,120,0.5)'; for (const d of [-26, 0, 26]) ctx.fillRect(d - 2, -8, 5, 8 + Math.floor(T * 20 + d) % 4 * 2); }
    const im = IMG.n_barco; if (im) ctx.drawImage(im, (Math.floor(T * 4) % 2) * 100, 0, 100, 90, -50, -90, 100, 90);
    for (let i = 0; i < Math.min(4, this.abordo); i++) hoja10('n_muneco', Math.floor(T * 3 + i) % 3 ? 0 : 7, [15, -17, 6, -8][i], -17 - (i > 1 ? 3 : 0), 0.6); ctx.restore();
  },
  dibujarHUD() {
    // estrellitas de la burbuja gigante
    const ll = this.est >= LLENO10; panel(4, 164, 82, 13, 'rgba(30,18,50,0.85)', ll && Math.floor(T * 5) % 2 ? '#ffffff' : '#ffd23f'); hoja10('n_estrellita', 0, 12, 176);
    for (let i = 0; i < LLENO10; i++) { ctx.fillStyle = i < this.est ? (ll ? '#ff9ad8' : '#ffd23f') : '#4a3a68'; ctx.fillRect(20 + i * 6, 168, 5, 5); } drawText('R1', 68, 167, ll ? '#ff9ad8' : '#7a6a98');
    // avance
    panel(234, 164, 82, 13, 'rgba(30,18,50,0.85)', '#ffd23f');
    for (let t = 0; t < 3; t++) { const u = t < this.tramo ? 1 : t > this.tramo ? 0 : this.fase === 'vuela' ? Math.min(1, this.s / this.largo) * 0.8 : this.fase === 'vela' ? 0.8 : this.fase === 'pres' ? 0 : 1; ctx.fillStyle = '#4a3a68'; ctx.fillRect(238 + t * 25, 168, 23, 5); ctx.fillStyle = '#9dffa0'; ctx.fillRect(238 + t * 25, 168, Math.round(23 * u), 5); }
    // charla: no frena el juego
    if (this.charla) {
      const q = this.charla, izq = q.q === 'cata', h = 26, x = izq ? 4 : 24, w = 292; panel(x, 3, w, h, 'rgba(255,250,240,0.93)', '#28180f');
      const fx0 = izq ? 6 : 292; ctx.fillStyle = izq ? '#bfe2f0' : q.q === 'papa' ? '#ffd9b0' : '#b8b0e0'; ctx.fillRect(fx0, 5, 22, 22);
      if (q.q === 'tormentab' && IMG.cara_tormentab_contento) ctx.drawImage(IMG.cara_tormentab_contento, 22, 0, 88, 88, fx0, 5, 22, 22); else if (IMG['cara_' + q.q + '_contento'] || izq) dibujarCaraChica(q.q, fx0, 5); else { const im = IMG[SPR.capitan10.img]; if (im) ctx.drawImage(im, 5, 0, 24, 24, fx0, 5, 22, 22); }
      q.L.slice(0, 2).forEach((l, i) => drawText(l, izq ? 33 : 30, (q.L.length > 1 ? 6 : 12) + i * 11, '#28180f'));
    }
    const a = this.alerta ? [this.alerta.s, this.alerta.c] : this.consejo && this.fase !== 'fin' ? this.consejo : null;
    if (a) { const w = textWidth(a[0]) + 12; const y = this.charla ? 33 : 5; panel(160 - w / 2, y, w, 13, 'rgba(30,18,50,0.85)', a[1]); drawTextCenter(a[0], 160, y + 3, a[1]); }
    if (this.fase === 'pres') {
      ctx.fillStyle = 'rgba(20,14,40,0.4)'; ctx.fillRect(0, 0, W, H); panel(28, 22, 264, 136, 'rgba(40,24,60,0.95)', '#ffd23f');
      drawTextCenter('¡Papá al timón!', 160, 29, '#ffd23f'); drawTextCenter('Él dobla. ¡Vos hacés lo demás!', 160, 42, '#fff');
      [['RT', 'o A', 'acelerar'], ['LT', 'o B', 'frenar'], ['L1', 'o X', 'burbujas'], ['R1', 'o Y', 'burbuja gigante']].forEach((q, i) => { const y = 59 + i * 15; panel(56, y - 3, 24, 13, '#6a4a9a', '#ffd23f'); drawText(q[0], 60, y, '#fff'); drawText(q[1], 86, y, '#b8a8d8'); drawText(q[2], 122, y, '#fff'); });
      drawTextCenter('Estrellitas = burbuja gigante', 160, 121, '#9fe0ff'); if (Math.floor(this.tf * 2) % 2 === 0) drawTextCenter('A: ¡a volar!', 160, 142, '#ffd23f');
    }
    if (this.fase === 'fin') {
      // el sombrero con pluma se le vuela al Capitán y cae en el Estrella del Mar
      const u = Math.min(1, this.final / 3.2), x = 160 + Math.sin(u * 9) * 40 * (1 - u), y = 56 + u * 62; hoja10('n_sombrero', 0, x, y, 0.6 + u * 0.6);
      if (this.final > 7.2 && Math.floor(T * 2) % 2) drawTextCenter('A: seguir', 160, 52, '#ffd23f', 1, '#28180f');
    }
    if (this.menu) { const m = this.menu; panel(34, 60, 252, 62, 'rgba(40,24,60,0.95)', '#ffd23f'); drawTextCenter('Pausa', 160, 66, '#ffd23f'); m.ops.forEach((o, i) => drawTextCenter((i === m.op ? '> ' : '  ') + o + (i === m.op ? ' <' : '  '), 160, 81 + i * 13, i === m.op ? '#ffd23f' : '#d8c8f0')); }
  },
};

/* =====================================================================
   LA HISTORIA
   ===================================================================== */
const niv10 = () => E.f.niv10 || 0;   // caminos ganados (0 a 5)
const TRIPU10 = [['caro', 84], ['mia', 106], ['nico', 134], ['iony', 158], ['chip', 184]];
function corazon10(x, y, c, a) {
  ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.fillStyle = c; x = Math.round(x); y = Math.round(y);
  ctx.fillRect(x - 3, y - 2, 2, 2); ctx.fillRect(x + 1, y - 2, 2, 2); ctx.fillRect(x - 4, y - 1, 8, 2); ctx.fillRect(x - 3, y + 1, 6, 1); ctx.fillRect(x - 2, y + 2, 4, 1); ctx.fillRect(x - 1, y + 3, 2, 1); ctx.globalAlpha = 1;
}
function fxAbrazo10(x, y) {
  const L = Array.from({ length: 14 }, (_, i) => ({ a: (Math.random() - 0.5) * 44, v: 14 + Math.random() * 22, f: Math.random() * 6, c: ['#ff4d6d', '#ff8fb1', '#ffd23f'][i % 3], t0: i * 0.12 }));
  efecto({ dur: 4, draw() { for (const h of L) { const t = this.t - h.t0; if (t > 0) corazon10(x + h.a + Math.sin(t * 3 + h.f) * 4, y - h.v * t, h.c, 2 - t); } } });
  [0, 4, 7, 12, 16].forEach((st, i) => tone(NOTE('C5') * Math.pow(2, st / 12), now() + i * 0.13, 0.4, 'sine', 0.08));
}
function fxConfeti10(s = 5) {
  const L = Array.from({ length: 40 }, (_, i) => ({ x: Math.random() * W, y: -Math.random() * 90, v: 26 + Math.random() * 34, c: ['#ff4d6d', '#ffd23f', '#3cb44b', '#5aa8f0', '#c9a8f0'][i % 5] }));
  efecto({ dur: s, draw() { for (const p of L) { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x + Math.sin(this.t * 4 + p.v) * 4), Math.round(p.y + p.v * this.t), 2, 3); } } });
}
// las nubecitas que pasan por adelante mientras el barco sube
function nubesPasan10(n, vel) { for (let i = 0; i < n; i++) { const y = ((i * 71 + T * (vel + i % 3 * 14)) % 240) - 30, x = (i * 97) % 340 - 10; ctx.globalAlpha = 0.7; ctx.fillStyle = '#ffffff'; for (const [dx, dy, r] of [[0, 0, 11], [13, 2, 9], [-12, 3, 8]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; } }

// ---------- PRÓLOGO: el barco sube entre las nubes ----------
ESC.ncubierta = {
  fondo: 'cubierta', piso: 170, inicio: 60, musica: 'historieta',
  actores: () => [{ id: 'nico', x: 150, dir: -1 }, { id: 'caro', x: 180, dir: -1 }, { id: 'chip', x: 215, dir: -1 }, { id: 'mia', x: 248, dir: -1 }, { id: 'iony', x: 272, dir: -1 }, { id: 'coco', x: 87, y: 23, capa: 1 }],
  dibujarFrente() { if (this.sube) nubesPasan10(9, 60); },
  entrar: function* () {
    if (F('intro10')) { yield IR('npuerto', 62); return; }
    const S = ESC.ncubierta; S.sube = false;
    yield ESPERA(0.5);
    yield D('caro', 'contento', 'Los nueve fragmentos apuntan... ¿para arriba? ¡La última isla está en el cielo!');
    yield D('cata', 'contento', 'Ahí está Papá. Lo siento en la panza.');
    yield D('chip', 'asustado', '¿En el cielo? ¿Y cómo sube un barco al cielo?');
    yield D('iony', 'riendo', 'Con globos de la Isla de los Globos, viento de la caracola... ¡y un empujoncito!');
    S.sube = true; for (let i = 0; i < 5; i++) { tone(260 + i * 90, now(), 0.35, 'sine', 0.08); yield ESPERA(0.22); }
    yield D('nico', 'riendo', '¡Subimos! ¡Agarren la sopa, que se vuelca para abajo!');
    yield D('mia', 'contento', '¡Miren esas nubecitas! ¡Tienen patitas!');
    yield D('cata', 'enojado', 'Aguantá, Pa. ¡Ya llegamos!');
    setF('intro10'); setF('intro');
    yield CARTEL('El Estrella del Mar llega a la Isla de las Nubes...', 2.8);
    S.sube = false;
    yield IR('npuerto', 62);
  },
};

// ---------- EL PUERTO DE NUBES ----------
ESC.npuerto = {
  fondo: 'n_puerto', piso: 166, inicio: 62, xmin: 14, musica: 'nubes',
  salidas: { der: { a: 'npirata', x: 24, si: () => niv10() >= 5, no: 'El castillo está lejos. Primero hay que cruzar los caminos de nubes.' } },
  actores: () => TRIPU10.map(([id, x]) => ({ id, x, dir: 1 })).concat([{ id: 'coco', x: 56, y: 26, dir: 1, capa: 1 }], F('nimbos10') ? nimbos10() : []),
  update(dt) {   // los Nimbitos pasean distraídos
    if (ocupado()) return;
    for (const id in ACT) { const a = ACT[id]; if (!a.pasea) continue; a.tp = (a.tp || 0) - dt; if (a.tp <= 0) { a.tp = 1 + Math.random() * 3; a.anim = Math.random() < 0.6 ? 'c' : 'q'; if (Math.random() < 0.5) a.dir *= -1; } if (a.anim === 'c') { a.x += a.dir * 14 * dt; if (a.x < 206) a.dir = 1; if (a.x > 304) a.dir = -1; } }
  },
  entrar: function* () {
    if (E.f.vuelta10) { const v = E.f.vuelta10; E.f.vuelta10 = null; guardarAv(); yield* despuesDelCamino10(v); return; }
    if (F('nimbos10')) return;
    yield ESPERA(0.4);
    yield D('cata', 'sorprendido', '¡Un puerto hecho de nubes! Y allá arriba... ¡el barco del Capitán Tormenta!');
    yield D('caro', 'triste', 'El camino está todo roto, Cata. Hay huecos por todos lados.');
    ACT.nimbo = mkAct({ id: 'nimbo', x: 330, dir: -1 }); yield CAMINA('nimbo', 226, 45); SFX.bump(); ACT.nimbo.dir = 1; yield ESPERA(0.5); ACT.nimbo.dir = -1;
    yield D('nimbo', 'riendo', '¡Hola! Perdón, no miraba. Nunca miramos. ¡Somos los Nimbitos!');
    yield D('nimbo', 'triste', 'Queremos volver a nuestra casa, al lado del castillo. Pero caminamos distraídos y siempre nos caemos.');
    yield D('mia', 'contento', 'Dice que si los guiamos, ellos arreglan el camino al caminar. ¡Y podemos subir!');
    yield D('cata', 'riendo', '¡Trato hecho, Nimbo! Yo les aviso qué hacer.');
    yield D('caro', 'contento', 'Les dibujé un plano para armar puentecitos. ¡Es re fácil!');
    setF('nimbos10'); delete ACT.nimbo; for (const a of nimbos10()) ACT[a.id] = mkAct(a);
    yield D('narrador', '', 'Andá al cartel del camino, a la derecha, y apretá A.');
  },
  dibujarFondo() {   // el cartel del camino
    const x = 296, y = 166; ctx.fillStyle = '#8a5a3a'; ctx.fillRect(x - 2, y - 30, 4, 30); panel(x - 15, y - 40, 30, 16, '#c98a54', '#6a4028'); drawTextCenter(niv10() >= 5 ? '>>' : `${Math.min(5, niv10() + 1)}/5`, x, y - 36, '#fff');
    // los que ya llegaron saludan desde el castillo
    for (let i = 0; i < niv10() * 2; i++) hoja10('n_muneco', Math.floor(T * 3 + i) % 4 ? 0 : 7, 204 + i * 9, 88 + (i % 2) * 3, 0.5);
  },
  cosas: [
    { id: 'camino', n: 'Camino de nubes', x: 296, y: 116, a: function* () {
        if (niv10() >= 5) {
          const r = yield ELIGE(['Seguir al castillo', 'Jugar otra vez un camino', 'Nada']);
          if (r === 0) yield IR('npirata', 24); if (r === 1) yield* repetirCamino10(); return;
        }
        const n = niv10() + 1; yield D('cata', 'contento', `Camino ${n}: ${NIVELES10[n].t} ¿Vamos?`);
        const r = yield ELIGE(['¡Vamos, Nimbitos!', 'Todavía no']); if (r === 0) { go('nubes10', { n }); yield ESPERA(1); }
      } },
    { id: 'nimbo', act: 'nimbo', n: 'Nimbo', y: 140, si: () => F('nimbos10'), a: function* () { yield D('nimbo', 'riendo', niv10() >= 5 ? '¡Ya estamos en casa! El castillo queda para allá. ¡Te acompañamos!' : ['Yo iba para... mmm... ¿para dónde iba?', '¿Vos también te caés? Yo hoy, cuatro veces.', 'Cuando caemos de muy alto hacemos ¡boing! Da risa, no duele.'][Math.floor(Math.random() * 3)]); } },
    ...TRIPU10.map(([id]) => ({ id, act: id, n: NOMBRES[id], y: 128, a: function* () { yield* charlaTripu10(id); } })),
    { id: 'bote', n: 'Barco', x: 28, y: 130, a: function* () { yield IR('ncamarote', 92); } },
  ],
};
const nimbos10 = () => [{ id: 'nimbo', x: 226, dir: -1, pasea: true }, { id: 'nim2', spr: 'nimbo', x: 252, dir: 1, pasea: true, capa: -1 }, { id: 'nim3', spr: 'nimbo', x: 280, dir: -1, pasea: true, capa: -1 }];
function* charlaTripu10(id) {
  const T1 = { caro: ['contento', 'El puente se pone antes del hueco, no arriba del hueco. ¡Lo aprendí cayéndome!'], mia: ['contento', 'Los Nimbitos no son tontos. Es que van pensando en cosas lindas.'], nico: ['riendo', 'Probé una nube. Tiene gusto a merengue. No le digas a nadie.'],
    iony: ['riendo', 'Con X el tiempo se queda quieto para pensar. ¡Lo inventé yo! Bueno, casi.'], chip: ['asustado', '¡No mires para abajo! ¡Yo tampoco miro! ¿Ya terminamos?'] };
  yield D(id, ...T1[id]);
}
function* despuesDelCamino10(v) {
  yield ESPERA(0.4);
  if (!v.gano) { yield D('nimbo', 'contento', '¡No pasa nada! Cuando quieras probamos de nuevo.'); return; }
  if (v.repite) { yield D('nimbo', 'riendo', '¡Otra vez, otra vez! ¡Qué divertido!'); return; }
  if (F('camino10_' + v.n)) return;
  setF('camino10_' + v.n); SFX.victoria(); for (const id of ['nimbo', 'nim2', 'nim3']) if (ACT[id]) ACT[id].anim = 'fiesta';
  yield ESPERA(0.6);
  if (v.n === 1) { yield D('nimbo', 'riendo', '¡Cruzamos! ¡Y sin caernos! Bueno, casi.'); yield D('iony', 'contento', 'La que sigue es una bajada altísima. Les armé paraguas con las servilletas de Nico.'); yield D('nico', 'triste', '¿Mis servilletas?'); }
  if (v.n === 2) { yield D('nimbo', 'riendo', '¡Volamos con paraguas! ¡Yo quiero ir a la escuela así!'); yield D('chip', 'contento', 'En el próximo hay que saber frenar. Mirá, así: ¡ALTO! Yo les enseño.'); if (ACT.nim2) { ACT.nim2.anim = 'q'; } yield D('nimbo', 'contento', '¡Altoooo! ¡Qué bien me sale!'); }
  if (v.n === 3) { yield D('nimbo', 'riendo', '¡Todos para el mismo lado! Eso nunca nos había pasado.'); yield D('nico', 'riendo', 'Ahora les presto mis cucharitas de helado. ¡Son buenísimas para cavar en las nubes!'); yield D('nimbo', 'contento', '¡Y para comer nube!'); }
  if (v.n === 4) { yield D('nimbo', 'riendo', '¡Cavamos un montón! Falta un solo camino. El más largo.'); yield D('caro', 'contento', 'Ese lo hacemos entre todos. Yo te marco los lugares en el mapa.'); yield D('iony', 'contento', 'Yo sumo un puente más.'); yield D('mia', 'contento', 'Y yo les pido que caminen despacito.'); yield D('chip', 'riendo', '¡Y yo los aliento con los ojos cerrados!'); }
  if (v.n < 5) { yield D('narrador', '', `¡Abrieron el camino ${v.n + 1}! Volvé al cartel cuando quieras.`); for (const id of ['nimbo', 'nim2', 'nim3']) if (ACT[id]) ACT[id].anim = 'q'; return; }
  yield D('nimbo', 'riendo', '¡LLEGAMOS! ¡Estamos en casa! ¡Gracias, Cata! ¡Gracias, gracias, gracias!');
  yield D('nimbo', 'contento', 'Nadie nos había cuidado así. Si un día necesitás algo... contá con nosotros.');
  yield D('cata', 'contento', 'Gracias, Nimbo. Ahora voy a buscar a mi papá.');
  yield D('chip', 'contento', 'Vamos con vos, Cata. Yo voy temblando, pero voy.');
  yield D('narrador', '', 'El camino al barco pirata está abierto. ¡A la derecha!');
}
function* repetirCamino10() {
  const r = yield ELIGE([1, 2, 3, 4, 5].map(n => NIVELES10[n].t).concat(['Mejor no'])); if (r < 5) { go('nubes10', { n: r + 1, repite: true }); yield ESPERA(1); }
}

// ---------- EL BARCO PIRATA ----------
const CELDA10 = 262;   // centro de la celda en el fondo
ESC.npirata = {
  fondo: 'n_pirata', piso: 166, inicio: 24, xmin: 10, xmax: () => F('libre10') ? 312 : 226, get pared() { return F('llave10') ? '¡Tengo la llave! Aprieto A y abro la celda.' : '¡Papá está del otro lado de las rejas!'; },
  musica: () => F('persec10') ? 'historieta' : F('trato10') ? 'cristal' : 'torre',
  salidas: { izq: { a: 'npuerto', x: 280, dir: -1 } },
  actores: () => {
    const L = [];
    if (F('libre10')) L.push({ id: 'papa', x: F('persec10') ? 92 : 200, dir: F('persec10') ? 1 : -1 }); else L.push({ id: 'papa', x: CELDA10, dir: -1, capa: -2 });
    if (F('persec10')) L.push({ id: 'tormenta', spr: 'capitan10sin', x: 190, dir: -1 }, { id: 'caro', x: 40, dir: 1 }, { id: 'mia', x: 24, dir: 1 }, { id: 'chip', x: 122, dir: 1, capa: -1 });
    else if (!F('trato10')) L.push({ id: 'tormenta', spr: 'capitan10', x: 170, dir: -1 });
    else if (!F('llave10')) L.push({ id: 'nimbo', x: 60, dir: 1 });
    return L;
  },
  // la celda va detrás de Cata y delante de Papá
  dibujarFrente() {
    if (F('libre10') || this.abre) return;
    // el fondo de la celda es opaco: se vuelve a dibujar a Papá adentro y, encima, solamente los fierros
    if (!IMG.n_fierros && IMG.n_celda) { const c = document.createElement('canvas'); c.width = 60; c.height = 72; const g = c.getContext('2d'); g.drawImage(IMG.n_celda, 0, 0, 60, 72, 0, 0, 60, 72);
      try { const d = g.getImageData(0, 0, 60, 72), p = d.data; for (let i = 0; i < p.length; i += 4) { const mx = Math.max(p[i], p[i + 1], p[i + 2]), mn = Math.min(p[i], p[i + 1], p[i + 2]), candado = p[i] > 170 && p[i + 2] < 120, fierro = mx > 62 && (mx - mn) < mx * 0.22, borde = (i / 4) / 60 < 14 || (i / 4) / 60 > 66; if (!candado && !fierro && !borde) p[i + 3] = 0; } g.putImageData(d, 0, 0); } catch (e) { g.clearRect(8, 14, 44, 50); } IMG.n_fierros = c; }
    this.reja(0); if (ACT.papa) dibujarActor(ACT.papa); if (IMG.n_fierros) ctx.drawImage(IMG.n_fierros, CELDA10 - 30, 95);
  },
  dibujarFondo() { if (F('libre10') || this.abre) this.reja(1); },
  reja(f) { hoja10('n_celda', f, CELDA10, 167); },
  entrar: function* () {
    const S = ESC.npirata; S.abre = false;
    if (F('persec10')) { if (!F('fin10')) yield* rendicion10(); else yield IR('nfiesta', 60); return; }
    if (F('libre10')) {
      const v = E.f.vueltaP10; E.f.vueltaP10 = null; guardarAv(); yield ESPERA(0.3);
      yield D('papa', 'contento', v ? 'Descansemos un ratito, marinera. Cuando digas, seguimos.' : '¡El Capitán se escapa con los mapas! ¿Vamos, marinera?'); yield* salirAPerseguir10(); return;
    }
    if (F('llave10')) return;
    if (F('trato10')) { yield* pieza10(); return; }
    yield* trato10();
  },
  cosas: [
    { id: 'celda', n: 'Celda de Papá', x: 226, y: 104, w: 40, si: () => !F('libre10'), usar: { llave10: function* () { yield* abrirCelda10(); }, brujula10: function* () { yield* abrirCelda10(); } }, a: function* () { if (F('llave10')) yield* abrirCelda10(); else yield D('papa', 'contento', 'Tranquila, marinera. Yo estoy bien.'); } },
    { id: 'papa', act: 'papa', n: 'Papá', y: 124, si: () => F('libre10') && !F('persec10'), a: function* () { yield D('papa', 'contento', '¿Vamos a buscar esos mapas?'); yield* salirAPerseguir10(); } },
  ],
};
function* trato10() {
  yield ESPERA(0.4); yield CAMINA('cata', 92);
  yield D('papa', 'triste', '¿Cata? ¡CATA! ¡Mi marinera! ¡Viniste!');
  yield D('cata', 'sorprendido', '¡PAPÁ!');
  ACT.tormenta.anim = 'enojado'; noise(now(), 0.8, 0.14, 90); efecto({ dur: 0.4, draw() { ctx.fillStyle = `rgba(230,230,255,${0.7 - this.t * 1.7})`; ctx.fillRect(0, 0, W, H); } }); yield ESPERA(0.6); ACT.tormenta.anim = 'q';
  yield D('tormenta', 'enojado', '¡Alto ahí! Soy el Capitán Tormenta, dueño de las nubes, los truenos y las lloviznas finitas.');
  yield D('tormenta', 'contento', 'Es muy fácil, marinera: vos me das la brújula y yo te devuelvo a tu papá.');
  yield D('papa', 'triste', '¡No se la des, Cata! Con la brújula completa se va a quedar con todos los mares.');
  yield D('cata', 'triste', '(Extraño tanto a Papá... ¿Qué hago?)');
  const r = yield ELIGE(['Quiero a mi papá...', 'La brújula no es para vos', 'Necesito pensar']);
  if (r === 0) { yield D('cata', 'triste', 'Quiero abrazar a mi papá. Pero... los mares son de todos.'); yield D('papa', 'contento', 'Esa es mi hija. Te espero lo que haga falta.'); }
  if (r === 1) { yield D('cata', 'enojado', '¡Los mares son de todos! ¡Y mi papá no se cambia por nada!'); yield D('papa', 'riendo', '¡Esa es mi marinera!'); }
  if (r === 2) { yield D('cata', 'contento', 'Mmm. Necesito pensar un ratito.'); yield D('papa', 'contento', 'Pensá tranquila, marinera. Siempre se te ocurre algo.'); }
  yield D('tormenta', 'enojado', '¡Bah! Te doy cinco minutos. ¡Me voy a peinar la barba, que hoy está muy tormentosa!');
  yield CAMINA('tormenta', 350, 70); delete ACT.tormenta;
  setF('trato10'); playSong('cristal');
  yield* pieza10();
}
function* pieza10() {
  yield ESPERA(0.4);
  if (!ACT.nimbo) ACT.nimbo = mkAct({ id: 'nimbo', x: -10, dir: 1 });
  ACT.nim2 = mkAct({ id: 'nim2', spr: 'nimbo', x: -26, dir: 1 }); ACT.nim3 = mkAct({ id: 'nim3', spr: 'nimbo', x: -42, dir: 1 });
  yield CAMINA('nim3', cata.x - 52, 90); yield CAMINA('nim2', cata.x - 36, 90); yield CAMINA('nimbo', cata.x - 20, 60); cata.dir = -1;
  yield D('nimbo', 'contento', 'Psst... ¡Cata! Somos nosotros. Vinimos en puntitas de pie.');
  yield D('nimbo', 'riendo', 'Tomá. El Capitán la usaba para que no se le volaran los papeles. ¡Es la pieza que te falta!');
  sacar('brujula9'); dar('brujula10'); yield PREMIO('brujula10');
  yield D('cata', 'sorprendido', '¡La décima! ¡La brújula está completa! ¡Gracias, Nimbitos!');
  yield D('cata', 'sorprendido', '¡Uy! ¡La caracola está temblando! ¡Las dos brillan!');
  yield LLAVE10();
  dar('llave10'); setF('llave10');
  yield D('cata', 'riendo', '¡Se juntaron! ¡Hicieron una llave!');
  yield D('papa', 'contento', 'La Llave de los Mares... Por eso te di la caracola, Cata. Siempre supe que era para vos.');
  yield D('nimbo', 'riendo', '¡Rápido, que ya se está terminando de peinar!');
  yield D('narrador', '', 'Andá hasta la celda de Papá y apretá A.');
}
// La brújula y la caracola se encastran
function LLAVE10() {
  return { t: 0, son: 0, init() { bajarMusica(); }, update(dt) {
    this.t += dt; const N = ['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C6', 'E6', 'G6'];
    while (this.son < N.length && this.t > 0.3 + this.son * 0.33) { tone(NOTE(N[this.son]), now(), 0.6, 'sine', 0.12); tone(NOTE(N[this.son]) / 2, now(), 0.5, 'triangle', 0.08); this.son++; }
    if (!this.flash && this.t > 3.6) { this.flash = true; SFX.gorro(); }
    if (this.t > 5.2 && inp.p.a) { subirMusica(); return true; } return false;
  }, draw() {
    const t = this.t; ctx.fillStyle = `rgba(16,10,40,${Math.min(0.88, t * 1.5)})`; ctx.fillRect(0, 0, W, H);
    const u = Math.min(1, t / 3.4), e = u * u * (3 - 2 * u), cx = 160, cy = 80;
    // rayitos de luz que giran
    if (t > 3.5) { ctx.fillStyle = 'rgba(255,226,120,0.22)'; for (let i = 0; i < 10; i++) { const a = i * 0.628 + t * 0.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 190, cy + Math.sin(a) * 190); ctx.lineTo(cx + Math.cos(a + 0.2) * 190, cy + Math.sin(a + 0.2) * 190); ctx.fill(); } }
    if (t < 3.6) {
      const d = 92 * (1 - e), b = Math.sin(t * 6) * 2;
      dibujarIcono('caracola', Math.round(cx - d - 24), Math.round(cy - 24 + b), 4); dibujarIcono('brujula10', Math.round(cx + d - 24), Math.round(cy - 24 - b), 4);
      for (let i = 0; i < 10; i++) { const a = i * 0.628 + t * 2.2, r = 74 * (1 - e) + 16; dibujarBrillo(Math.round(cx + Math.cos(a) * r * 1.5), Math.round(cy + Math.sin(a) * r)); }   // las diez piezas
    } else {
      const s = 3 + Math.max(0, 0.6 - (t - 3.6)) * 2; hoja10('n_llave', 0, cx, cy + 14 * s + Math.sin(t * 2) * 3, s);
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + t; dibujarBrillo(Math.round(cx + Math.cos(a) * 62), Math.round(cy + Math.sin(a) * 46)); }
      drawTextCenter('¡La Llave de los Mares!', 160, 142, '#ffd23f', 1, '#28180f'); if (t > 5.2 && Math.floor(t * 2) % 2) drawTextCenter('A', 160, 160, '#fff');
      if (t < 4.2) { ctx.fillStyle = `rgba(255,255,255,${(4.2 - t) / 0.6})`; ctx.fillRect(0, 0, W, H); }
    }
  } };
}
function* abrirCelda10() {
  const S = ESC.npirata; if (cata.x < 214) yield CAMINA('cata', 214); cata.dir = 1;
  yield D('cata', 'enojado', 'Capitán, no te doy nada. ¡A mi papá lo rescato yo!');
  const ll = { dur: 1.1, draw() { hoja10('n_llave', 0, 232 + this.t * 24, 146, 1); } }; efecto(ll); yield ESPERA(1);
  [0, 5, 9, 12].forEach((st, i) => tone(NOTE('C5') * Math.pow(2, st / 12), now() + i * 0.1, 0.25, 'triangle', 0.1)); S.abre = true; noise(now(), 0.4, 0.08, 600); yield ESPERA(0.7);
  ACT.papa.capa = 0; yield CAMINA('papa', 234, 70); yield CAMINA('cata', 220, 70); ACT.papa.dir = -1; cata.dir = 1;
  yield VIDEO('abrazo_papa');
  fxAbrazo10(227, 136); yield ESPERA(1.6);
  yield D('cata', 'riendo', '¡Papá! ¡Papá, papá, papá!');
  yield D('papa', 'contento', 'Mi marinera valiente. Cruzaste todos los mares.');
  yield D('cata', 'contento', 'Y el cielo también, Pa.');
  setF('libre10'); S.abre = false; playSong('jefe');
  ACT.tormenta = mkAct({ id: 'tormenta', spr: 'capitan10', x: -20, dir: 1, anim: 'enojado' }); yield CAMINA('tormenta', 90, 110); ACT.tormenta.anim = 'enojado'; cata.dir = -1;
  yield D('tormenta', 'sorprendido', '¡¿QUÉEE?! ¡Me peino cinco minutos y me vacían la celda!');
  yield D('tormenta', 'enojado', '¡Entonces me llevo todos los mapas de Caro! ¡Nadie va a encontrar ninguna isla nunca más!');
  ACT.tormenta.dir = -1; yield CAMINA('tormenta', -30, 130); delete ACT.tormenta;
  yield D('papa', 'triste', '¡El barco se mueve! ¡Saltemos al Estrella del Mar!');
  yield D('cata', 'sorprendido', '¡Pa, mirá la Llave! ¡Está haciendo brillar todo el barco!');
  yield VUELO10();
  yield* salirAPerseguir10(true);
}
function* salirAPerseguir10(ya) {
  if (!ya) { const r = yield ELIGE(['¡A volar, Pa!', 'Un ratito más']); if (r !== 0) return; }
  go('persecucion10'); yield ESPERA(1);
}
// el Capitán escapa; el Estrella del Mar brilla y levanta vuelo atrás
function VUELO10() {
  return { t: 0, init() { playSong('persecucion10'); }, update(dt) { const a = this.t; this.t += dt; if (a < 2.4 && this.t >= 2.4) { SFX.gorro(); tone(200, now(), 1.4, 'sine', 0.12, null, 800); } return this.t > 7 || (this.t > 1 && inp.p.a); },
    draw() {
      const t = this.t; if (IMG.n_cielo) ctx.drawImage(IMG.n_cielo, 0, 0);
      barcoPirata10(60 + t * 62, 96 + Math.sin(t * 2) * 4);
      const u = Math.max(0, t - 2.4), x = 60 + u * u * 14, y = 190 - Math.min(1, u / 2.2) * 34 + Math.sin(t * 3) * 2;
      if (t > 1.4) { ctx.globalAlpha = 0.35 + Math.sin(t * 8) * 0.12; ctx.fillStyle = '#ffe680'; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y - 40), 78, 50, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      hoja10('n_barco_lado', 0, x, y); if (t > 1.4) for (let i = 0; i < 7; i++) dibujarBrillo(Math.round(x + Math.sin(i * 2.3 + t) * 64), Math.round(y - 40 + Math.cos(i * 3.1 + t * 1.4) * 40));
      nubesPasan10(3, 10);
      panel(20, 6, 280, 14, 'rgba(255,230,138,0.95)', '#28180f'); drawTextCenter(t < 2.4 ? '¡El Capitán se lleva los mapas!' : '¡El Estrella del Mar VUELA!', 160, 9, '#28180f');
      if (t < 0.3) { ctx.fillStyle = `rgba(0,0,0,${1 - t / 0.3})`; ctx.fillRect(0, 0, W, H); }
    } };
}
function* rendicion10() {
  const S = ESC.npirata; cata.x = 112; cata.dir = 1; yield ESPERA(0.6);
  yield D('tormentab', 'triste', 'Está bien, marinera. Me ganaste. Acá están los mapas. Todos.');
  yield D('cata', 'contento', 'Capitán... ¿para qué querías tantos mapas?');
  yield D('tormentab', 'triste', 'Es que... nunca nadie me invitó a ninguna isla. Pensé que con todos los mapas iba a poder ir a alguna.');
  yield D('cata', 'triste', '¿Nunca, nunca?');
  yield D('tormentab', 'triste', 'Una vez pasé cerca de una fiesta. Se escuchaba linda.');
  yield D('caro', 'contento', 'Tomá, Capitán. Te dibujé este. La cruz es nuestra casa, y hoy hay fiesta. Estás invitado.');
  yield D('tormentab', 'contento', '¿Yo? ¿A una fiesta? Snif... se me metió una nube en el ojo.');
  yield D('papa', 'contento', 'Pero primero falta una palabrita, Capitán.');
  yield D('tormentab', 'contento', 'Perdón, marinera. Perdón, papá de la marinera. No lo hago más.');
  yield D('cata', 'riendo', '¡Te perdono! Pero la torta se reparte entre todos.');
  yield D('tormentab', 'riendo', 'Y mi sombrero, el de la pluma, quedátelo. Se fue solito con una capitana de verdad.');
  ganarAcc('capitana'); yield PREMIO('capitana', true);
  yield D('papa', 'riendo', 'Te queda perfecto, capitana. ¿Volvemos a casa?');
  yield D('cata', 'riendo', '¡Volvemos a casa, Pa!');
  yield CARTEL('El Estrella del Mar vuelve a casa, con todos a bordo...', 3);
  yield IR('nfiesta', 60);
}

// ---------- LA FIESTA ----------
ESC.nfiesta = {
  fondo: 'cubierta', piso: 170, inicio: 60, xmin: 8, xmax: 312, musica: 'fiesta',
  actores: () => [{ id: 'papa', x: 92, dir: -1 }, { id: 'nico', x: 126, dir: -1 }, { id: 'caro', x: 148, dir: -1 }, { id: 'mia', x: 170, dir: -1 }, { id: 'iony', x: 190, dir: -1 }, { id: 'chip', x: 214, dir: -1 },
    { id: 'tormenta', spr: 'capitan10sin', x: 246, dir: -1 }, { id: 'nimbo', x: 274, dir: -1, anim: 'fiesta' }, { id: 'nim2', spr: 'nimbo', x: 289, dir: -1, anim: 'fiesta' }, { id: 'nim3', spr: 'nimbo', x: 303, dir: -1, anim: 'fiesta' }, { id: 'coco', x: 184, y: 57, capa: -1 }],
  dibujarFondo() {   // banderines y la torta
    for (let i = 0; i < 20; i++) { const x = i * 16 + 8, y = 8 + Math.sin(i / 19 * Math.PI) * 14; ctx.fillStyle = ['#ff4d6d', '#ffd23f', '#3cb44b', '#5aa8f0', '#c9a8f0'][i % 5]; for (let k = 0; k < 6; k++) ctx.fillRect(Math.round(x - 5 + k * 0.8), Math.round(y + k), Math.round(10 - k * 1.7), 1); }
    if (IMG.n_torta) { ctx.drawImage(IMG.n_torta, 94, 120); return; }   // la torta, arriba de la mesa
    const q = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    q('#e8ecff', 97, 146, 24, 2); q('#4a2618', 99, 137, 20, 9); q('#7a4326', 100, 138, 18, 7); q('#fff4e4', 99, 136, 20, 3); for (let i = 0; i < 4; i++) q('#fff4e4', 100 + i * 5, 139, 2, 1 + i % 2);
    q('#4a2618', 103, 129, 12, 7); q('#7a4326', 104, 130, 10, 6); q('#ffb0d0', 103, 128, 12, 3); for (let i = 0; i < 3; i++) { q('#5aa8f0', 105 + i * 3, 124, 1, 4); q(Math.floor(T * 6 + i) % 2 ? '#ffd23f' : '#ff9a3a', 105 + i * 3, 122, 1, 2); }
  },
  entrar: function* () {
    if (F('fin10')) return;
    yield ESPERA(0.5); fxConfeti10(6); SFX.victoria();
    yield D('nico', 'riendo', '¡Torta de frutillas con crema de nube! ¡Y arriba, nuestro barco! ¡A comer!');
    yield D('tormentab', 'riendo', '¡Mi primera fiesta! ¿Los globos se pueden abrazar?');
    yield D('nimbo', 'riendo', '¡Y nosotros llegamos sin caernos! ¡Boing! ...Bueno, casi.');
    yield D('coco', 'riendo', '¡Cra! ¡Diez islas! ¡Una brújula! ¡Una capitana!');
    yield CAMINA('papa', 78, 40); ACT.papa.dir = -1; cata.dir = 1; playSong('historieta');
    yield D('papa', 'contento', 'Cata, ¿sabés qué hacía yo allá arriba, en la celda?');
    yield D('cata', 'contento', '¿Qué hacías, Pa?');
    yield D('papa', 'contento', 'Miraba el mar y buscaba nuestra vela. Sabía que ibas a venir.');
    yield D('cata', 'contento', '¿Y si me perdía?');
    yield D('papa', 'contento', 'Entonces iba yo a buscarte a vos. Siempre. A cualquier isla.');
    yield CAMINA('cata', 65, 30); cata.dir = 1; fxAbrazo10(72, 138); yield ESPERA(3);
    yield D('cata', 'riendo', 'Te quiero, Pa.');
    yield D('papa', 'riendo', 'Y yo a vos, marinera. Hasta la última isla, y vuelta.');
    setF('fin10');
    yield CREDITOS10();
    yield CARTEL('Fin del Capítulo 10', 3);
    yield CARTEL(`Ropa encontrada: ${E.acc.length} de ${TOTAL_ROPA}. ¡Probate el sombrero en el espejo del barco!`, 4);
    E.esc = 'ncamarote'; E.x = 150; guardarAv(); go('avMapa');
  },
  cosas: [
    { id: 'papa', act: 'papa', n: 'Papá', y: 124, a: function* () { fxAbrazo10(ACT.papa.x, 138); yield D('papa', 'riendo', ['¡Estoy orgulloso de vos, capitana!', '¿Otra vuelta por el cielo? Hablá con el timón.', 'Gracias por venir a buscarme.'][Math.floor(Math.random() * 3)]); } },
    { id: 'timon', n: 'Volver a jugar', x: 34, y: 100, a: function* () {
        yield D('cata', 'contento', '¿Qué jugamos otra vez?'); const r = yield ELIGE(['La carrera por el cielo', 'Los caminos de los Nimbitos', 'Nada']);
        if (r === 0) { go('persecucion10', { repite: true }); yield ESPERA(1); } if (r === 1) yield* repetirCamino10(); } },
    { id: 'tormenta', act: 'tormenta', n: 'Capitán Tormenta', y: 118, a: function* () { yield D('tormentab', 'riendo', '¡Me invitaron a tres islas más! ¡Tuve que comprarme una agenda!'); } },
    { id: 'nimbo', act: 'nimbo', n: 'Nimbitos', y: 140, a: function* () { yield D('nimbo', 'riendo', '¡Hola, Cata! ¡Hoy me caí solamente dos veces!'); } },
    { id: 'chip', act: 'chip', n: 'Mr. Chip', y: 112, a: function* () { yield D('chip', 'riendo', 'Volé y no me asusté. Bueno, abrí los ojos una vez.'); } },
    { id: 'nico', act: 'nico', n: 'Nico', y: 128, a: function* () { yield D('nico', 'riendo', '¡Probá la torta de nube! Se come sola. ¡En serio, se vuela a la boca!'); } },
    { id: 'caro', act: 'caro', n: 'Caro', y: 128, a: function* () { yield D('caro', 'riendo', 'Ya tengo todas las islas dibujadas. ¿Inventamos una nueva?'); } },
    { id: 'mia', act: 'mia', n: 'Mia', y: 128, a: function* () { yield D('mia', 'riendo', 'Las gaviotas dicen que es la mejor fiesta del mar.'); } },
    { id: 'iony', act: 'iony', n: 'Iony', y: 128, a: function* () { yield D('iony', 'riendo', '¡Un barco que vuela! Y eso que no lo inventé yo.'); } },
    { id: 'bajar', n: 'Camarote', x: 14, y: 134, a: function* () { yield IR('ncamarote', 92); } },
  ],
};
function CREDITOS10() {
  const L = [['La Marinera Cata 2', '#ffd23f'], [''], ['Diez islas, una brújula'], ['y un rescate por el cielo'], [''], ['Con la tripulación:', '#c8b0f0'], ['Caro, Mia, Iony, Nico'], ['Mr. Chip y Coco'], [''], ['Con la ayuda de', '#c8b0f0'], ['muchos amigos del mar'], ['y los Nimbitos'], ['(ya casi no se caen)'], [''], ['Capitana:', '#c8b0f0'], ['Cata', '#ffd23f']];
  return { t: 0, init() { playSong('titulo'); }, update(dt) { this.t += dt * (inp.a && this.t < 15 && this.t > 1 ? 3.5 : 1); return this.t > 26 || (this.t > 18.5 && inp.p.a); },
    draw() {
      const t = this.t; if (IMG.n_cielo) ctx.drawImage(IMG.n_cielo, 0, 0); const k = Math.min(1, t / 15); ctx.fillStyle = `rgba(20,16,60,${0.35 + k * 0.4})`; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff6c0'; for (let i = 0; i < 40; i++) if ((i + Math.floor(T * 2)) % 5) { ctx.globalAlpha = k; ctx.fillRect((i * 97 + 13) % W, (i * 41) % 120, 1 + (i % 6 === 0), 1); } ctx.globalAlpha = 1;
      hoja10('n_barco_lado', 0, 74, 172 + Math.sin(t * 2) * 3);
      if (t < 15.5) L.forEach((l, i) => { const y = 180 - t * 24 + i * 13; if (y > -10 && y < H) drawTextCenter(l[0], 216, y, l[1] || '#fff', 1, '#1c1838'); });
      else { const a = Math.min(1, t - 15.5); ctx.globalAlpha = a; drawTextCenter('Hecho con amor', 216, 62, '#fff', 1, '#1c1838'); drawTextCenter('por Papá', 216, 78, '#ffd23f', 2, '#1c1838'); ctx.globalAlpha = 1; corazon10(216, 108 + Math.sin(t * 3) * 2, '#ff4d6d', a);
        if (t > 18) drawTextCenter('FIN', 216, 126, '#fff', 1, '#1c1838'); if (t > 18.5 && Math.floor(t * 2) % 2) drawTextCenter('A', 216, 150, '#c8b0f0'); }
      if (t < 0.5) { ctx.fillStyle = `rgba(0,0,0,${1 - t * 2})`; ctx.fillRect(0, 0, W, H); }
    } };
}

// ---------- CAMAROTE (vestidor) ----------
ESC.ncamarote = {
  fondo: 'camarote', piso: 168, inicio: 92, xmin: 8, xmax: 312, adentro: true, musica: 'historieta',
  cosas: [
    { id: 'escalera', n: 'Escalera', x: 86, y: 108, a: function* () { if (F('fin10')) yield IR('nfiesta', 40); else yield IR('npuerto', 62); } },
    { id: 'baul', n: 'Baúl', x: 158, y: 134, a: ['Ropa de diez islas. ¡Casi no cierra!'] },
    { id: 'espejo', n: 'Espejo', x: 302, y: 110, a: function* () { yield D('cata', 'riendo', '¡A ver qué me pongo hoy!'); go('vestidor'); yield ESPERA(1); } },
  ],
};

// ---------- Melodías, pistas y libreta ----------
const CAP10_TOCAR = (m) => {
  const hay = E.esc === 'npuerto' && F('nimbos10') || E.esc === 'nfiesta';
  if (m === 'viento' && hay) return (function* () { for (const id of ['nimbo', 'nim2', 'nim3']) if (ACT[id]) ACT[id].y = 14; yield ESPERA(0.7); for (const id of ['nimbo', 'nim2', 'nim3']) if (ACT[id]) ACT[id].y = 0; yield D('nimbo', 'riendo', '¡Uiii! ¡Otra vez! ¡El viento nos hace cosquillas!'); })();
  if (m === 'cuna' && hay) return (function* () { yield D('nimbo', 'contento', 'Mmm... qué sueñito... zzz... ¡Ah! ¿Para dónde iba?'); })();
  if (m === 'luz' && E.esc === 'npirata' && !F('libre10')) return (function* () { fxLuz(); yield ESPERA(0.6); yield D('papa', 'contento', 'Esa luz... la veía de lejos, todas las noches. Sabía que eras vos.'); })();
  return null;
};
const CAP10_PISTA = () => {
  if (!F('nimbos10') || F('fin10')) return null;
  const n = niv10() + 1;
  if (n <= 5) return { k: 'camino' + n, esc: 'npuerto', p: ['¡Cra! Andá al cartel de la derecha para guiar a los Nimbitos.', '¡Cra! En los caminos: L1 y R1 cambian la tarea, A se la da al Nimbito, X para el tiempo.', '¡Cra! Si se complica, apretá Start y pedime ayuda. ¡Te marco dónde!'] };
  if (!F('trato10')) return { k: 'pirata', esc: 'npirata', p: ['¡Cra! ¡El camino al barco pirata está abierto! A la derecha del puerto.'] };
  if (!F('libre10')) return { k: 'celda', esc: 'npirata', p: ['¡Cra! ¡Tenés la Llave de los Mares! ¡Abrí la celda de Papá!', '¡Cra! Caminá a la derecha, hasta la celda, y apretá A.'] };
  if (!F('persec10')) return { k: 'persec', esc: 'npirata', p: ['¡Cra! ¡Hablá con Papá y salgan volando atrás del Capitán!'] };
  return null;
};
const CAP10_LIBRETA = () => [
  [niv10() >= 5, `Guiar a los Nimbitos a su casa (${niv10()}/5)`],
  niv10() >= 5 ? [F('trato10'), 'Llegar al barco del Capitán Tormenta'] : null,
  F('trato10') ? [F('libre10'), 'Abrir la celda de Papá'] : null,
  F('libre10') ? [F('persec10'), 'Recuperar los mapas de Caro'] : null,
  F('persec10') ? [F('fin10'), 'Volver a casa con Papá'] : null,
];
// si alguien de la tripulación ya está en la escena, contesta desde ahí; si no, viene corriendo
const llamar10 = id => () => (function* () { const esta = !!ACT[id]; if (!esta) yield LLAMA(id); if (E.esc === 'npirata') yield D(id, 'contento', id === 'chip' ? '¡Acá estoy! ¡Atrás tuyo! ¡Bien atrás!' : '¡Fuerza, Cata! ¡Estamos con vos!'); else yield* charlaTripu10(id); if (!esta) yield SEVA(id); })();
CAPS[10] = { PISTA: CAP10_PISTA, TOCAR: CAP10_TOCAR, TRIPU_NO: null, LIBRETA: CAP10_LIBRETA, LUGARES: [], MAPA: 'c5_mapa', TOTAL: 23,
  LLAMAR: { caro: llamar10('caro'), mia: llamar10('mia'), nico: llamar10('nico'), iony: llamar10('iony'), chip: llamar10('chip') } };
