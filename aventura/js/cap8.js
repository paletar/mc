'use strict';
// ================= CAPÍTULO 8: LA ISLA DE CRISTAL =================
// Sigilo visto desde arriba. Esquirla, la Reina del Eco, se asustó de los piratas, cerró el palacio y ordenó silencio.
// Prisma le presta a Cata un traje de ninja: hay que cruzar el palacio sin que la vean, llegar hasta la reina y tocarle el
// hombro. Los soldaditos ven solo lo que ilumina su luz del piso; los espejos hacen rebotar la luz de verdad; correr hace
// ruido (ondas de colores); las piedritas distraen; y adentro de un jarrón, quietita, Cata es un adorno.
// Partes: 1) datos y salas  2) luz (rayos)  3) soldaditos  4) SCENES.sigilo8  5) PESCADO8 y final (fáciles de cambiar)  6) playa y barco
Object.assign(NOMBRE_ESC, { kcubierta: 'Barco', kplaya: 'Playa', kpalacio: 'Palacio', kcamarote: 'Barco' });
Object.assign(NOMBRES, { prisma: 'Prisma', esquirla: 'Esquirla', soldado8: 'Soldadito' });
Object.assign(VOZ, { prisma: 1400, esquirla: 980, soldado8: 520 });
Object.assign(ITEMS, { brujula8: { n: 'Ocho fragmentos de brújula', d: 'Ya tengo ocho. ¡Faltan dos!', icono: ['brujula'] } });
// ---------- Imágenes: [archivo, ancho y alto de cada cuadro]. Si el arte definitivo cambia de medida, se ajusta acá ----------
const HOJAS8 = { ninja: [16, 22], soldado: [18, 24], tiles: [16, 16], columna: [16, 30], espejo: [18, 24], jarron: [18, 22], cristal: [16, 20],
  piedrita: [7, 6], puerta: [32, 32], trono: [44, 48], esquirla: [28, 36], prisma: [26, 24], gema: [9, 9] };
for (const n in HOJAS8) ASSETS_CAP.push(['k_' + n, 'assets/c8/' + n + '.png']);
ASSETS_CAP.push(['fondo_k_playa', 'assets/c8/playa.png'], ['fondo_k_playa_abierta', 'assets/c8/playa_abierta.png']);
for (const c of ['prisma_contento', 'prisma_triste', 'prisma_riendo', 'esquirla_enojado', 'esquirla_contento']) ASSETS_CAP.push(['cara_' + c, 'assets/caras/' + c + '.png']);
SPR.prisma = { img: 'k_prisma', fw: HOJAS8.prisma[0], fh: HOJAS8.prisma[1], q: [0], feliz: [1, 0], c: [0, 1], vel: 4 };
SPR.esquirla = { img: 'k_esquirla', fw: HOJAS8.esquirla[0], fh: HOJAS8.esquirla[1], q: [2], costado: [1], c: [1] };
// una hoja, cuadro f, centrada en x y apoyada en y
function hoja8(n, f, x, y, espejada) {
  const im = IMG['k_' + n]; if (!im) return;
  const [w, h] = HOJAS8[n], X = Math.round(x - w / 2), Y = Math.round(y - h);
  if (espejada) { ctx.save(); ctx.translate(X + w, Y); ctx.scale(-1, 1); ctx.drawImage(im, f * w, 0, w, h, 0, 0, w, h); ctx.restore(); }
  else ctx.drawImage(im, f * w, 0, w, h, X, Y, w, h);
}
// música en puntas de pie (propia) y silencio para la sala del trono
SONGS.sigilo8 = { e: 0.17, lead: 'triangle', vol: 0.1, corto: true, solo: true,
  mel: ['A4:1 R:1 C5:1 R:1 B4:1 R:1 G#4:1 R:1', 'A4:1 R:1 E5:1 R:1 D#5:1 E5:1 R:2', 'D5:1 R:1 F5:1 R:1 E5:1 R:1 C5:1 R:1', 'B4:1 C5:1 B4:1 G#4:1 A4:1 R:3',
        'A4:1 R:1 C5:1 R:1 E5:1 R:1 A5:1 R:1', 'G5:1 R:1 E5:1 R:1 C5:1 R:3', 'F5:1 R:1 D5:1 R:1 B4:1 R:1 G#4:1 R:1', 'A4:1 E5:1 A4:1 R:5'],
  ch: [['A2', 'E3'], ['A2', 'E3'], ['D3', 'A3'], ['E2', 'B2'], ['A2', 'E3'], ['C3', 'G3'], ['E2', 'B2'], ['A2', 'E3']], drums: false };
SONGS.silencio8 = null;

// ================= 1) SALAS =================
// # pared  S seto  C columna  . piso  - camino  = alfombra  DD puerta  L farol (rayo de luz)  E espejo  X cristal  J jarrón  g gemita  P huellita (guarda)  @ entrada
// esp: cómo arranca cada espejo (0 de frente, 1 diagonal /, 2 de canto, 3 diagonal \). lam: hacia dónde alumbra cada farol.
// Soldaditos: ruta [[columna, fila, espera, [ángulos que mira]]...]. avisos: [c0, f0, c1, f1, quién, texto] al pisar esa zona.
const AB8 = Math.PI / 2, IZ8 = Math.PI, DE8 = 0, AR8 = -Math.PI / 2;
const ORDEN8 = ['jardin', 'pasillo', 'espejos', 'piedritas', 'jarron', 'trono'];
const SALAS8 = {
  jardin: { obj: 'Llegá a la puerta del palacio. ¡Que no te toque la luz!', n: 'El jardín', base: 4, prisma: [[4, 3], [9, 1], [27, 3], [37, 7]],
    mapa: ['SSSSSSSSSSSSSSSSSSSSSSSSSLSSSSS#########',
           'S......S..............S......S####DD####',
           'S......S....g.........S......S.........S',
           'S......S..............S......S.........S',
           'S......S..SSS..SSS....S......S.........S',
           'S.@---------------------.....S.........S',
           'S......S..............S..E.......X.....S',
           'S......S..SSS..SSS....S......P.........S',
           'S......S..............S.g....S.......g.S',
           'SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS'],
    esp: [2], lam: [AB8], cri: [{ guardia: 1, puesto: [33, 5] }],
    guardias: [{ v: 20, r: 72, ruta: [[9, 5, 1.6], [20, 5, 1.6]] }, { v: 26, r: 80, ruta: [[34, 3, 3, [AB8 - 0.35, AB8 + 0.35]]] }],
    controles: () => [['R1', 'correr'], ['Y', 'pista']],
    avisos: [[7, 1, 9, 8, 'prisma', 'Esa luz del piso es lo que ve el soldadito. ¡Que no te toque! Escondete atrás de los arbustos.'],
             [13, 1, 15, 8, 'prisma', 'Caminando no hacés ruido. Si corrés con R1, ¡mirá las ondas de colores! Van a ver qué pasa.'],
             [23, 1, 24, 8, 'prisma', 'Ese rayo no te deja pasar. ¡Girá el espejo con A y mirá para dónde rebota la luz!'],
             [30, 1, 31, 8, 'prisma', '¡Si la luz toca el cristal, el cristal brilla! Y a los soldaditos les encantan las cosas que brillan.']],
    entrar: function* () {
      yield D('prisma', 'contento', 'Este es el jardín del palacio. ¡Vamos a practicar! Caminá con la palanca.');
      yield D('prisma', 'contento', 'Los soldaditos de cristal son buenos, pero si te ven te llevan de vuelta. ¡Seguime, ninja!');
    },
    pistas: ck => ck ? ['¿El cristal del jardín brilla? Si no, girá el espejo del rayo con A.', 'Cuando el soldadito mira el cristal, no ve nada más. ¡Andá a la puerta!'] :
      ['Caminá por arriba o por abajo de los arbustos, lejos de la luz.', 'Esperá a que el soldadito se vaya para el otro lado, y pasá.', 'Acercate al espejo y apretá A una vez. Después pasá por abajo.'] },

  pasillo: { obj: 'Cruzá hasta la puerta de arriba. ¡Las columnas te tapan!', n: 'El pasillo', base: 0,
    mapa: ['####################', '#########DD#########', '#........==........#', '#........==........#', '#........==........#',
           '#..C...C.==.C...C..#', '#g.......==........#', '#..C...C.==.C...C..#', '#........==........#', '#########==#########',
           '#########=P#########', '#........==........#', '#..C..C..==..C..C..#', '#........==........#', '#........==........#',
           '#..C..C..==..C..C..#', '#........==.......g#', '#########==#########', '#g.......@=........#', '####################'],
    guardias: [{ v: 26, r: 78, ruta: [[12, 13, 0.2], [2, 13, 1.4], [17, 13, 1.4]] }, { v: 26, r: 74, ruta: [[5, 4, 0.4], [14, 4, 0.4], [14, 6, 0.4], [5, 6, 0.4]] }],
    controles: () => [['R1', 'correr'], ['Y', 'pista']],
    entrar: function* () {
      yield D('cata', 'sorprendido', 'Un pasillo larguísimo... y un soldadito que va y viene.');
      yield D('prisma', 'contento', '¡Shh! Soy Prisma. Desde afuera te hablo bajito: el cristal lleva mi voz. Apretá Y y te ayudo.');
    },
    avisos: [[8, 10, 11, 10, 'prisma', '¡Una huellita! Si te descubren, volvés hasta acá y no al principio.']],
    pistas: () => ['Las columnas tapan la luz. ¡Escondete atrás!', 'Mirá para dónde camina. Cuando se aleja, pasá por el medio.', 'Quedate en la entrada, esperá que pase, y salí justo atrás de él.'] },

  espejos: { obj: 'Girá los espejos con A para abrir la puerta de arriba.', n: 'Los espejos', base: 1, cerrada: 'Está cerrada. Arriba tiene dibujado un cristal que brilla.',
    mapa: ['####################', '#########DD#########', '#..................#', '#..................#', '#..E...........E...#',
           '#..................#', '#..................#', '#..X...C....C......#', '#g.................#', '#########..####L####',
           '#########.P#########', '#..................#', '#.................g#', '#..................#', 'L...........E......#',
           '#..................#', '#...C..........C...#', '#..................#', '#.........@.......g#', '####################'],
    esp: [3, 2, 0], lam: [AR8, DE8], cri: [{ puerta: true }],
    guardias: [{ v: 22, r: 62, ruta: [[3, 12, 1.4], [16, 12, 1.4]] }, { v: 22, r: 56, ruta: [[3, 2, 1.4], [16, 2, 1.4]] }],
    controles: () => [['A', 'girar'], ['R1', 'correr'], ['Y', 'pista']],
    entrar: function* () { yield D('prisma', 'contento', 'La sala de los espejos. Los rayos no se pueden cruzar... ¡pero sí los podés mandar para otro lado!'); },
    avisos: [[8, 8, 11, 9, 'prisma', 'La puerta se abre si le das luz al cristal. El rayo puede rebotar en dos espejos, ¡uno atrás del otro!']],
    pistas: (ck, R) => ck ? (R.espejos[1].k !== 3 ? ['Primero girá el espejo de la derecha: tiene que mandar la luz hacia la izquierda.'] : ['¡Bien el de la derecha! Ahora girá el de la izquierda hasta que la luz baje al cristal.']) :
      ['Girá el espejo con A y mirá para dónde va la luz.', 'Con dos toques, la luz vuelve para atrás. ¡Y queda libre el lado derecho!'] },

  piedritas: { obj: 'Distraé a los soldaditos con piedritas (X) y llegá a la puerta.', n: 'Las piedritas', base: 0, piedras: true,
    mapa: ['####################', '###############DD###', '#..................#', '#..................#', '#g.................#',
           '#......C....C......#', '#..................#', '#..C....C..C....C..#', '#..................#', '#########.P#########',
           '#########..#########', '#..................#', '#..................#', '#..................#', '#...C...C..C...C...#',
           '#..................#', '#g................g#', '#...C..........C...#', '#.........@........#', '####################'],
    guardias: [{ v: 30, r: 74, ruta: [[9, 11, 3, [AB8 - 0.45, AB8 + 0.45]]] }, { v: 28, r: 62, ruta: [[15, 2, 3, [AB8 - 0.4, AB8 + 0.4]]] }, { v: 18, r: 54, ruta: [[2, 6, 1.8], [8, 6, 1.4]] }],
    controles: () => [['X', 'piedrita'], ['R1', 'correr'], ['Y', 'pista']],
    entrar: function* () {
      yield D('cata', 'contento', 'Ese soldadito cuida el paso y no se mueve ni un poquito.');
      yield D('prisma', 'riendo', '¡Pero es muy curioso! Con X tirás una piedrita. El circulito te muestra dónde cae. ¡Va a ir a mirar!');
    },
    pistas: ck => ck ? ['Tirá una piedrita lejos de la puerta y pasá por el otro lado.', 'Primero esperá que el que camina se aleje. Después, piedrita.'] :
      ['Tirá la piedrita bien a un costado. Cuando vaya a mirar, pasá por el otro.', 'Mirá para arriba desde un costado y apretá X. Después rodeá por el lado contrario.'] },

  jarron: { obj: 'Metete en un jarrón con A y cruzá despacito hasta la puerta.', n: 'Los jarrones', base: 1, piedras: true, gemasJarron: true,
    mapa: ['####################################', '################################DD##', '#...........J.........J............#', '#..................................#',
           '#..J..........g....................#', '#@................P................#', '#..................................#', '#..J...............J...............#',
           '#......................g......J..g.#', '####################################'],
    guardias: [{ v: 26, r: 88, ruta: [[8, 2, 3.6, [AB8 + 0.75, AB8 - 0.75]]] }, { v: 26, r: 88, ruta: [[14, 8, 3.1, [AR8 - 0.75, AR8 + 0.75]]] },
               { v: 20, r: 70, ruta: [[23, 5, 1.6], [30, 5, 1.6]] }, { v: 26, r: 84, ruta: [[27, 2, 3.4, [AB8 + 0.75, AB8 - 0.75]]] }],
    controles: () => [['A', 'jarrón'], ['X', 'piedrita'], ['Y', 'pista']],
    entrar: function* () {
      yield D('cata', 'sorprendido', 'Acá no hay columnas. ¿Dónde me escondo? Solo hay... jarrones.');
      yield D('prisma', 'riendo', '¡Metete adentro de uno con A! Caminá despacito. Y si te alumbran, ¡quietita! Sos un adorno.');
    },
    pistas: () => ['Metete en un jarrón con A. Cuando te toque la luz, soltá la palanca y quedate quieta.', 'Cuando la luz se va, avanzá un poquito. ¡Sin apuro!', 'También podés tirar una piedrita antes de meterte en el jarrón.'] },

  trono: { obj: 'Avanzá mientras Esquirla canta. Cuando mira, ¡quieta!', n: 'La sala del trono', base: 1, fija: true, musica: 'silencio8',
    mapa: ['####################', '####################', '#C......TTTT......C#', '#........==........#', '#C.......==.......C#',
           '#........==........#', '#C.......==.......C#', '#........==........#', '#C....J..==..J....C#', '#.g......P=........#',
           '#C.......==.......C#', '#........==........#', '#C.......==.......C#', '#........==........#', '#C......E==E......C#',
           '#....C...==...C....#', '#C.......==.......C#', '#........C=........#', '#C.......==.......C#', '#........P=......g.#',
           '#C.......==.......C#', '#........==........#', '#C.......==.......C#', '#........==........#', '#C.......==.......C#',
           '#........==........#', '#C.......==.......C#', '#.g......==........#', '#C.......@=.......C#', '####################'],
    esp: [0, 0], guardias: [], controles: () => [['Y', 'pista']],
    entrar: function* () {
      yield D('esquirla', 'contento', '(cantando) Un, dos, tres... ¡pescado! Ay, qué aburrido es jugar sola.');
      yield D('cata', 'sorprendido', '¡Es la Reina Esquirla! Está jugando a un, dos, tres, pescado.');
      yield D('prisma', 'contento', 'Si te ve de lejos se asusta. Tenés que llegar cerquita y tocarle el hombro. ¡Ahí te va a escuchar!');
      yield D('prisma', 'contento', 'Mientras canta, avanzá. Cuando se da vuelta, ¡quieta como una estatua!');
    },
    pistas: ck => [['Avanzá solo mientras canta. Cuando se pone de costado, ¡frená!'], ['Con la luz dorada no alcanza con estar quieta: escondete atrás de una columna o un espejo.', 'Los círculos violetas del piso son lugares que la luz no toca.'],
                   ['Metete en un jarrón con A. Avanzá cuando canta y frená cuando mira.', '¡Cuando estés pegadita a ella, apretá A!']][ck] },
};
const BASE_GEMAS8 = {}; let TOTAL_GEMAS8 = 0;
for (const k of ORDEN8) { BASE_GEMAS8[k] = SALAS8[k].mapa.join('').split('g').length - 1; TOTAL_GEMAS8 += BASE_GEMAS8[k]; }
const gemas8 = () => E.f.gemas8 || (E.f.gemas8 = {});
const nGemas8 = k => Object.keys(gemas8()).filter(g => !k || g.startsWith(k + ':')).length;
const px8 = c => c * 16 + 8, py8 = r => r * 16 + 11;       // centro de una celda (los pies)

function cargarSala8(k) {
  const d = SALAS8[k], h = d.mapa.length, w = d.mapa[0].length;
  const R = { k, d, w, h, solido: new Uint8Array(w * h), opaco: new Uint8Array(w * h), guardias: [], espejos: [], faroles: [], cristales: [], jarrones: [], gemas: [], cks: [], columnas: [], puerta: null, ini: [40, 40], abierta: !d.cerrada };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = d.mapa[y][x], i = y * w + x, X = px8(x), Y = py8(y);
    if ('#SCLXD'.includes(c)) R.solido[i] = R.opaco[i] = 1;
    if (c === 'E' || c === 'T') R.solido[i] = 1;
    if (c === 'C') R.columnas.push({ x: X, y: y * 16 + 15 });
    if (c === 'L') R.faroles.push({ c: x, f: y, ang: d.lam[R.faroles.length], n: 0, B: new Float32Array(30), celda: -1 });
    if (c === 'E') R.espejos.push({ c: x, f: y, x: X, cy: y * 16 + 8, k: d.esp[R.espejos.length], gira: 0 });
    if (c === 'X') R.cristales.push(Object.assign({ c: x, f: y, celda: i, on: false }, d.cri[R.cristales.length]));
    if (c === 'J') R.jarrones.push({ x: X, y: Y, x0: X, y0: Y });
    if (c === 'g') { const id = k + ':' + R.gemas.length; R.gemas.push({ x: X, y: Y, id, hay: !gemas8()[id] }); }
    if (c === 'P') R.cks.push({ x: X, y: Y });
    if (c === '@') R.ini = [X, Y];
    if (c === 'D' && !R.puerta) R.puerta = { c: x, f: y };
  }
  if (k === 'trono') R.cks.reverse();                       // en el trono se avanza hacia arriba
  R.cks.sort((a, b) => k === 'jardin' || k === 'jarron' ? a.x - b.x : b.y - a.y);
  R.guardias = d.guardias.map((g, i) => nuevoGuardia8(g, i));
  if (R.puerta && R.abierta) abrirPuerta8(R);
  R.fondo = pintarSala8(R);
  return R;
}
function abrirPuerta8(R) {
  R.abierta = true; const { c, f } = R.puerta;
  for (const x of [c, c + 1]) { R.solido[f * R.w + x] = 0; }
}
// el piso y las paredes se pintan una sola vez en un canvas aparte
function pintarSala8(R) {
  const { d, w, h } = R, cv8 = document.createElement('canvas'); cv8.width = w * 16; cv8.height = h * 16;
  const x2 = cv8.getContext('2d'), im = IMG.k_tiles, [tw, th] = HOJAS8.tiles;
  const pon = (t, x, y) => { if (im) x2.drawImage(im, t * tw, 0, tw, th, x * 16, y * 16, 16, 16); else { x2.fillStyle = ['#968fce', '#8a86c4', '#483e8c', '#6c78ce', '#60a896', '#3a6882', '#c4bee4', '#b03c78'][t]; x2.fillRect(x * 16, y * 16, 16, 16); } };
  const esMuro = c => c === '#' || c === 'D' || c === 'L';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = d.mapa[y][x];
    if (c === 'S' || (c === 'L' && d.base === 4)) { pon(5, x, y); continue; }
    if (esMuro(c)) { const ab = y + 1 < h ? d.mapa[y + 1][x] : '#'; pon(esMuro(ab) || ab === 'S' ? 2 : 3, x, y); continue; }
    const cam = c === '=' || ('P@'.includes(c) && d.mapa[y][x + 1] === '=');
    pon(c === '-' ? 6 : cam ? 7 : d.base === 4 ? 4 : (x + y) % 2 ? 0 : 1, x, y);
  }
  // penumbra: así se nota la luz
  x2.fillStyle = d.base === 4 ? 'rgba(24,14,70,0.30)' : 'rgba(18,10,60,0.44)'; x2.fillRect(0, 0, w * 16, h * 16);
  return cv8;
}

// ================= 2) LA LUZ =================
// Un rayo camina por la grilla hasta algo que tapa; si antes cruza un espejo, rebota de verdad.
const UESP8 = [[1, 0], [Math.SQRT1_2, -Math.SQRT1_2], [0, 1], [Math.SQRT1_2, Math.SQRT1_2]], MEDIO8 = 9;
let celdaRayo8 = -1;
function choque8(R, x, y, dx, dy, max) {   // distancia hasta la primera celda que tapa (la de salida no cuenta)
  let c = Math.floor(x / 16), f = Math.floor(y / 16), t = 0; const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const ax = Math.abs(dx) < 1e-6 ? 1e9 : 16 / Math.abs(dx), ay = Math.abs(dy) < 1e-6 ? 1e9 : 16 / Math.abs(dy);
  let tx = Math.abs(dx) < 1e-6 ? 1e9 : ((dx > 0 ? (c + 1) * 16 - x : x - c * 16) / Math.abs(dx)), ty = Math.abs(dy) < 1e-6 ? 1e9 : ((dy > 0 ? (f + 1) * 16 - y : y - f * 16) / Math.abs(dy));
  celdaRayo8 = -1;
  for (let i = 0; i < 60; i++) {
    if (tx < ty) { t = tx; tx += ax; c += sx; } else { t = ty; ty += ay; f += sy; }
    if (t >= max) return max;
    if (c < 0 || f < 0 || c >= R.w || f >= R.h) return t;
    if (R.opaco[f * R.w + c]) { celdaRayo8 = f * R.w + c; return t; }
  }
  return max;
}
// Escribe en B los puntos finales de cada tramo (x, y, espejo donde rebotó o -1). Devuelve cuántos tramos.
function rayo8(R, x, y, dx, dy, max, B, o, tope) {
  let desde = -1, n = 0;
  for (; n < tope;) {
    let t = choque8(R, x, y, dx, dy, max), m = -1;
    for (let i = 0; i < R.espejos.length; i++) {
      if (i === desde) continue;
      const e = R.espejos[i], [ux, uy] = UESP8[e.k], det = dx * uy - dy * ux; if (Math.abs(det) < 0.02) continue;
      const qx = e.x - x, qy = e.cy - y, tt = (qx * uy - qy * ux) / det, s = (qx * dy - qy * dx) / det;
      if (tt > 0.5 && tt < t && Math.abs(s) <= MEDIO8) { t = tt; m = i; }
    }
    x += dx * t; y += dy * t; max -= t;
    B[o + n * 3] = x; B[o + n * 3 + 1] = y; B[o + n * 3 + 2] = m; n++;
    if (m < 0 || max < 4) break;
    const [ux, uy] = UESP8[R.espejos[m].k], p = 2 * (dx * ux + dy * uy); dx = p * ux - dx; dy = p * uy - dy; desde = m; celdaRayo8 = -1;
  }
  return n;
}
const NR8 = 16, TR8 = 3, MITAD8 = 0.42;
function conoLuz8(R, g, k) {   // la luz de un soldadito: abanico de rayos
  const x = g.x, y = g.y - 3, r = g.r * k; g.rr = r;
  for (let i = 0; i <= NR8; i++) { const a = g.ang - MITAD8 + 2 * MITAD8 * i / NR8; g.NB[i] = rayo8(R, x, y, Math.cos(a), Math.sin(a), r, g.B, i * TR8 * 3, TR8); }
}
function lado8(ax, ay, bx, by, px, py) { return (bx - ax) * (py - ay) - (by - ay) * (px - ax); }
function enTri8(ax, ay, bx, by, cx, cy, px, py) {
  const a = lado8(ax, ay, bx, by, px, py), b = lado8(bx, by, cx, cy, px, py), c = lado8(cx, cy, ax, ay, px, py);
  return (a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0);
}
function enCono8(g, px, py) {
  const B = g.B, s = TR8 * 3;
  if (Math.abs(px - g.x) > g.r + 8 && Math.abs(py - g.y) > g.r + 8) return false;
  for (let i = 0; i < NR8; i++) {
    const a = i * s, b = a + s;
    if (enTri8(g.x, g.y - 3, B[a], B[a + 1], B[b], B[b + 1], px, py)) return true;
    for (let k = 1; k < Math.min(g.NB[i], g.NB[i + 1]); k++) {
      const p = a + k * 3, q = b + k * 3; if (B[p - 1] !== B[q - 1]) break;
      if (enTri8(B[p - 3], B[p - 2], B[p], B[p + 1], B[q], B[q + 1], px, py) || enTri8(B[p - 3], B[p - 2], B[q], B[q + 1], B[q - 3], B[q - 2], px, py)) return true;
    }
  }
  return false;
}
function dibujarCono8(g, col) {
  const B = g.B, s = TR8 * 3; ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(g.x, g.y - 3); for (let i = 0; i <= NR8; i++) ctx.lineTo(B[i * s], B[i * s + 1]); ctx.closePath(); ctx.fill();
  ctx.beginPath(); let hay = false;
  for (let i = 0; i < NR8; i++) for (let k = 1; k < Math.min(g.NB[i], g.NB[i + 1]); k++) {
    const p = i * s + k * 3, q = p + s; if (B[p - 1] !== B[q - 1]) break;
    ctx.moveTo(B[p - 3], B[p - 2]); ctx.lineTo(B[p], B[p + 1]); ctx.lineTo(B[q], B[q + 1]); ctx.lineTo(B[q - 3], B[q - 2]); hay = true;
  }
  if (hay) ctx.fill();
}
function alumbrar8(R) {   // los faroles: solo se recalculan cuando gira un espejo
  let nuevo = null;
  for (const c of R.cristales) c.antes = c.on, c.on = false;
  for (const f of R.faroles) {
    f.n = rayo8(R, px8(f.c), f.f * 16 + 8, Math.round(Math.cos(f.ang)), Math.round(Math.sin(f.ang)), 900, f.B, 0, 6);
    for (const c of R.cristales) if (celdaRayo8 === c.celda) c.on = true;
  }
  for (const c of R.cristales) if (c.on && !c.antes) nuevo = c;
  return nuevo;
}
function distRayos8(R, x, y) {   // qué tan cerca está el rayo de farol más cercano
  let m = 1e9;
  for (const f of R.faroles) {
    let ax = px8(f.c), ay = f.f * 16 + 8;
    for (let i = 0; i < f.n; i++) {
      const bx = f.B[i * 3], by = f.B[i * 3 + 1], vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / L));
      m = Math.min(m, Math.hypot(x - ax - vx * t, y - ay - vy * t)); ax = bx; ay = by;
    }
  }
  return m;
}

// ================= 3) SOLDADITOS =================
function nuevoGuardia8(d, i) {
  const p = d.ruta[0], q = d.ruta[1];
  return { i, v: d.v, r: d.r, ruta: d.ruta, x: px8(p[0]), y: py8(p[1]), ang: p[3] ? p[3][0] : q ? Math.atan2(q[1] - p[1], q[0] - p[0]) : AB8, k: 0, te: q ? 99 : 0, est: 'ronda', t: 0, camino: [], anda: 0, mueve: false, ver: 0, globo: null, B: new Float32Array((NR8 + 1) * TR8 * 3), NB: new Uint8Array(NR8 + 1) };
}
function difAng8(a, b) { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }
function mirar8(g, a, dt, vel = 3.2) { const d = difAng8(g.ang, a); g.ang += Math.sign(d) * Math.min(Math.abs(d), vel * dt); return Math.abs(d); }
function irHacia8(g, x, y, v, dt) {   // true cuando llega
  const dx = x - g.x, dy = y - g.y, d = Math.hypot(dx, dy); if (d < 1) { g.x = x; g.y = y; return true; }
  if (mirar8(g, Math.atan2(dy, dx), dt) < 0.5) { const p = Math.min(d, v * dt); g.x += dx / d * p; g.y += dy / d * p; g.anda += dt; g.mueve = true; }
  return false;
}
function camino8(R, x0, y0, c1, f1) {   // el camino más corto por la grilla
  const w = R.w, c0 = Math.floor(x0 / 16), f0 = Math.floor((y0 - 3) / 16), ini = f0 * w + c0, fin = f1 * w + c1, de = new Int16Array(w * R.h).fill(-1), q = [ini]; de[ini] = ini;
  for (let i = 0; i < q.length && de[fin] < 0; i++) { const n = q[i], c = n % w; for (const m of [n - w, n + w, c > 0 ? n - 1 : -1, c < w - 1 ? n + 1 : -1]) if (m >= 0 && m < de.length && de[m] < 0 && !R.solido[m] && !(R.puerta && Math.floor(m / w) <= R.puerta.f)) { de[m] = n; q.push(m); } }
  if (de[fin] < 0) return [];
  const L = []; for (let n = fin; n !== ini; n = de[n]) L.unshift([n % w, Math.floor(n / w)]);
  return L;
}
function pasoGuardia8(g, R, dt, fv) {
  g.mueve = false; g.t += dt; const v = g.v * fv;
  if (g.est === 'ronda') {
    const p = g.ruta[g.k];
    if (g.te === 0 || g.te === 99) { if (irHacia8(g, px8(p[0]), py8(p[1]), v, dt)) g.te = 0.001; else return; }
    g.te += dt; const esp = (p[2] || 0.3) / fv;
    if (p[3]) mirar8(g, p[3][Math.floor(g.te / esp) % p[3].length], dt, 1.1);
    if (g.ruta.length > 1 && g.te > esp) { g.k = (g.k + 1) % g.ruta.length; g.te = 0; }
  } else if (g.est === 'oye') {
    mirar8(g, Math.atan2(g.oy - g.y, g.ox - g.x), dt, 4);
    if (g.t > 0.7) { g.camino = camino8(R, g.x, g.y, Math.floor(g.ox / 16), Math.floor((g.oy - 3) / 16)); g.est = 'va'; }
  } else if (g.est === 'va' || g.est === 'vuelve') {
    if (g.camino.length) { const [c, f] = g.camino[0]; if (irHacia8(g, px8(c), py8(f), v * 1.15, dt)) g.camino.shift(); }
    else if (g.est === 'va') { g.est = g.brillo ? 'encantado' : 'busca'; g.t = 0; g.a0 = g.ang; }
    else { g.est = 'ronda'; g.te = 0; }
  } else if (g.est === 'busca') {
    mirar8(g, g.a0 + (Math.floor(g.t / 0.8) % 2 ? 0.8 : -0.8), dt, 2.4);
    if (g.t > 2.6) { volver8(g, R); g.globo = { txt: ['Qué raro...', 'Nadie. Mmm.', '¿Un ratón?', 'Era el viento'][Math.floor(Math.random() * 4)], t: 1.6 }; }
  } else if (g.est === 'encantado') {
    mirar8(g, Math.atan2(g.oy - g.y, g.ox - g.x), dt);
    if (!g.brillo.on) { g.brillo = null; volver8(g, R); }
  }
}
function volver8(g, R) { const p = g.ruta[g.k]; g.camino = camino8(R, g.x, g.y, p[0], p[1]); g.est = 'vuelve'; }

// ================= 4) LA ESCENA DE SIGILO =================
const VEL8 = 52, VELCORRE8 = 92, VELJARRON8 = 25, ALTO8 = 160;
const HUD8 = { A: '#3cb44b', B: '#e8463a', X: '#3f6fe0', Y: '#e0a81e' };
SCENES.sigilo8 = {
  enter() {
    guion = null; cmd = null; cola.length = 0; modo = 'juego'; car = null; esc = ESC.kpalacio; ACT = {}; fx = [];
    this.poner(E.f.sala8 || 'jardin', E.f.ck8 || 0, true);
  },
  poner(k, ck, tarjeta) {
    const R = this.R = cargarSala8(k); this.k = k; this.ck = Math.min(ck, R.cks.length);
    E.f.sala8 = k; E.f.ck8 = this.ck; E.esc = 'kpalacio';
    if (E.f.esp8 && E.f.esp8.k === k) R.espejos.forEach((e, i) => { if (E.f.esp8.v[i] != null) e.k = E.f.esp8.v[i]; }); else E.f.esp8 = { k, v: R.espejos.map(e => e.k) };
    this.msg = null; this.ondas = []; this.piedra = null; this.chispas = []; this.vistos = {}; this.pausa = null; this.sale = 0; this.quieta8 = 0;
    this.tarjeta = tarjeta ? 1.7 : 0; this.tq = 0;
    this.juego = k === 'trono' ? PESCADO8 : null;
    this.renacer(); this.cx = this.camX(); this.cy = this.camY();
    if (alumbrar8(R)) this.brillar(R.cristales.find(c => c.on), true);
    this.prisma = R.d.prisma ? { i: 0, x: px8(R.d.prisma[0][0]), y: py8(R.d.prisma[0][1]) } : null;
    playSong(R.d.musica || 'sigilo8'); subirMusica(); guardarAv();
    if (F('v8_' + k)) this.decir(R.d.obj);
    if (R.d.entrar && !F('v8_' + k)) { const f = R.d.entrar; correr(function* () { yield* f(); setF('v8_' + k); }); }
  },
  fallas() { return (E.f.fal8 || {})[this.k] || 0; },
  ayuda() { return Math.min(3, Math.floor(this.fallas() / 2)); },   // cada 2 caídas, más fácil
  renacer() {   // principio de la sala o última huellita
    const R = this.R, p = this.ck ? R.cks[this.ck - 1] : null;
    this.x = p ? p.x : R.ini[0]; this.y = p ? p.y : R.ini[1]; this.fx = R.w > 20 ? 1 : 0; this.fy = R.w > 20 ? 0 : -1; this.mov = false; this.paso = 0; this.jar = null; this.ver = 0; this.atr = null; this.inmune = 1.2; this.piedra = null; this.ondas = []; this.tOnda = 0;
    R.guardias = R.d.guardias.map((g, i) => nuevoGuardia8(g, i));
    for (const c of R.cristales) if (c.on) this.brillar(c, true);
    R.jarrones.forEach(j => { j.x = j.x0; j.y = j.y0; });
    this.kc = 1 - 0.17 * this.ayuda();
    for (const g of R.guardias) conoLuz8(R, g, this.kc);
    if (this.juego) this.juego.iniciar(this);
  },
  decir(txt, quien = 'prisma', s) { this.msg = { L: wrapLines(txt, 34).slice(0, 4), quien, t: s || 2.2 + txt.length * 0.055 }; if (AC) tone(VOZ[quien] || 900, now(), 0.06, 'sine', 0.05); },
  libre(x, y) {   // ¿entra Cata parada acá?
    const R = this.R;
    for (const [dx, dy] of [[-5, -6], [5, -6], [-5, 1], [5, 1]]) { const c = Math.floor((x + dx) / 16), f = Math.floor((y + dy) / 16); if (c < 0 || f < 0 || c >= R.w || f >= R.h || R.solido[f * R.w + c]) return false; }
    const d1 = this.ver0 != null ? this.ver0 : (this.ver0 = distRayos8(R, this.x, this.y - 3)), d2 = distRayos8(R, x, y - 3);
    if (d2 < 7 && d2 < d1 - 0.001 && !(R.d.cerrada && R.abierta)) { this.tocaRayo = true; return false; }
    for (const j of R.jarrones) if (j !== this.jar && Math.abs(j.x - x) < 11 && Math.abs(j.y - y) < 8 && Math.hypot(j.x - x, j.y - y) < Math.hypot(j.x - this.x, j.y - this.y)) return false;
    return true;
  },
  intentar(dx, dy) { this.ver0 = null; if (this.libre(this.x + dx, this.y + dy)) { this.x += dx; this.y += dy; return true; } return false; },
  mover(dt) {
    let dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), dy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0);
    this.mov = false; this.corre = false; if (!dx && !dy) { this.paso = 0; return; }
    this.fx = dx; this.fy = dy;
    const corre = !this.jar && (inp.r1 || (inp.gas && !keys.KeyW) || (inp.freno && !keys.KeyS));   // en el teclado W y S también son flechas
    let v = this.jar ? VELJARRON8 : corre ? VELCORRE8 : VEL8; if (this.juego) v = this.juego.velocidad(this, corre);
    const n = Math.hypot(dx, dy), p = v * dt / n, x0 = this.x, y0 = this.y; this.tocaRayo = false;
    if (dx) this.intentar(dx * p, 0); if (dy) this.intentar(0, dy * p);
    if (this.x === x0 && this.y === y0) {   // trabada en una punta: se acomoda solita
      const q = v * dt * 0.8;
      if (!dy) { for (const s of [-1, 1]) if ([4, 8].some(o => { this.ver0 = null; return this.libre(this.x + dx * 2, this.y + s * o); })) { this.intentar(0, s * q); break; } }
      else if (!dx) { for (const s of [-1, 1]) if ([4, 8].some(o => { this.ver0 = null; return this.libre(this.x + s * o, this.y + dy * 2); })) { this.intentar(s * q, 0); break; } }
    }
    this.mov = this.x !== x0 || this.y !== y0; this.corre = corre && this.mov;
    if (this.tocaRayo && !(this.tRayo > 0)) { this.tRayo = 4; tone(1500, now(), 0.12, 'sine', 0.05, null, 900); if (!this.msg) this.decir('¡Uy, el rayo! Si lo cruzo se ilumina todo. Tengo que mandarlo para otro lado.', 'cata'); }
    if (this.mov) this.paso += dt * (corre ? 1.6 : this.jar ? 0.6 : 1);
    if (this.corre && (this.tOnda -= dt) <= 0) { this.tOnda = 0.3; this.ruido(this.x, this.y, 60); noise(now(), 0.05, 0.06, 700); }
  },
  ruido(x, y, max, piedra) { this.ondas.push({ x, y, r: 3, max, c: ['#ff8fb1', '#ffd23f', '#8ff0a8', '#8fd4f5', '#c9a8f0'][this.ondas.length % 5], piedra, oyeron: {} }); },
  brillar(c, mudo) {   // un cristal se prendió
    if (c.guardia != null) { const g = this.R.guardias[c.guardia]; if (g) { g.brillo = c; g.ox = px8(c.c); g.oy = py8(c.f); g.camino = camino8(this.R, g.x, g.y, c.puesto[0], c.puesto[1]); g.est = 'va'; g.t = 0; g.ver = 0; g.globo = { txt: '¡Ooooh!', t: 2 }; } }
    if (c.puerta && !this.R.abierta) { abrirPuerta8(this.R); if (!mudo) this.decir('¡Se abrió la puerta! Ahora el rayo te deja pasar. ¡Sos una genia!'); }
    if (mudo) return;
    [0, 4, 7, 12].forEach((s, i) => tone(NOTE('E5') * Math.pow(2, s / 12), now() + i * 0.07, 0.25, 'sine', 0.07)); this.brillitos(px8(c.c), c.f * 16);
    if (c.guardia != null) this.decir('¡Mirá! Se quedó embobado con el brillo. ¡Ahora no ve nada más!');
  },
  brillitos(x, y) { for (let i = 0; i < 9; i++) this.chispas.push({ x, y, a: i * 0.7, t: 0 }); },
  cosaCerca() {   // qué se puede hacer con A
    const R = this.R, x = this.x, y = this.y - 3;
    if (this.jar) return { q: 'salir', x: this.x, y: this.y - 24 };
    let m = null, md = 30;
    if (!R.d.fija) for (const e of R.espejos) { const d = Math.hypot(e.x - x, e.cy - y); if (d < md) { md = d; m = { q: 'girar', e, x: e.x, y: e.cy - 20 }; } }
    for (const j of R.jarrones) { const d = Math.hypot(j.x - x, j.y - 3 - y); if (d < md) { md = d; m = { q: 'entrar', j, x: j.x, y: j.y - 24 }; } }
    return m;
  },
  accion(c) {
    const R = this.R;
    if (c.q === 'girar') {
      c.e.k = (c.e.k + 1) % 4; c.e.gira = 0.2; E.f.esp8 = { k: this.k, v: R.espejos.map(e => e.k) }; guardarAv(); this.tq = 0;
      tone(700, now(), 0.06, 'triangle', 0.1); tone(1050, now() + 0.06, 0.1, 'triangle', 0.08);
      const n = alumbrar8(R); if (n) this.brillar(n);
    } else if (c.q === 'entrar') {
      this.jar = c.j; this.x = c.j.x; this.y = c.j.y; tone(300, now(), 0.15, 'triangle', 0.12, null, 520); this.brillitos(this.x, this.y - 10);
      if (!F('jarron8')) { setF('jarron8'); this.decir('Je, je. Soy un jarrón. Un jarrón con patitas.', 'cata'); }
    } else if (c.q === 'salir') {
      const j = this.jar; let ok = null;
      for (const [dx, dy] of [[this.fx, this.fy], [0, 1], [1, 0], [-1, 0], [0, -1]]) { if (!dx && !dy) continue; this.ver0 = 1e9; if (this.libre(this.x + dx * 13, this.y + dy * 11)) { ok = [dx * 13, dy * 11]; break; } }
      this.ver0 = null; if (!ok) return; this.jar = null; j.x = this.x; j.y = this.y; this.x += ok[0]; this.y += ok[1]; tone(520, now(), 0.15, 'triangle', 0.12, null, 300);
    }
  },
  dondeCae() {   // la piedrita vuela sobre columnas y arbustos, pero no sobre las paredes
    const R = this.R, n = Math.hypot(this.fx, this.fy) || 1, ux = this.fx / n, uy = this.fy / n; let bx = this.x, by = this.y;
    for (let s = 8; s <= 80; s += 4) {
      const x = this.x + ux * s, y = this.y + uy * s, c = Math.floor(x / 16), f = Math.floor((y - 3) / 16), ch = (R.d.mapa[f] || '')[c] || '#';
      if ('#LD'.includes(ch)) break; if (!R.solido[f * R.w + c]) { bx = x; by = y; }
    }
    return [bx, by];
  },
  pista() {
    const L = this.R.d.pistas(this.ck, this.R), k = 's8_' + this.k + this.ck, n = E.pistas[k] || 0; E.pistas[k] = n + 1; this.tq = 0;
    this.decir(L[n % L.length]);
  },
  atrapar(txt, g) {
    if (this.atr || this.inmune > 0) return;
    const f = E.f.fal8 || (E.f.fal8 = {}); f[this.k] = (f[this.k] || 0) + 1; guardarAv();
    this.atr = { t: 0, L: wrapLines(txt, 34) }; this.msg = null; if (g) g.est = 'vio';
    tone(880, now(), 0.1, 'square', 0.07); tone(1175, now() + 0.1, 0.2, 'square', 0.07);
  },
  camX() { return Math.max(0, Math.min(this.R.w * 16 - W, this.x - W / 2)); },
  camY() { return this.juego ? this.juego.camY(this) : Math.max(0, Math.min(this.R.h * 16 - ALTO8, this.y - ALTO8 / 2)); },
  update(dt) {
    const R = this.R; tBrillo += dt;
    for (const c of this.chispas) c.t += dt; if (this.chispas.length) this.chispas = this.chispas.filter(c => c.t < 0.7);
    if (this.tarjeta > 0) { this.tarjeta -= dt; if (inp.p.a && this.tarjeta < 1.3) this.tarjeta = 0; return; }
    if (this.pausa) { this.menu(); return; }
    if (this.sale > 0) { this.sale -= dt; if (this.sale <= 0) this.siguiente(); return; }
    if (ocupado()) { this.mov = false; if (this.juego) this.juego.camara(this, dt); pasoGuion(dt); return; }
    if (this.atr) { const a = this.atr; a.t += dt; if (a.t > 3.2 || (a.t > 1.3 && inp.p.a)) { this.renacer(); this.cx = this.camX(); this.cy = this.camY(); const f = this.fallas(); if (f % 2 === 0 && f <= 6) this.decir('Respirá hondo. ' + (this.juego ? 'Ahora canta más despacito.' : 'Los soldaditos se cansaron: ahora ven menos y van más lento.')); else if (f > 1) this.pista(); } return; }
    if (inp.p.start) { this.pausa = { i: 0 }; SFX.move(); return; }
    if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
    if (this.inmune > 0) this.inmune -= dt; if (this.tRayo > 0) this.tRayo -= dt;
    if ((this.tq += dt) > 45) this.pista();
    this.mover(dt);
    this.quieta8 = this.mov ? 0 : this.quieta8 + dt;
    if (this.jar) { this.jar.x = this.x; this.jar.y = this.y; }
    const c = this.cerca8 = this.cosaCerca();
    if (inp.p.a && !(this.juego && this.juego.boton(this)) && c && !(this.jar && this.ver > 0)) this.accion(c); else if (inp.p.a && this.msg) this.msg = null;
    if (inp.p.x && R.d.piedras && !this.piedra && !this.jar) { const [bx, by] = this.dondeCae(); this.piedra = { x0: this.x, y0: this.y, x1: bx, y1: by, t: 0 }; tone(600, now(), 0.1, 'triangle', 0.06, null, 900); }
    if (inp.p.y) this.pista();
    this.sonidos(dt);
    for (const e of R.espejos) if (e.gira > 0) e.gira -= dt;
    this.vigilar(dt); if (this.atr) return;
    if (this.juego) { this.juego.update(this, dt); if (this.atr || ocupado()) return; }
    this.recorrido(dt);
    const k = Math.min(1, dt * 7); this.cx += (this.camX() - this.cx) * k; if (this.juego) this.juego.camara(this, dt); else this.cy += (this.camY() - this.cy) * k;
  },
  sonidos(dt) {   // piedrita en el aire y ondas de ruido
    const p = this.piedra;
    if (p) { p.t += dt; if (p.t > 0.45 && !p.cayo) { p.cayo = true; this.ruido(p.x1, p.y1, 92, true); tone(1300, now(), 0.05, 'triangle', 0.12); tone(1000, now() + 0.09, 0.05, 'triangle', 0.08); } if (p.t > 1.6) this.piedra = null; }
    for (const o of this.ondas) {
      o.r += dt * 120;
      for (const g of this.R.guardias) if (!o.oyeron[g.i] && !g.brillo && g.est !== 'vio' && Math.hypot(g.x - o.x, g.y - o.y) < o.r) {
        o.oyeron[g.i] = 1; if (camino8(this.R, g.x, g.y, Math.floor(o.x / 16), Math.floor((o.y - 3) / 16)).length > 10) continue;   // está del otro lado de la pared: no se oye
        g.est = 'oye'; g.t = 0; g.ox = o.x; g.oy = o.y; g.globo = null; tone(700, now(), 0.08, 'square', 0.04); tone(930, now() + 0.09, 0.12, 'square', 0.04);
        if (!o.piedra && !F('corrio8')) { setF('corrio8'); this.decir('¿Viste? Las ondas de colores son tu ruido. Si tocan a un soldadito, va a mirar.'); }
      }
    }
    this.ondas = this.ondas.filter(o => o.r < o.max);
  },
  vigilar(dt) {
    const R = this.R, ay = this.ayuda(), fv = 1 - 0.15 * ay, gracia = (this.k === 'jardin' || this.jar ? 1.1 : 0.95) * (1 + 0.4 * ay), px = this.x, py = this.y - 3;
    const adorno = this.jar && this.quieta8 > 0.12; let peor = 0;
    for (const g of R.guardias) {
      if (g.globo && (g.globo.t -= dt) <= 0) g.globo = null;
      if (g.ver < 0.05) pasoGuardia8(g, R, dt, fv); else g.mueve = false;
      if (g.est === 'encantado' || g.brillo) { g.ver = 0; continue; }
      conoLuz8(R, g, this.kc);
      const toca = !this.jar && Math.hypot(g.x - px, g.y - 3 - py) < 13, luz = toca || enCono8(g, px, py);
      if (luz && !adorno && this.inmune <= 0) {
        if (g.ver === 0) { tone(980, now(), 0.09, 'square', 0.05); g.globo = null; }
        g.ver += dt / gracia; if (g.ver >= 1) { this.atrapar(this.jar ? '¡Un jarrón con patitas! Señor jarrón, lo acompaño a su lugar.' : ['¡Te vi! Señorita, la acompaño a la entrada. Cuidado con el escalón.', '¡Alto ahí! Qué lindo pañuelo. Pero por acá no se puede.', '¡Una ninja! ¡Qué emoción! Venga, la acompaño de la mano.'][this.fallas() % 3], g); return; }
      } else {
        if (luz && adorno) { g.adm = (g.adm || 0) + dt; if (g.adm > 0.5 && !g.globo && !(g.tj > 0)) { g.nj = (g.nj || 0); g.globo = { txt: ['Qué jarrón más lindo', '¿Estaba acá antes?', 'Mmm... un jarrón', 'Permiso, jarrón'][(g.nj++ + g.i) % 4], t: 2.2 }; g.tj = 6; } } else g.adm = 0;
        if (g.tj > 0) g.tj -= dt;
        if (g.ver > 0) { g.ver = Math.max(0, g.ver - dt * 1.3); if (g.ver === 0) { g.globo = { txt: '¿Eh? No, nada.', t: 1.2 }; } }
      }
      peor = Math.max(peor, g.ver);
    }
    if (!this.juego) this.ver = peor;
  },
  recorrido(dt) {   // gemitas, huellitas, avisos, Prisma y la puerta
    const R = this.R, x = this.x, y = this.y;
    for (const g of R.gemas) if (g.hay && Math.hypot(g.x - x, g.y - y) < 12) { g.hay = false; gemas8()[g.id] = 1; guardarAv(); SFX.bombon(); this.brillitos(g.x, g.y - 6); }
    R.cks.forEach((c, i) => { if (i + 1 > this.ck && Math.hypot(c.x - x, c.y - y) < 20) { this.ck = E.f.ck8 = i + 1; guardarAv(); this.tq = 0; SFX.control(); this.brillitos(c.x, c.y - 4); } });
    const cc = Math.floor(x / 16), ff = Math.floor((y - 3) / 16);
    (R.d.avisos || []).forEach((a, i) => { if (!this.vistos[i] && cc >= a[0] && ff >= a[1] && cc <= a[2] && ff <= a[3]) { this.vistos[i] = 1; this.decir(a[5], a[4]); } });
    if (this.prisma) { const p = this.prisma, L = R.d.prisma; while (p.i < L.length - 1 && x > px8(L[p.i][0]) + 40) p.i++; const tx = px8(L[p.i][0]), ty = py8(L[p.i][1]), d = Math.hypot(tx - p.x, ty - p.y); p.mv = d > 1; if (p.mv) { const v = Math.min(d, 130 * dt); p.x += (tx - p.x) / d * v; p.y += (ty - p.y) / d * v; } }
    if (R.puerta) {
      const dx = Math.abs(x - (R.puerta.c + 1) * 16), dy = y - (R.puerta.f + 1) * 16;
      if (R.abierta && dx < 15 && dy < 6) { if (this.jar) this.jar = null; this.sale = 0.5; SFX.sale(); }
      else if (!R.abierta && dx < 16 && dy < 14 && !(this.tPuerta > 0)) { this.tPuerta = 6; this.decir(R.d.cerrada, 'cata'); }
      if (this.tPuerta > 0) this.tPuerta -= dt;
    }
  },
  siguiente() {
    const i = ORDEN8.indexOf(this.k); E.f.esp8 = null;
    if (i < 0 || i >= ORDEN8.length - 1) { this.playa(); return; }
    this.poner(ORDEN8[i + 1], 0, true);
  },
  playa(x = 150) { E.esc = 'kplaya'; E.x = x; E.dir = 1; guardarAv(); go('aventura'); },
  menu() {
    const p = this.pausa, n = 4;
    if (inp.p.up) { p.i = (p.i + n - 1) % n; SFX.move(); } if (inp.p.down) { p.i = (p.i + 1) % n; SFX.move(); }
    if (inp.p.start || inp.p.b) { this.pausa = null; SFX.back(); return; }
    if (!inp.p.a) return; SFX.ok(); this.pausa = null;
    if (p.i === 1) { E.f.esp8 = null; this.poner(this.k, 0, false); }
    if (p.i === 2) this.playa();
    if (p.i === 3) { guardarAv(); go('avMapa'); }
  },
  // ---------- Dibujo ----------
  draw() {
    const R = this.R; if (!R) return;
    if (this.tarjeta > 0) { this.dibujarTarjeta(); return; }
    if (this.atr && this.atr.t > 0.9) { this.dibujarVuelta(); return; }
    const X = Math.round(this.cx), Y = Math.round(this.cy);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, ALTO8); ctx.clip(); ctx.translate(-X, -Y);
    ctx.drawImage(R.fondo, X, Y, Math.min(W, R.w * 16), ALTO8, X, Y, Math.min(W, R.w * 16), ALTO8);
    if (R.puerta) { const p = R.puerta; hoja8('puerta', R.abierta ? 1 : 0, (p.c + 1) * 16, (p.f + 1) * 16); }
    R.cks.forEach((c, i) => this.huellita(c.x, c.y - 3, i < this.ck));
    if (this.juego) this.juego.dibujarPiso(this);
    this.dibujarRayos();
    for (const g of R.guardias) if (!g.brillo) dibujarCono8(g, g.ver > 0 ? `rgba(255,${Math.round(150 - g.ver * 90)},90,0.55)` : g.est === 'oye' || g.est === 'va' || g.est === 'busca' ? 'rgba(255,180,70,0.5)' : 'rgba(255,226,90,0.5)');
    this.marcaPiedra();
    this.dibujarCosas(X, Y);
    for (const o of this.ondas) { ctx.globalAlpha = Math.max(0, 1 - o.r / o.max) * 0.9 + 0.1; ctx.strokeStyle = o.c; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(o.x, o.y - 2, o.r, o.r * 0.8, 0, 0, 7); ctx.stroke(); } ctx.globalAlpha = 1;
    for (const c of this.chispas) { ctx.globalAlpha = 1 - c.t / 0.7; ctx.fillStyle = '#fff6c0'; const r = 4 + c.t * 26; ctx.fillRect(Math.round(c.x + Math.cos(c.a) * r), Math.round(c.y + Math.sin(c.a) * r), 2, 2); } ctx.globalAlpha = 1;
    this.globos();
    if (this.juego) this.juego.dibujarArriba(this);
    if (!ocupado() && !this.atr && this.cerca8 && !(this.jar && this.ver > 0)) this.botonito('A', this.cerca8.x, this.cerca8.y + Math.round(Math.sin(T * 5)));
    ctx.restore();
    this.dibujarHud();
    if (this.sale > 0) { ctx.fillStyle = `rgba(255,246,200,${1 - this.sale * 2})`; ctx.fillRect(0, 0, W, H); }
    if (cmd && cmd.draw) cmd.draw();
    if (this.pausa) this.dibujarMenu();
  },
  huellita(x, y, on) {   // la patita de Prisma: guarda el lugar
    ctx.globalAlpha = on ? 0.95 : 0.45 + Math.sin(T * 4) * 0.2; ctx.fillStyle = on ? '#ffe680' : '#bfe6ff';
    ctx.fillRect(x - 3, y, 6, 4); ctx.fillRect(x - 2, y + 4, 4, 1); for (const [a, b] of [[-6, -2], [-3, -5], [1, -5], [4, -2]]) ctx.fillRect(x + a, y + b, 2, 3); ctx.globalAlpha = 1;
  },
  dibujarRayos() {
    const R = this.R;
    for (const f of R.faroles) for (const [an, col] of R.d.cerrada && R.abierta ? [[9, 'rgba(255,226,130,0.16)'], [3, 'rgba(255,240,180,0.3)']] : [[9, 'rgba(160,230,255,0.28)'], [4, 'rgba(220,248,255,0.65)']]) {
      ctx.strokeStyle = col; ctx.lineWidth = an + (an > 5 ? Math.sin(T * 6) : 0); ctx.beginPath(); ctx.moveTo(px8(f.c), f.f * 16 + 8); for (let i = 0; i < f.n; i++) ctx.lineTo(f.B[i * 3], f.B[i * 3 + 1]); ctx.stroke();
    }
    for (const f of R.faroles) { const x = f.c * 16, y = f.f * 16; ctx.fillStyle = '#1e1438'; ctx.fillRect(x + 2, y + 2, 12, 12); ctx.fillStyle = '#e2b250'; ctx.fillRect(x + 3, y + 3, 10, 10); ctx.fillStyle = Math.floor(T * 4) % 4 ? '#dff6ff' : '#ffffff'; ctx.fillRect(x + 5, y + 5, 6, 6); }
  },
  marcaPiedra() {
    const p = this.piedra, R = this.R;
    if (p) return;
    if (!R.d.piedras || this.jar || ocupado()) return;
    const [x, y] = this.dondeCae(); ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 1; i < 6; i++) { const k = i / 6; ctx.fillRect(Math.round(this.x + (x - this.x) * k), Math.round(this.y - 8 + (y + 6 - this.y) * k - Math.sin(k * Math.PI) * 16), 1, 1); }
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y - 2), 5 + Math.sin(T * 5), 3.5, 0, 0, 7); ctx.stroke();
  },
  dibujarCosas(X, Y) {   // todo lo que tiene altura, de atrás para adelante
    const R = this.R, L = []; const ve = (x, y) => x > X - 24 && x < X + W + 24 && y > Y - 4 && y < Y + ALTO8 + 40;
    const S = (x, y, w) => { ctx.fillStyle = 'rgba(20,10,50,0.3)'; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y) - 1, w, w * 0.4, 0, 0, 7); ctx.fill(); };
    for (const c of R.columnas) if (ve(c.x, c.y)) L.push([c.y, () => { const tapa = Math.abs(this.x - c.x) < 14 && this.y < c.y && this.y > c.y - 30; if (tapa) ctx.globalAlpha = 0.5; hoja8('columna', 0, c.x, c.y); ctx.globalAlpha = 1; }]);
    for (const e of R.espejos) if (ve(e.x, e.cy)) L.push([e.cy + 6, () => { S(e.x, e.cy + 6, 7); const [ux, uy] = UESP8[e.k]; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(e.x - ux * 10, e.cy + 2 - uy * 8); ctx.lineTo(e.x + ux * 10, e.cy + 2 + uy * 8); ctx.stroke(); hoja8('espejo', e.k, e.x, e.cy + 7 - (e.gira > 0 ? 2 : 0)); }]);
    for (const c of R.cristales) L.push([c.f * 16 + 14, () => { if (c.on) { ctx.fillStyle = `rgba(255,226,130,${0.25 + Math.sin(T * 5) * 0.08})`; ctx.beginPath(); ctx.arc(px8(c.c), c.f * 16 + 6, 17, 0, 7); ctx.fill(); } hoja8('cristal', c.on ? 1 : 0, px8(c.c), c.f * 16 + 15); }]);
    for (const j of R.jarrones) if (j !== this.jar && ve(j.x, j.y)) L.push([j.y, () => { S(j.x, j.y + 1, 7); hoja8('jarron', 0, j.x, j.y + 2); }]);
    for (const g of R.gemas) if (g.hay && ve(g.x, g.y)) L.push([g.y, () => { S(g.x, g.y, 3); hoja8('gema', 0, g.x, g.y - 3 + Math.round(Math.sin(T * 3 + g.x) * 1.5)); }]);
    for (const g of R.guardias) if (ve(g.x, g.y)) L.push([g.y, () => { S(g.x, g.y + 1, 6); this.personaje('soldado', g.x, g.y + 2, Math.cos(g.ang), Math.sin(g.ang), g.mueve, g.anda * 6); }]);
    if (this.prisma) { const p = this.prisma; L.push([p.y, () => { S(p.x, p.y, 8); hoja8('prisma', p.mv || Math.floor(T * 2) % 4 === 0 ? 1 : 0, p.x, p.y + (p.mv ? -Math.abs(Math.sin(T * 14)) * 3 : 0), this.x < p.x); }]); }
    if (this.piedra) { const p = this.piedra, k = Math.min(1, p.t / 0.45); L.push([p.y1, () => hoja8('piedrita', 0, p.x0 + (p.x1 - p.x0) * k, p.y0 + (p.y1 - p.y0) * k - (p.cayo ? 0 : 8 * (1 - k) + Math.sin(k * Math.PI) * 18))]); }
    if (this.juego) this.juego.cosas(this, L);
    L.push([this.y + 0.1, () => {
      S(this.x, this.y + 1, this.jar ? 7 : 5);
      if (this.jar) { const b = this.mov ? Math.floor(this.paso * 10) % 2 : 0; if (this.mov) { ctx.fillStyle = '#26223a'; ctx.fillRect(Math.round(this.x) - 4 + b, Math.round(this.y), 3, 2); ctx.fillRect(Math.round(this.x) + 1 - b, Math.round(this.y), 3, 2); }
        hoja8('jarron', 0, this.x + (this.mov ? (b ? 1 : -1) * 0.6 : 0), this.y + (this.mov ? 0 - b : 2));
        if (this.mov || (!this.ver && T % 4 < 1.2)) { ctx.fillStyle = '#26223a'; ctx.fillRect(Math.round(this.x) - 4, Math.round(this.y) - 20 - b, 8, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(this.x) - 3, Math.round(this.y) - 20 - b, 2, 2); ctx.fillRect(Math.round(this.x) + 1, Math.round(this.y) - 20 - b, 2, 2); } }
      else this.personaje('ninja', this.x, this.y + 2, this.fx, this.fy, this.mov, this.paso * 8);
    }]);
    L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
  },
  personaje(n, x, y, dx, dy, anda, p) { const g = Math.abs(dx) >= Math.abs(dy) * 0.95 && dx ? 2 : dy < 0 ? 1 : 0; hoja8(n, g * 3 + (anda ? 1 + Math.floor(p) % 2 : 0), x, y, g === 2 && dx < 0); },
  globos() {   // "?" y "!" y lo que piensan los soldaditos
    for (const g of this.R.guardias) {
      const x = Math.round(g.x), y = Math.round(g.y) - 34;
      if (g.est === 'vio') { drawTextCenter('!', x, y - 6, '#ff5a4a', 2, '#fff'); continue; }
      if (g.ver > 0) { drawTextCenter('!', x, y, '#ffb03a', 1, '#28180f'); ctx.fillStyle = '#28180f'; ctx.fillRect(x - 9, y + 9, 18, 3); ctx.fillStyle = '#ff7a4a'; ctx.fillRect(x - 8, y + 10, Math.round(16 * Math.min(1, g.ver)), 1); }
      else if (g.globo) { const w = textWidth(g.globo.txt) + 6, X = Math.max(this.cx + 2, Math.min(this.cx + W - w - 2, x - w / 2)), Y = Math.max(this.cy + 2, y - 2); panel(Math.round(X), Math.round(Y), w, 12, 'rgba(255,250,240,0.95)', '#28180f'); drawText(g.globo.txt, X + 3, Y + 2, '#28180f'); }
      else if (g.est === 'oye' || g.est === 'va' || g.est === 'busca') drawTextCenter('?', x, y, '#ffe680', 1, '#28180f');
      else if (g.est === 'encantado') { for (let i = 0; i < 2; i++) { const k = (T * 0.8 + i * 0.5) % 1; corazonPix7(x + (i ? 6 : -6), y + 8 - k * 12, '#ff8fb1', 1 - k); } }
    }
  },
  botonito(l, x, y) { x = Math.round(x); y = Math.round(y); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); ctx.fillStyle = HUD8[l]; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); drawText(l, x - 4, y - 4, '#fff'); },
  dibujarHud() {
    ctx.fillStyle = '#1a1236'; ctx.fillRect(0, ALTO8, W, H - ALTO8); ctx.fillStyle = '#c9a24a'; ctx.fillRect(0, ALTO8, W, 1);
    if (ocupado()) return;
    if (!this.atr) this.flechaPuerta();
    // los botones que sirven en esta sala
    const q = this.cerca8, C = this.R.d.controles().filter(c => c[0] !== 'A' && !(this.jar && (c[0] === 'X' || c[0] === 'R1'))); if (this.jar) C.unshift(['A', 'salir']); else C.unshift(['A', q ? (q.q === 'girar' ? 'girar' : 'jarrón') : 'usar']);
    let x = 4;
    for (const [b, t] of C) { const w = b.length > 1 ? 18 : 10; ctx.fillStyle = HUD8[b] || '#8a86b0'; if (b.length > 1) ctx.fillRect(x, 163, w, 10); else { ctx.beginPath(); ctx.arc(x + 5, 168, 5.5, 0, 7); ctx.fill(); } drawText(b, x + 1, 164, '#fff'); drawText(t, x + w + 3, 164, b === 'A' && !q && !this.jar ? '#6a6490' : '#e8e4ff'); x += w + 9 + textWidth(t); }
    const n = nGemas8(this.k) + '/' + BASE_GEMAS8[this.k]; hoja8('gema', 0, W - textWidth(n) - 11, 173); drawText(n, W - textWidth(n) - 4, 165, '#ffc0e0');
    ctx.fillStyle = this.ver > 0 ? '#ff7a4a' : this.jar ? '#8fd4f5' : '#3a2f66'; ctx.fillRect(0, 177, W * (this.ver > 0 ? Math.min(1, this.ver) : 1), 3);   // barrita: cuánto la están viendo
    const m = this.msg;
    if (m && !ocupado()) {
      const h = Math.max(26, m.L.length * 10 + 8), y = this.juego && this.y - this.cy > 126 ? 60 : this.ladoMsg(m, h) ? ALTO8 - h - 2 : 2;   // en el trono va al medio: que se vea a Esquirla panel(2, y, 316, h, 'rgba(255,250,240,0.95)', '#28180f');
      if (m.quien === 'prisma' && IMG.cara_prisma_contento) ctx.drawImage(IMG.cara_prisma_contento, 6, 4, 86, 86, 5, y + 2, 22, 22); else dibujarCaraChica(m.quien, 5, y + 2, 22); m.L.forEach((l, i) => drawText(l, 32, y + 5 + i * 10, '#28180f'));
    }
  },
  ladoMsg(m, h) {   // true = abajo. Que no tape a Cata ni a los soldaditos; no salta de lado sin necesidad
    const tapa = ab => { const f = (y, p) => { const q = y - this.cy; return (ab ? q > ALTO8 - h - 4 && q < ALTO8 + 20 : q > 0 && q - 26 < h + 4) ? p : 0; }; let n = f(this.y, 5); for (const g of this.R.guardias) if (Math.abs(g.x - this.cx - 160) < 170) n += f(g.y, 2); if (this.juego) n += f(this.juego.y, 3); return n; };
    if (m.ab == null || tapa(m.ab) >= 5) { const a = tapa(true), b = tapa(false); m.ab = a === b ? !!m.ab : a < b; } return m.ab;
  },
  flechaPuerta() {   // para dónde queda la puerta, si no se ve en pantalla (o saltando arriba de la puerta, si se ve)
    const p = this.R.puerta; if (!p || this.sale > 0) return;
    const x = (p.c + 1) * 16 - this.cx, y = (p.f + 1) * 16 - this.cy - 16, b = Math.sin(T * 5) * 2, m = this.msg, h = m ? Math.max(26, m.L.length * 10 + 8) + 4 : 0;
    const ve = x > 8 && x < W - 8 && y > 4 && y < ALTO8 - 4; if (ve && !this.R.abierta) return;
    let X = Math.max(12, Math.min(W - 12, x)), Y = Math.max(12 + (m && !m.ab ? h : 0), Math.min(ALTO8 - 12 - (m && m.ab ? h : 0), y)), a = Math.atan2(y - Y, x - X); if (ve) { Y = y + 28; a = -Math.PI / 2; if (Y < h + 8 && m && !m.ab) return; }
    ctx.save(); ctx.translate(Math.round(X + Math.cos(a) * b), Math.round(Y + Math.sin(a) * b)); ctx.rotate(a);
    for (const [k, c] of [[2, '#28180f'], [0, '#ffd23f']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(8 + k * 1.5, 0); ctx.lineTo(-1 - k, -7 - k); ctx.lineTo(-1 - k, -3 - k); ctx.lineTo(-7 - k, -3 - k); ctx.lineTo(-7 - k, 3 + k); ctx.lineTo(-1 - k, 3 + k); ctx.lineTo(-1 - k, 7 + k); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  },
  dibujarTarjeta() {
    ctx.fillStyle = '#120c2a'; ctx.fillRect(0, 0, W, H); const i = ORDEN8.indexOf(this.k);
    drawTextCenter('Sala ' + (i + 1) + ' de ' + ORDEN8.length, 160, 62, '#8fd4f5'); drawTextCenter(this.R.d.n, 160, 78, '#ffe6a0', 2);
    this.personaje('ninja', 160, 128, 1, 0, true, T * 8);
  },
  dibujarVuelta() {   // el soldadito la acompaña al principio, de la mano
    const a = this.atr, k = a.t - 0.9; ctx.fillStyle = '#120c2a'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#3a2f66'; ctx.fillRect(0, 122, W, 2);
    const x = 236 - k * 52; this.personaje('soldado', x, 122, -1, 0, true, T * 7); this.personaje('ninja', x + 17, 122, -1, 0, true, T * 7 + 1);
    ctx.fillStyle = '#f7cdaa'; ctx.fillRect(Math.round(x) + 7, 113, 4, 2);
    a.L.forEach((l, i) => drawTextCenter(l, 160, 50 + i * 12, '#ffe6a0')); drawTextCenter(this.ck ? 'Volvés a la huellita' : 'Volvés a la entrada', 160, 144, '#8fd4f5');
  },
  dibujarMenu() {
    ctx.fillStyle = 'rgba(10,6,30,0.6)'; ctx.fillRect(0, 0, W, H); panel(50, 40, 220, 84, 'rgba(40,24,60,0.96)', '#ffd23f'); drawTextCenter('Pausa', 160, 46, '#ffd23f');
    ['Seguir', 'Empezar la sala de nuevo', 'Volver a la playa', 'Ir al mapa'].forEach((o, i) => drawTextCenter((i === this.pausa.i ? '> ' : '  ') + o, 152, 62 + i * 14, i === this.pausa.i ? '#ffd23f' : '#e8e4ff'));
  },
};

// ================= 5) FINAL PROVISORIO: "UN, DOS, TRES, PESCADO" =================
// Todo el final está en PESCADO8 (el juego) y ganarPescado8 / finalCap8 (lo que pasa después). Para cambiarlo: otro objeto con los
// mismos métodos (iniciar, update, velocidad, boton, camY, camara, cosas, dibujarPiso, dibujarArriba) en SCENES.sigilo8.poner.
// Tramo 0: quedarse quieta. Tramo 1: luz dorada, hay que taparse atrás de algo (y amaga). Tramo 2: adentro de un jarrón, más rápido.
const TRAMOS8 = [{ y: 22, silaba: 0.75, mira: 1.5, v: 17, amaga: 0, meta: 24 }, { y: 12, silaba: 0.68, mira: 1.6, v: 36, amaga: 0.35, meta: 14 }, { y: 4, silaba: 0.52, mira: 1.7, v: 52, vj: 15, amaga: 0.4, meta: -9 }];
const CANTO8 = [['Un...', 'E5'], ['dos...', 'G5'], ['tres...', 'B5']];
const TAPAS8 = [[9, 17], [5, 15], [14, 15], [8, 14], [11, 14]];   // columnas y espejos del tramo 1
const sombra8 = ([c, f], x, y) => { const dx = px8(c) - x, dy = f * 16 + 8 - y, d = Math.hypot(dx, dy); return [px8(c) + dx / d * 19, f * 16 + 8 + dy / d * 19]; };
const DICE8 = ['Mmm... me pareció oír algo.', '¿Ese jarrón estaba ahí?', 'Juraría que estaba más lejos...', 'Qué jarrón tan simpático.', '¿Los jarrones respiran?'];
const PESCADO8 = {
  iniciar(S) {
    this.tr = Math.min(2, S.ck); const t = TRAMOS8[this.tr]; this.x = 160; this.y = py8(t.y); this.est = 'canta'; this.t = -0.6; this.sil = -1; this.ciclo = 0; this.nd = 0; this.globo = null; this.plan(S);
    this.B = this.B || new Float32Array(49 * 3); this.cam = this.camY(S);
  },
  plan(S) { const t = TRAMOS8[this.tr], ay = 1 + 0.2 * S.ayuda(); this.ps = t.silaba * ay * Math.max(0.82, 1 - this.ciclo * 0.05) * (this.ciclo % 3 === 2 ? 0.85 : 1); this.am = this.ciclo > 0 && Math.random() < t.amaga ? 1 + Math.floor(Math.random() * 2) : -1; },
  camY() { return (2 - this.tr) * 160; },
  camara(S, dt) { const d = this.camY(S) - S.cy; S.cy += Math.sign(d) * Math.min(Math.abs(d), 130 * dt); },
  velocidad(S, corre) { const t = TRAMOS8[this.tr]; return S.jar ? t.vj || 16 : corre ? VELCORRE8 : t.v; },
  cerca(S) { return this.tr === 2 && Math.hypot(S.x - this.x, S.y - this.y) < 27; },
  boton(S) { if (!this.cerca(S) || this.est === 'mira') return false; S.jar = null; ganarPescado8(S); return true; },
  tapada(S, x) {   // ¿algo le tapa la luz?
    const dx = x - this.x, dy = S.y - 3 - this.y, d = Math.hypot(dx, dy) || 1; rayo8(S.R, this.x, this.y, dx / d, dy / d, d, this.L1 || (this.L1 = new Float32Array(9)), 0, 1);
    return Math.hypot(this.L1[0] - this.x, this.L1[1] - this.y) < d - 2;
  },
  prender(S) { for (let i = 0; i <= 48; i++) { const a = 0.12 + (Math.PI - 0.24) * i / 48; rayo8(S.R, this.x, this.y, Math.cos(a), Math.sin(a), 210, this.B, i * 3, 1); } },
  update(S, dt) {
    const tr = this.tr, T8 = TRAMOS8[tr]; this.t += dt; if (this.globo && (this.globo.t -= dt) <= 0) this.globo = null;
    for (const o of S.ondas) if (!o.oyo && this.est === 'canta' && Math.hypot(o.x - this.x, o.y - this.y) < o.r + 60) { o.oyo = 1; this.pasar('aviso'); this.globo = { txt: '¿Quién corre?', t: 1 }; }
    if (this.est === 'canta') {
      const k = Math.floor(this.t / this.ps);
      if (this.t >= 0 && k !== this.sil) {
        if (this.am >= 0 && k === this.am + 1) { this.am = -1; this.t = k * this.ps - 0.001; this.vuelveA = k - 1; this.pasar('amago', true); tone(520, now(), 0.15, 'sine', 0.07); this.globo = { txt: '¿Mmm?', t: 0.7 }; return; }
        this.sil = k;
        if (k < 3) { const f = NOTE(CANTO8[k][1]); tone(f, now(), this.ps * 0.8, 'sine', 0.13); tone(f * 2, now(), this.ps * 0.5, 'sine', 0.03); this.globo = { txt: CANTO8[k][0], t: this.ps }; }
        else { this.pasar('aviso'); this.globo = { txt: '¡PESCADO!', t: 1.1 }; [NOTE('E6'), NOTE('G#6')].forEach((f, i) => tone(f, now() + i * 0.1, 0.14, 'square', 0.06)); }
      }
    } else if (this.est === 'amago') { if (this.t > 0.55) { this.est = 'canta'; this.sil = this.vuelveA; this.t = (this.vuelveA + 1) * this.ps - 0.02; } }
    else if (this.est === 'aviso') { if (this.t > 0.6 + 0.12 * S.ayuda()) { this.prender(S); this.pasar('mira'); this.jv = 0; tone(1800, now(), 0.25, 'sine', 0.04, null, 1200); } }
    else if (this.est === 'mira') {
      const tap = this.tapada(S, S.x - 4) || this.tapada(S, S.x + 4), adorno = S.jar && S.quieta8 > 0.12, ay = 1 + 0.4 * S.ayuda();
      const mal = tap || adorno ? 0 : tr === 0 ? (S.quieta8 < 0.12 ? 1 / 0.45 : 0) : 1 / 0.75;
      if (this.t > 0.12 && S.inmune <= 0) S.ver = mal ? S.ver + dt * mal / ay : Math.max(0, S.ver - dt);
      if (S.ver >= 1) { S.atrapar(S.jar ? '¡Pescado! Los jarrones no caminan. Vuelva a su lugar, señor jarrón.' : tr === 0 ? '¡Pescado! Se te movió un pie. ¡Al principio!' : '¡Pescado! La luz dorada te encontró.'); return; }
      if (adorno && !tap && !this.jv && this.t > 0.4) { this.jv = 1; this.globo = { txt: DICE8[1 + this.nd++ % 4], t: 2 }; }
      else if (!S.jar && !this.jv && this.t > 0.4 && S.ver < 0.2) { this.jv = 1; this.globo = { txt: 'Mmm... ¿nadie?', t: 1 }; }
      if (this.t > T8.mira) this.pasar('gira');
    } else if (this.est === 'gira') { S.ver = 0; if (this.t > 0.35) { this.est = 'canta'; this.t = -0.15; this.sil = -1; this.ciclo++; this.plan(S); } }
    if (this.est !== 'mira' && this.est !== 'gira') S.ver = Math.max(0, S.ver - dt * 2);
    if (this.est !== 'mira' && T8.meta > 0 && S.y < py8(T8.meta)) this.avanzar(S);
  },
  pasar(e) { this.est = e; this.t = 0; },
  avanzar(S) {   // terminó un tramo: Esquirla se va más cerca del trono
    const P = this; S.ver = 0; S.msg = null; P.globo = null; P.est = 'camina';
    correr(function* () {
      yield D('esquirla', 'enojado', P.tr === 0 ? 'Mmm... siento cosquillas en la espalda. Mejor me voy más cerca del trono.' : '¡Acá hay algo raro! Me voy pegadita a mi trono.');
      const cc = S.R.cks[P.tr]; S.ck = E.f.ck8 = P.tr + 1; guardarAv(); P.tr++; const yf = py8(TRAMOS8[P.tr].y);
      yield { update(dt) { P.y = Math.max(yf, P.y - 80 * dt); const dx = cc.x - S.x, dy = cc.y - S.y, d = Math.hypot(dx, dy); S.mov = d > 2; if (S.mov) { const p = Math.min(d, 70 * dt); S.x += dx / d * p; S.y += dy / d * p; S.fx = 0; S.fy = -1; S.paso += dt; } return P.y === yf && !S.mov && Math.abs(P.camY(S) - S.cy) < 1; } };
      SFX.control(); S.inmune = 1; P.est = 'canta'; P.t = -1.2; P.sil = -1; P.ciclo = 0; P.plan(S);
      if (P.tr === 1) { yield D('prisma', 'contento', '¡Ojo! Ahora mira con luz dorada: quieta no alcanza. ¡Escondete atrás de las columnas y los espejos!'); yield D('prisma', 'contento', 'Los círculos violetas son lugares seguros. ¡Y a veces amaga!'); }
      else { yield D('cata', 'sorprendido', 'Acá no hay nada para esconderse... ¡Pero hay jarrones!'); yield D('prisma', 'riendo', '¡A ser jarrón! Llegá pegadita a ella y tocale el hombro con A.'); }
    });
  },
  dibujarPiso(S) {
    if (this.tr === 1) for (const c of TAPAS8) { const [a, b] = sombra8(c, this.x, this.y); ctx.fillStyle = `rgba(190,120,255,${0.4 + Math.sin(T * 3) * 0.1})`; ctx.beginPath(); ctx.ellipse(a, b, 8, 5, 0, 0, 7); ctx.fill(); }
    if (this.est !== 'mira') return;
    const B = this.B; ctx.fillStyle = this.tr ? 'rgba(255,214,90,0.45)' : 'rgba(170,236,255,0.42)'; ctx.beginPath(); ctx.moveTo(this.x, this.y); for (let i = 0; i <= 48; i++) ctx.lineTo(B[i * 3], B[i * 3 + 1]); ctx.closePath(); ctx.fill();
  },
  cosas(S, L) {
    L.push([3 * 16 - 2, () => hoja8('trono', 0, 160, 3 * 16 + 2)]);
    const f = this.est === 'mira' || this.est === 'hablar' ? 2 : this.est === 'aviso' || this.est === 'amago' || this.est === 'gira' ? 1 : 0, b = this.est === 'canta' ? Math.round(Math.sin(this.t * 6)) : 0;
    L.push([this.y, () => { ctx.fillStyle = 'rgba(20,10,50,0.3)'; ctx.beginPath(); ctx.ellipse(160, this.y + 1, 11, 4, 0, 0, 7); ctx.fill(); hoja8('esquirla', f, this.x + (this.est === 'aviso' ? Math.round(Math.sin(T * 40)) : b), this.y + 3); }]);
  },
  dibujarArriba(S) {
    if (this.globo && !ocupado()) { const t = this.globo.txt, w = textWidth(t) + 8, y = Math.max(S.cy + 2, this.y - 47), g = t === '¡PESCADO!'; const X = Math.round(Math.min(this.x + 20, W - w - 4)); panel(X, y, w, 13, g ? '#ffd23f' : 'rgba(255,250,240,0.95)', '#28180f'); drawText(t, X + 4, y + 3, g ? '#c0392b' : '#28180f'); }
    if (this.est === 'aviso') drawTextCenter('!', this.x - 22, this.y - 38, '#ff5a4a', 2, '#fff');
    if (this.cerca(S) && this.est !== 'mira' && !ocupado()) { const w = 146; panel(160 - w / 2, this.y + 26, w, 13, '#28180f', '#ffd23f'); drawTextCenter('A: tocar el hombro', 160, this.y + 29, '#ffd23f'); }
  },
};
function ganarPescado8(S) {
  S.ver = 0; S.msg = null; PESCADO8.globo = null; S.fx = 0; S.fy = -1; if (S.y < PESCADO8.y + 16) S.y = PESCADO8.y + 16; SFX.victoria(); S.brillitos(160, PESCADO8.y - 18); PESCADO8.est = 'hablar';
  correr(finalCap8);
}
function* finalCap8() {   // la charla en el trono; sigue en la playa (finalPlaya8)
  yield D('cata', 'riendo', '¡Un, dos, tres, toqué a Esquirla!');
  yield D('esquirla', 'enojado', '¡AY! ¿Quién me tocó? ¡Nadie llegó nunca tan cerquita!');
  if (F('fin8')) { yield D('esquirla', 'contento', '¡Cata! ¡Me ganaste otra vez! Mañana jugamos de nuevo.'); setF('sala8', 'jardin'); setF('ck8', 0); SCENES.sigilo8.playa(200); yield ESPERA(1); return; }
  yield D('cata', 'contento', 'Perdón por el susto, Reina Esquirla. Soy Cata, y no soy pirata. No vine a robar nada.');
  yield D('cata', 'contento', 'Vine a pedirte prestado el fragmento de la brújula.');
  yield D('cata', 'triste', 'El Capitán Tormenta tiene a mi papá en su barco volador. Y la brújula es lo único que me lleva hasta él.');
  yield D('esquirla', 'contento', '¿A tu papá? Ay, Cata... Yo cerré todo porque tenía miedo. Y me quedé jugando sola.');
  yield D('esquirla', 'contento', 'Podías llevarte el fragmento sin decir nada, y viniste a pedir permiso. ¡Eso no lo hace una pirata!');
  yield D('esquirla', 'contento', '¡Soldaditos! ¡Abran el palacio! ¡Se terminó el silencio!');
  setF('salio8'); SCENES.sigilo8.playa(120); yield ESPERA(1);
}

// ================= 6) EL BARCO Y LA PLAYA =================
ESC.kcubierta = {
  fondo: 'cubierta', piso: 170, inicio: 60, musica: 'historieta',
  actores: () => [{ id: 'nico', x: 150, dir: -1 }, { id: 'caro', x: 180, dir: -1 }, { id: 'chip', x: 215, dir: -1 }, { id: 'mia', x: 248, dir: -1 }, { id: 'iony', x: 272, dir: -1 }, { id: 'coco', x: 87, y: 23, capa: 1 }],
  entrar: function* () {
    if (F('intro8')) { yield IR('kplaya', 132); return; }
    yield ESPERA(0.5);
    yield D('caro', 'contento', '¡Isla a la vista! Los siete fragmentos apuntan a la Isla de Cristal.');
    yield D('cata', 'riendo', '¡Ahí vive Prisma, la zorrita! Y la Reina Esquirla, que es medio gruñona.');
    yield D('mia', 'contento', 'Miren: el cielo es violeta hasta de día. Es por la luz de los cristales.');
    yield D('nico', 'contento', 'Qué raro... No se oye nada. Ni un pajarito.');
    yield D('cata', 'contento', 'Bajemos despacito. ¡Cada fragmento nos acerca a Papá!');
    setF('intro8');
    yield CARTEL('El Estrella del Mar llega a la Isla de Cristal...', 2.8);
    yield IR('kplaya', 132);
  },
};
const TRIPU8 = [['nico', 24], ['caro', 46], ['chip', 70], ['mia', 94], ['iony', 114]];
ESC.kplaya = {
  get fondo() { return F('salio8') || F('fin8') ? 'k_playa_abierta' : 'k_playa'; }, piso: 166, inicio: 60, xmin: 12, xmax: 308, musica: () => F('fin8') ? 'cristal' : 'sigilo8',
  actores: () => {
    if (F('salio8') && !F('fin8')) return TRIPU8.map(([id, x]) => ({ id, x, dir: 1 })).concat([{ id: 'coco', x: 60, y: 44, dir: 1 }, { id: 'esquirla', x: 196, dir: -1 }, { id: 'prisma', x: 232, dir: -1, anim: 'feliz' }]);
    if (F('fin8')) return [{ id: 'esquirla', x: 226, dir: -1 }, { id: 'prisma', x: 184, dir: 1, anim: 'feliz' }];
    if (F('ninja8')) return [{ id: 'prisma', x: 200, dir: -1 }];
    return TRIPU8.map(([id, x]) => ({ id, x: x - 12, dir: 1 })).concat([{ id: 'coco', x: 60, y: 44, dir: 1 }]);
  },
  dibujarFondo() {   // después del final, el palacio brilla (una lucecita sobre la fachada por cada gemita encontrada)
    if (!F('salio8')) return;
    for (let i = 0; i < nGemas8(); i++) { if ((i + Math.floor(T * 2)) % 4 === 0) continue; const x = 212 + (i * 37) % 92, y = 58 + (i * 53) % 56; if (x > 236 && x < 286 && y > 48) continue; ctx.fillStyle = ['#fff6c0', '#ffb8dc', '#c8f4ff'][i % 3]; ctx.fillRect(x, y, 2, 2); }
  },
  entrar: function* () {
    if (F('salio8') && !F('fin8')) { yield* finalPlaya8(); return; }
    if (F('ninja8')) return;
    yield ESPERA(0.4); cata.x = 132;
    yield D('cata', 'sorprendido', '¡El palacio está cerrado! ¡HOLAAA! ¿Hay alguien?');
    for (let i = 0; i < 3; i++) { tone(660 - i * 60, now(), 0.2, 'sine', 0.08 - i * 0.02); yield ESPERA(0.3); }
    yield D('prisma', 'triste', '¡Shhh! ¡Bajito, bajito!');
    ACT.prisma = mkAct({ id: 'prisma', x: 206, dir: -1 }); yield CAMINA('prisma', 172, 60);
    yield D('cata', 'riendo', '¡Prisma! ¿Por qué hablamos bajito?');
    yield D('prisma', 'triste', 'Esquirla está muy asustada. Dicen que vienen piratas a robar el fragmento de la brújula.');
    yield D('esquirla', 'enojado', '(desde adentro) ¡SILENCIO! ¡Que nadie se mueva ni haga ruido!');
    yield D('prisma', 'triste', '¿Ves? Cerró el palacio y puso soldaditos de cristal por todos lados.');
    yield D('cata', 'contento', 'Yo no vengo a robar. Vengo a pedirle prestado el fragmento, para rescatar a Papá.');
    yield D('chip', 'contento', '¡Vamos todos! ¡Yo golpeo la puerta bien fuerte!');
    yield D('prisma', 'contento', '¡No! Entre muchos hacen ruido. Y si los descubre, Esquirla cierra el palacio para siempre. Es trabajo para UNA sola.');
    yield D('prisma', 'contento', 'Cata, tenés que transformarte en una verdadera ninja, especialista en no ser vista.');
    ganarAcc('ninja'); fxBrillitos(cata.x, piso() - 14); yield PREMIO('ninja', true);
    yield D('cata', 'riendo', '¡Una ninja con pañuelo rojo! ¡Soy una sombra!');
    yield D('caro', 'contento', '¿Vas a ir sola, Cata?');
    yield D('cata', 'contento', 'Ustedes vuelvan al barco. Si no vuelvo antes de que caiga la noche, busquen ayuda.');
    yield D('nico', 'triste', '¡Suerte, ninja! Te guardo la merienda.');
    setF('ninja8');
    for (const [id] of TRIPU8) if (ACT[id]) { ACT[id].dir = -1; } if (ACT.coco) ACT.coco.dir = -1;
    yield { t: 0, update(dt) { this.t += dt; for (const id of TRIPU8.map(q => q[0]).concat('coco')) if (ACT[id]) { ACT[id].anim = id === 'coco' ? 'q' : 'c'; ACT[id].x -= 80 * dt; } return this.t > 1.8; } };
    for (const id of TRIPU8.map(q => q[0]).concat('coco')) delete ACT[id];
    yield D('prisma', 'contento', 'Hay una entrada secreta por el jardín, al lado del portón. ¡Avisame cuando estés lista!');
  },
  cosas: [
    { id: 'prisma', act: 'prisma', n: 'Prisma', y: 132, si: () => F('ninja8'), a: function* () {
        if (F('fin8')) { yield D('prisma', 'riendo', nGemas8() >= TOTAL_GEMAS8 ? '¡Encontraste todas las gemitas! El palacio brilla como nunca.' : `Esquirla y yo jugamos todos los días. ¡Y encontraste ${nGemas8()} de ${TOTAL_GEMAS8} gemitas!`); return; }
        yield* entrarPalacio8();
      } },
    { id: 'esquirla', act: 'esquirla', n: 'Esquirla', y: 124, si: () => F('fin8'), a: function* () { yield D('esquirla', 'contento', 'Ahora el palacio está abierto. ¡Y se puede cantar fuerte! Ojalá encuentres pronto a tu papá.'); } },
    { id: 'porton', n: 'Entrada del jardín', x: 260, y: 100, si: () => F('ninja8'), a: function* () { yield* entrarPalacio8(); } },
    { id: 'bote', n: 'Barco', x: 22, y: 140, si: () => F('ninja8'), a: function* () { yield IR('kcamarote', 92); } },
  ],
};
function* entrarPalacio8() {
  if (F('fin8')) {
    yield D('prisma', 'riendo', '¿Otra vez a ser ninja? ¿Qué sala querés jugar?');
    const r = yield ELIGE(ORDEN8.map(k => SALAS8[k].n).concat('Ahora no')); if (r >= ORDEN8.length) return;
    E.f.sala8 = ORDEN8[r]; E.f.ck8 = 0; E.f.esp8 = null;
  } else {
    yield D('prisma', 'contento', F('sala8') && F('sala8') !== 'jardin' ? '¿Seguimos donde quedaste, ninja?' : '¿Lista, ninja? Sin que te vean y sin hacer ruido.');
    const r = yield ELIGE(['¡Lista!', 'Todavía no']); if (r !== 0) return;
  }
  SFX.ok(); go('sigilo8'); yield ESPERA(1);
}
// Mientras está adentro del palacio la partida queda en esta escena: al continuar, vuelve derecho a su sala.
ESC.kpalacio = { fondo: '', piso: 160, sinFila: true, dibujarFrente() { ctx.fillStyle = '#120c2a'; ctx.fillRect(0, 0, W, H); }, entrar: function* () { go('sigilo8'); yield ESPERA(1); } };
function fxBarcoNegro8() {   // el barco volador de velas negras cruza el cielo
  efecto({ dur: 6, draw() {
    const x = Math.round(-50 + this.t * 68), y = Math.round(34 + Math.sin(this.t * 2) * 3); ctx.fillStyle = '#160e2c';
    ctx.beginPath(); ctx.moveTo(x - 24, y + 14); ctx.lineTo(x + 28, y + 14); ctx.lineTo(x + 18, y + 25); ctx.lineTo(x - 17, y + 25); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 10, y - 14, 2, 28); ctx.fillRect(x + 9, y - 18, 2, 32); ctx.beginPath(); ctx.moveTo(x - 22, y + 9); ctx.quadraticCurveTo(x - 8, y, x - 9, y - 12); ctx.lineTo(x - 4, y + 9); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 1, y + 9); ctx.quadraticCurveTo(x + 14, y - 2, x + 10, y - 16); ctx.lineTo(x + 23, y + 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe680'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 12 + i * 8, y + 17, 2, 2);
    ctx.fillStyle = 'rgba(200,190,240,0.5)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - 24 + i * 12, y + 28 + (i % 2) * 2, 7, 0, 7); ctx.fill(); }
  } });
}
function* finalPlaya8() {
  yield ESPERA(0.5); playSong('cristal');
  yield D('nico', 'riendo', '¡Cata! ¡Volviste antes de que caiga la noche!');
  yield D('esquirla', 'contento', 'Tu amiga es la mejor ninja que vi en mi vida. Bueno... ¡casi no la vi!');
  yield D('esquirla', 'contento', 'Tomá, Cata. No te lo presto: te lo regalo. Para que encuentres a tu papá.');
  sacar('brujula7'); dar('brujula8'); yield PREMIO('brujula8');
  yield D('cata', 'riendo', '¡El octavo fragmento! ¡Gracias, Esquirla!');
  yield D('esquirla', 'enojado', 'Pero tengan cuidado. Los piratas existen de verdad.');
  fxBarcoNegro8(); [NOTE('A2'), NOTE('E3'), NOTE('A#2')].forEach((f, i) => tone(f, now() + i * 0.7, 0.9, 'triangle', 0.12));
  yield ESPERA(2.2);
  yield D('esquirla', 'enojado', 'Yo misma vi pasar un barco volador, con velas negras, escondido entre las nubes. ¡Miren! ¡Ahí va otra vez!');
  yield D('caro', 'contento', '¡Es el barco del Capitán Tormenta! ¡Ahí está tu papá, Cata!');
  yield D('cata', 'enojado', '¡Aguantá, Papá! ¡Faltan dos fragmentos y vamos a buscarte!');
  yield D('esquirla', 'contento', 'Y cuando vuelvan, los espero para jugar. Un, dos, tres, pescado entre muchos es mucho más divertido.');
  if (nGemas8() >= TOTAL_GEMAS8) { yield D('prisma', 'riendo', '¡Y Cata juntó TODAS las gemitas! ¡Miren cómo brilla el palacio!'); fxCorazones(true); SFX.victoria(); yield ESPERA(1.5); }
  else yield D('prisma', 'riendo', !nGemas8() ? 'En el palacio quedaron gemitas escondidas. ¡Volvé cuando quieras a buscarlas!' : `¡Encontraste ${nGemas8()} de ${TOTAL_GEMAS8} gemitas! Volvé cuando quieras a buscar más.`);
  E.f.sala8 = 'jardin'; E.f.ck8 = 0; E.f.esp8 = null; setF('fin8');
  yield CARTEL('Fin del Capítulo 8', 3);
  yield CARTEL(`Ropa encontrada: ${E.acc.length} de ${TOTAL_ROPA}. ¡Probátela en el espejo del barco!`, 4);
  E.esc = 'kcamarote'; E.x = 150; guardarAv();
  go('avMapa'); yield ESPERA(1);
}
ESC.kcamarote = {
  fondo: 'camarote', piso: 168, inicio: 92, xmin: 8, xmax: 312, adentro: true, musica: 'historieta',
  cosas: [
    { id: 'escalera', n: 'Escalera', x: 86, y: 108, a: function* () { yield IR('kplaya', 40); } },
    { id: 'baul', n: 'Baúl', x: 158, y: 134, a: ['Ropa, ropa y más ropa. ¿Entraré acá adentro como en un jarrón?'] },
    { id: 'espejo', n: 'Espejo', x: 302, y: 110, a: function* () { yield D('cata', 'riendo', '¡A ver qué me pongo hoy!'); go('vestidor'); yield ESPERA(1); } },
  ],
};
// ---------- Pistas de Coco, melodías y libreta ----------
const CAP8_PISTA = () => {
  if (F('fin8') || !F('ninja8')) return null;
  return { k: 'palacio8', esc: 'kplaya', p: ['¡Cra! Hablá con Prisma para entrar al palacio.', '¡Cra! Adentro, apretá Y y Prisma te da una pista. ¡Y si te ven, no pasa nada!'] };
};
const CAP8_TOCAR = () => E.esc === 'kplaya' && !F('fin8') ? (function* () { yield D('prisma', 'triste', '¡Shhh! ¡Guardá la caracola! Esquirla no quiere ni un ruidito.'); })() : null;
const CAP8_LIBRETA = () => {
  const i = F('salio8') ? ORDEN8.length : Math.max(0, ORDEN8.indexOf(F('sala8') || 'jardin'));
  return [[F('ninja8'), 'Averiguar por qué está cerrado el palacio'],
    F('ninja8') ? [i >= 1, 'Cruzar el jardín sin que te vean'] : null,
    i >= 1 ? [i >= 5, `Cruzar las salas del palacio (${Math.min(4, i - 1)}/4)`] : null,
    i >= 5 ? [F('salio8'), 'Tocarle el hombro a Esquirla'] : null,
    F('ninja8') ? [nGemas8() >= TOTAL_GEMAS8, `Gemitas (${nGemas8()}/${TOTAL_GEMAS8})`] : null];
};
CAPS[8] = { PISTA: CAP8_PISTA, TOCAR: CAP8_TOCAR, LIBRETA: CAP8_LIBRETA, LUGARES: [], MAPA: 'c5_mapa', TOTAL: 21,
  TRIPU_NO: id => id === 'coco' || F('fin8') ? null : 'Tienen que esperar en el barco. ¡Es trabajo para una sola ninja!', LLAMAR: {} };
