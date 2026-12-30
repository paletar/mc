'use strict';
// ================= CAPÍTULO 4: LA ISLA DE LOS DINOSAURIOS =================
// Un temblor desarmó al Gran Abuelo (el esqueleto que cuida la isla) y desparramó sus 10 huesos.
// Cata los junta (melodías, la tripulación o pensando), los arma en la losa del claro y los dibujos
// grabados forman el mapa al nido donde Roco escondió el huevo del hermanito de Tilo.
Object.assign(NOMBRES, { tilo: 'Tilo', roco: 'Roco', sabio: 'Tricerátops Sabio', gloton: 'Dinosaurio glotón', pajaro: 'Pajarito' });
Object.assign(VOZ, { tilo: 1150, roco: 140, sabio: 260, gloton: 180, pajaro: 1700 });
Object.assign(NOMBRE_ESC, { dplaya: 'Playa', dclaro: 'Claro', dpradera: 'Pradera', dbosque: 'Bosque', dselva: 'Selva', dlago: 'Lago',
  dacantilado: 'Acantilado', dcueva: 'Cuevas', dhelada: 'Cueva helada', deco: 'Cueva del eco', dvolcan: 'Volcán', dcamarote: 'Barco' });
const HUESOS = {
  craneo: { n: 'Cráneo' }, costillas: { n: 'Costillas' }, pata_del: { n: 'Pata de adelante' }, pata_del2: { n: 'Pata de adelante grande' },
  pata_tras: { n: 'Pata de atrás' }, pata_tras2: { n: 'Pata de atrás grande' }, cola1: { n: 'Punta de la cola' }, cola2: { n: 'Pedazo de cola' },
  cuello: { n: 'Cuello' }, cadera: { n: 'Cadera' },
};
ICON_IDX.push('h_craneo', 'h_costillas', 'h_pata_del', 'h_pata_del2', 'h_pata_tras', 'h_pata_tras2', 'h_cola1', 'h_cola2', 'h_cuello', 'h_cadera', 'huevo', 'copia');
const HS = () => E.f.huesos || (E.f.huesos = []);
const tieneH = k => HS().includes(k);
const nh = () => HS().length;
for (const k in HUESOS) ITEMS['h_' + k] = { n: HUESOS[k].n, d: 'Un hueso del Gran Abuelo.' };
Object.assign(ITEMS, {
  brujula4:   { n: 'Cuatro fragmentos de brújula', d: 'Ya tengo cuatro. Faltan seis.', icono: ['brujula'] },
  mapa4:      { n: 'Mapa de la Isla de los Dinosaurios', d: 'Caro lo dibujó. Sirve para viajar rápido.', icono: ['mapa'], ver: () => { abrirMapa(); return null; } },
  huesos:     { get n() { return `Huesos del Gran Abuelo (${nh()}/10)`; }, d: 'Se arman en la losa de piedra del claro.', icono: ['h_craneo'],
                ver: () => decir(`Tengo ${nh()} de 10 huesos: ${HS().map(k => HUESOS[k].n.toLowerCase()).join(', ')}.`) },
  dibujoSelva:{ n: 'Dibujo de la selva', d: 'El camino que dibujó Caro desde arriba de un árbol.', icono: ['libreta'], ver: () => (function* () { yield DIBUJO_SELVA(); })() },
  copia:      { n: 'Copia de los dibujos', d: 'Los dibujos de la cueva que copió Caro.', icono: ['copia'], ver: () => (function* () { yield PINTURAS(); })() },
  mapaNido:   { n: 'Mapa del nido', d: 'El mapa que formaron los huesos del Gran Abuelo.', icono: ['mapa'], ver: () => (function* () { yield MAPA_NIDO(); })() },
  huevo:      { n: 'Huevo de dinosaurio', d: 'Está tibiecito. Adentro está el hermanito de Tilo.' },
});
Object.assign(ACCS, { estrellas: { n: 'Aritos de estrellita' }, sombrero: { n: 'Sombrero de exploradora' } });
MELODIAS.cuna = { n: 'Canción de cuna', s: ['b', 'd', 'b'] };
SPR.tilo = { img: 'c4_tilo', fw: 27, fh: 26, q: [0], c: [0, 1], miedo: [2, 0], salta: [3, 0], vel: 6 };
SPR.roco = { img: 'c4_roco', fw: 62, fh: 46, q: [1], ruge: [0, 1], duerme: [2], c: [1, 0], izq: true, vel: 4 };
SPR.sabio = { img: 'c4_sabio_gloton', fw: 42, fh: 40, q: [0], feliz: [1, 0], izq: true, vel: 2 };
SPR.gloton = { img: 'c4_sabio_gloton', fw: 42, fh: 40, q: [2], feliz: [3], izq: true };
const SEQ_PIEDRAS = [1, 0, 2];   // el camino seguro del mapa: triangular, redonda, cuadrada
const FORMAS = ['Piedra redonda', 'Piedra triangular', 'Piedra cuadrada'];

function* ganarHueso(k) {
  if (tieneH(k)) return;
  HS().push(k); dar('huesos'); guardarAv();
  yield PREMIO('h_' + k);
  const n = nh();
  if (n < 10) yield D('cata', 'riendo', `¡Ya tengo ${n} de 10 huesos!`);
  else yield D('cata', 'riendo', '¡Los 10 huesos! ¡A la losa del claro, a armar al Gran Abuelo!');
}
function dibujarImg(n, x, y, flip) {   // imagen centrada abajo en (x, y)
  const im = IMG['c4_' + n]; if (!im) return;
  const X = Math.round(x - im.width / 2), Y = Math.round(y - im.height);
  if (!flip) { ctx.drawImage(im, X, Y); return; }
  ctx.save(); ctx.translate(X + im.width, Y); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0); ctx.restore();
}
function dibujarHuesoSuelto(k, x, y) {   // un hueso tirado en el piso, con brillito
  dibujarImg('h_' + k, x, y);
}

// ---------- PRÓLOGO EN EL BARCO ----------
ESC.dcubierta = {
  fondo: 'cubierta', piso: 170, inicio: 60, musica: 'historieta',
  actores: () => [{ id: 'nico', x: 150, dir: -1 }, { id: 'caro', x: 180, dir: -1 }, { id: 'chip', x: 215, dir: -1 },
                  { id: 'mia', x: 248, dir: -1 }, { id: 'iony', x: 272, dir: -1 }, { id: 'coco', x: 87, y: 23, capa: 1 }],
  entrar: function* () {
    if (F('intro4')) { yield IR('dplaya', 40); return; }
    yield ESPERA(0.5);
    yield D('caro', 'contento', '¡Miren! Los tres fragmentos de la brújula apuntan a una isla nueva. Tiene un volcán.');
    yield D('mia', 'riendo', '¡Es la Isla de los Dinosaurios! Dicen que ahí viven dinosaurios de verdad... ¡y que son buenitos!');
    yield D('chip', 'sorprendido', '¿Dinosaurios? Yo no tengo miedo. Bueno... un poquito.');
    yield D('nico', 'riendo', '¿Qué comerán los dinosaurios? ¿Les gustarán mis bifes a la parrilla?');
    yield D('iony', 'contento', 'Yo traje mis herramientas. Con ramas y lianas armo lo que haga falta.');
    dar('mapa4'); yield PREMIO('mapa4');
    setF('intro4');
    yield CARTEL('El Estrella del Mar llega a la Isla de los Dinosaurios...', 2.8);
    yield VIDEO('llegada_dinos');
    yield IR('dplaya', 40);
  },
};

// ---------- LA PLAYA: llegada y Tilo ----------
ESC.dplaya = {
  fondo: 'd_playa', piso: 166, inicio: 40, xmin: 24, musica: 'dinos',
  salidas: { der: { a: 'dclaro', x: 16 } },
  actores: () => F('tiloAmigo') ? [] : [{ id: 'tilo', x: 262, dir: -1, anim: 'miedo' }],
  entrar: function* () {
    if (F('playa4')) return;
    setF('playa4'); yield ESPERA(0.4);
    yield D('cata', 'sorprendido', '¡Cómo tembló todo! ¿Vieron ese esqueleto gigante? ¡Se desarmó en mil pedazos!');
    yield D('cata', 'contento', 'Uy... algo tiembla detrás de los helechos.');
  },
  cosas: [
    { id: 'tilo', act: 'tilo', n: 'Dinosaurito', y: 128, si: () => !F('tiloAmigo'), a: function* () { yield* conocerTilo(); } },
    { id: 'huellas', n: 'Huellas gigantes', x: 168, y: 140, a: ['¡Huellas de tres dedos! Son más grandes que yo.', 'Si el dueño de estas huellas es grande... ¡mejor ni pensarlo!'] },
    { id: 'bote', n: 'Bote', x: 36, y: 140, a: function* () { yield IR('dcamarote', 92); } },
  ],
};
function* conocerTilo() {
  const t = ACT.tilo; if (t) t.anim = 'q';
  yield D('tilo', 'contento', '¿Vos... no sos un dinosaurio malo? ¡Uf! Hola, yo soy Tilo.');
  yield D('tilo', 'contento', 'Ese esqueleto era el Gran Abuelo. Cuida la isla desde siempre. ¡El temblor lo desarmó y sus huesos volaron por todos lados!');
  yield D('tilo', 'contento', 'Y hay algo peor: en el lío, Roco, el dinosaurio grandote, se llevó el huevo de mi hermanito y lo escondió en un nido secreto.');
  yield D('cata', 'sorprendido', '¿Y dónde está ese nido?');
  yield D('tilo', 'contento', 'Nadie sabe. Pero dicen que los huesos del Gran Abuelo tienen dibujitos grabados... ¡y que juntos forman un mapa!');
  yield D('cata', 'riendo', '¡Entonces juntamos los huesos, armamos al Gran Abuelo y encontramos el nido! ¿Cuántos son?');
  yield D('tilo', 'contento', 'Diez. Se arma en la losa de piedra del claro, acá al lado. ¡Te espero ahí!');
  setF('tiloAmigo');
  if (ACT.tilo) yield CAMINA('tilo', 340, 90);
  delete ACT.tilo;
  yield D('narrador', '', 'Juntá los 10 huesos del Gran Abuelo. La tripulación te puede ayudar: llamalos desde la mochila (B).');
}

// ---------- CAMAROTE (vestidor) ----------
ESC.dcamarote = {
  fondo: 'camarote', piso: 168, inicio: 92, xmin: 8, xmax: 312, adentro: true, musica: 'historieta',
  cosas: [
    { id: 'escalera', n: 'Escalera', x: 86, y: 108, a: function* () { yield IR('dplaya', 40); } },
    { id: 'baul', n: 'Baúl', x: 158, y: 134, a: ['Ropa, ropa y más ropa. ¿Habrá algo para exploradoras?'] },
    { id: 'espejo', n: 'Espejo', x: 302, y: 110, a: function* () { yield D('cata', 'riendo', '¡A ver qué me pongo hoy!'); go('vestidor'); yield ESPERA(1); } },
  ],
};

// ---------- EL CLARO: la losa del Gran Abuelo ----------
ESC.dclaro = {
  fondo: 'd_claro', piso: 166, inicio: 20, musica: 'dinos',
  salidas: { izq: { a: 'dplaya', x: 300, dir: -1 }, der: { a: 'dpradera', x: 16 } },
  actores: () => F('tiloAmigo') && !F('tiloVolcan') ? [{ id: 'tilo', x: 236, dir: -1 }] : [],
  entrar: function* () {
    if (F('armadoRecien')) { setF('armadoRecien', false); yield* despuesDeArmar(); return; }
    if (F('claro4') || !F('tiloAmigo')) return;
    setF('claro4'); yield ESPERA(0.3);
    yield D('tilo', 'contento', '¡Esta es la losa del Gran Abuelo! Cuando tengas los diez huesos, los armamos acá.');
  },
  dibujarFondo() { if (F('armado')) dibujarEsqueletoChico(163, 126); },
  cosas: [
    { id: 'losa', n: 'Losa de piedra', x: 163, y: 112, a: function* () {
        if (F('armado')) { yield D('cata', 'riendo', '¡El Gran Abuelo, armadito y entero!'); yield MAPA_NIDO(); return; }
        if (nh() < 10) { yield D('cata', 'contento', nh() ? `Acá se arma el Gran Abuelo. Tengo ${nh()} de 10 huesos.` : 'Acá se arma el Gran Abuelo. Pero todavía no tengo ningún hueso.'); return; }
        yield D('cata', 'riendo', '¡Tengo los diez! A ver dónde va cada uno...');
        go('esqueleto'); yield ESPERA(1);
      } },
    { id: 'tilo', act: 'tilo', n: 'Tilo', y: 124, si: () => !!ACT.tilo, a: function* () {
        if (F('armado')) { yield D('tilo', 'contento', '¡El nido está arriba del volcán! El camino sale de la pradera.'); return; }
        const falta = Object.keys(HUESOS).filter(k => !tieneH(k));
        const dicho = { craneo: 'Las cuevas del bosque son oscurísimas. ¡Yo ahí no entro sin luz!', costillas: 'Las gaviotas del acantilado ven todo desde arriba.',
          pata_del: 'En la cueva helada hay un bloque de hielo rarísimo.', pata_tras: 'En el bosque de otoño hay montañas de hojas. ¿Qué habrá abajo?',
          cola1: 'En el bosque hay una roca enorme. ¡Nadie la puede mover!', cola2: 'En la cueva del eco hay una cornisa altísima.',
          cuello: 'El dinosaurio glotón de la pradera está mordiendo algo...', pata_del2: 'Los pajaritos del lago saben un montón de cosas.',
          pata_tras2: 'En la selva tupida me pierdo siempre. ¡Todos los caminos son iguales!', cadera: 'El Tricerátops Sabio de la pradera guarda algo.' };
        if (!falta.length) { yield D('tilo', 'contento', '¡Tenés los diez huesos! ¡Vamos a la losa, a armar al Gran Abuelo!'); return; }
        yield D('tilo', 'contento', `¡Ya tenés ${nh()} de 10! ` + dicho[falta[Math.floor(Math.random() * falta.length)]]);
      } },
  ],
};
function* despuesDeArmar() {
  yield ESPERA(0.3);
  yield D('tilo', 'contento', '¡El Gran Abuelo está entero otra vez! ¡Y escuchen... el volcán dejó de rugir!');
  yield D('cata', 'riendo', 'Y los dibujos de los huesos forman un mapa: el nido está arriba del volcán. ¡Y hay que pisar solo las piedras del dibujo!');
  yield D('tilo', 'contento', 'Sos una exploradora de verdad. Tomá: este sombrero lo dejó una expedición hace muuuchos años.');
  ganarAcc('sombrero'); yield PREMIO('sombrero', true);
  yield D('tilo', 'contento', '¡Vamos al volcán! El camino sale de la pradera. Te espero allá.');
  setF('tiloVolcan'); if (ACT.tilo) yield CAMINA('tilo', 340, 90); delete ACT.tilo;
}

// ---------- LA PRADERA: el glotón y el Tricerátops Sabio ----------
ESC.dpradera = {
  fondo: 'd_pradera', piso: 166, inicio: 20, musica: 'dinos',
  salidas: { izq: { a: 'dclaro', x: 300, dir: -1 }, der: { a: 'dbosque', x: 16 } },
  actores: () => [{ id: 'gloton', x: 92, dir: -1, anim: F('cuello') ? 'feliz' : 'q' }, { id: 'sabio', x: 262, dir: -1 }],
  entrar: function* () {
    if (F('sabioGano') && !tieneH('cadera')) {
      yield ESPERA(0.3);
      yield D('sabio', 'contento', '¡Bravo, pequeña! Resolviste mis tres desafíos. Sos muy pícara.');
      yield D('sabio', 'contento', 'Una promesa es una promesa: acá está la cadera del Gran Abuelo.');
      yield* ganarHueso('cadera'); return;
    }
    if (F('pradera4')) return;
    setF('pradera4'); yield ESPERA(0.3);
    yield D('cata', 'sorprendido', '¡Cuántos dinosaurios! Ese grandote está mordiendo un hueso como si fuera un caramelo...');
  },
  dibujarFondo() { if (F('bife')) dibujarImg('o_bife', 66, piso() - 1); },
  cosas: [
    { id: 'gloton', act: 'gloton', n: 'Dinosaurio glotón', y: 118, a: function* () {
        if (F('cuello')) { yield D('gloton', '', '¡Ñam, ñam! ¡El bife más rico de la isla!'); return; }
        yield D('gloton', '', '¡Ñam, ñam, ñam! (muerde un hueso largo)');
        yield D('cata', 'sorprendido', '¡Ese es un hueso del Gran Abuelo! ¿Me lo das?');
        yield D('gloton', '', '¡Grrr! ¡Es mío! Es lo único rico que encontré para morder. Ñam.');
        yield D('cata', 'contento', 'No lo quiere soltar. Si tuviera algo más rico para comer...');
      } },
    { id: 'sabio', act: 'sabio', n: 'Tricerátops Sabio', y: 118, a: function* () { yield* hablarSabio(); } },
    { id: 'volcan', n: 'Camino al volcán', x: 168, y: 86, si: () => F('armado'), a: function* () { yield IR('dvolcan', 24); } },
  ],
};
function* hablarSabio() {
  if (tieneH('cadera')) { yield D('sabio', 'contento', '¡Me encantó jugar con vos! Vení cuando quieras.'); return; }
  if (!F('sabio1')) {
    setF('sabio1');
    yield D('sabio', 'contento', 'Hola, pequeña exploradora. Yo soy el Tricerátops Sabio. Guardo la cadera del Gran Abuelo.');
    yield D('sabio', 'contento', 'Te la doy si resolvés mis tres desafíos de huesitos: cuentas que están mal, y moviendo UN solo huesito quedan bien.');
  } else yield D('sabio', 'contento', `¿Volviste por mis desafíos? Vas ${E.f.huesitos || 0} de 3.`);
  yield D('sabio', 'contento', '¿Te animás?');
  const r = yield ELIGE(['¡Sí, me animo!', 'Ahora no']);
  if (r === 0) { go('huesitos'); yield ESPERA(1); }
  else yield D('sabio', 'contento', 'Acá te espero. Los tricerátops tenemos mucha paciencia.');
}
function* cocinarBife() {
  yield LLAMA('nico');
  yield D('nico', 'riendo', '¿Un dinosaurio con hambre? ¡Le preparo mi especialidad: un bife jugoso a la parrilla!');
  for (let i = 0; i < 3; i++) { noise(now(), 0.45, 0.05, 2500); yield ESPERA(0.45); }
  setF('bife');
  yield D('nico', 'contento', '¡Listo! Bien jugosito. Lo dejo acá...');
  yield D('gloton', '', '¡Snif, snif! ¿Qué es ese olorcito? ¡Mmmm!');
  if (ACT.gloton) { yield CAMINA('gloton', 74, 30); ACT.gloton.anim = 'feliz'; }
  setF('bife', false); setF('cuello'); SFX.bump();
  yield D('gloton', '', '¡Ñam! ¡Esto sí que es rico! Tomá, ese hueso duro te lo regalo.');
  yield* ganarHueso('cuello');
  yield D('nico', 'riendo', '¿Viste, Cata? Con un buen bife, cualquiera se pone contento.');
}

// ---------- EL BOSQUE DE OTOÑO: las hojas y la roca ----------
const ROCA_X0 = 262, ROCA_X1 = 292;
ESC.dbosque = {
  fondo: () => F('hojas') ? 'd_bosque_sinhojas' : 'd_bosque_hojas', piso: 166, inicio: 20, musica: 'dinos',
  salidas: { izq: { a: 'dpradera', x: 300, dir: -1 }, der: { a: 'dselva', x: 16 } },
  entrar: function* () {
    if (F('bosque4')) return;
    setF('bosque4'); yield ESPERA(0.3);
    yield D('cata', 'contento', '¡Un bosque de otoño! Hojas rojas, naranjas y amarillas por todos lados.');
  },
  update(dt) { if (this.hojasT > 0) this.hojasT -= dt; },
  dibujarFondo() {
    const rx = F('rocaMovida') ? ROCA_X1 : (E.f.rocaX || ROCA_X0);
    if (F('rocaMovida') && !tieneH('cola1')) dibujarHuesoSuelto('cola1', ROCA_X0, piso());
    if (F('hojas') && !tieneH('pata_tras')) dibujarHuesoSuelto('pata_tras', 199, piso());
    if (!F('rocaMovida')) { ctx.fillStyle = '#f4e6c4'; ctx.fillRect(ROCA_X0 - 27, piso() - 3, 6, 2); ctx.fillRect(ROCA_X0 - 29, piso() - 4, 3, 4); }
    dibujarRoca(rx, piso());
    if (this.hojasT > 0) dibujarHojasVolando(this.hojasT);
  },
  cosas: [
    { id: 'hojas1', n: 'Montaña de hojas', x: 120, y: 124, si: () => !F('hojas'), a: ['Una montaña de hojas secas. Saco una y se caen diez. ¡Son un montón!', 'Crunch, crunch. Hojas y más hojas.'] },
    { id: 'hojas2', n: 'Montaña de hojas', x: 199, y: 124, si: () => !F('hojas'), a: function* () {
        yield D('cata', 'sorprendido', 'Abajo de las hojas hay algo duro... ¡pero son demasiadas para sacarlas con las manos!');
      } },
    { id: 'pata', n: 'Hueso', x: 199, y: 140, si: () => F('hojas') && !tieneH('pata_tras'), a: function* () { yield* ganarHueso('pata_tras'); } },
    { id: 'roca', n: 'Roca enorme', get x() { return F('rocaMovida') ? ROCA_X1 : ROCA_X0; }, y: 124, a: function* () {
        if (F('rocaMovida')) { yield D('cata', 'contento', 'La roca que empujó Mr. Chip. ¡Qué fuerza!'); return; }
        yield D('cata', 'sorprendido', 'Una roca enorme... y abajo asoma algo blanco. ¡Un hueso!');
        yield D('cata', 'contento', 'Empujo con todas mis fuerzas... ¡nnngh! No se mueve ni un poquito.');
      } },
    { id: 'cola', n: 'Hueso', x: ROCA_X0 - 8, y: 140, si: () => F('rocaMovida') && !tieneH('cola1'), a: function* () { yield* ganarHueso('cola1'); } },
    { id: 'cuevas', n: 'Camino a las cuevas', x: 160, y: 104, a: function* () { yield IR('dcueva', 24); } },
  ],
};
function dibujarRoca(x, y) {   // roca grande y redondeada, dibujada a mano
  x = Math.round(x);
  ctx.fillStyle = 'rgba(40,30,20,0.25)'; ctx.beginPath(); ctx.ellipse(x, y, 26, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#5e5a55'; ctx.beginPath(); ctx.ellipse(x, y - 17, 25, 19, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a756e'; ctx.beginPath(); ctx.ellipse(x - 3, y - 20, 21, 15, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#948e85'; ctx.beginPath(); ctx.ellipse(x - 9, y - 27, 9, 5, -0.3, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a463f'; ctx.fillRect(x + 4, y - 14, 9, 1); ctx.fillRect(x - 12, y - 9, 6, 1); ctx.fillRect(x + 12, y - 22, 1, 5);
  ctx.fillStyle = '#6a8a3a'; ctx.fillRect(x - 18, y - 5, 7, 2); ctx.fillRect(x + 14, y - 4, 5, 2);
}
function dibujarHojasVolando(t) {
  const cols = ['#d8542a', '#f0a030', '#e8c840', '#b83a20'];
  for (let i = 0; i < 46; i++) {
    const k = 2.2 - t, x = (i * 37 + k * (140 + (i % 7) * 30)) % 340 - 10, y = 150 - k * (40 + (i % 5) * 18) + Math.sin(k * 6 + i) * 8;
    ctx.fillStyle = cols[i % 4]; ctx.fillRect(Math.round(x), Math.round(y), 3, 2);
  }
}
function* soplarHojas() {
  ESC.dbosque.hojasT = 2.2;
  for (let i = 0; i < 4; i++) { noise(now() + i * 0.25, 0.5, 0.06, 600); }
  yield ESPERA(1.2);
  setF('hojas');
  yield ESPERA(1);
  yield D('cata', 'riendo', '¡Ffffuuu! ¡El viento se llevó todas las hojas!');
  yield D('cata', 'sorprendido', '¡Y donde estaba la montaña grande hay un hueso!');
}
function* empujarRoca() {
  yield LLAMA('chip', -1);
  yield D('chip', 'riendo', '¿Una roca pesada? ¡Mi especialidad!');
  ACT.chip.x = ROCA_X0 - 38; ACT.chip.dir = 1;
  if (IMG.c3_chip_empuja) { ACT.chip.spr = 'chipEmpuja'; ACT.chip.anim = 'q'; }
  yield D('chip', 'enojado', '¡Uno... dos... y TRES! ¡Nnnnngh!');
  for (let i = 0; i <= 20; i++) { E.f.rocaX = ROCA_X0 + (ROCA_X1 - ROCA_X0) * i / 20; ACT.chip.x = E.f.rocaX - 38; if (i % 5 === 0) SFX.bump(); yield ESPERA(0.06); }
  setF('rocaMovida'); ACT.chip.spr = 'chip'; ACT.chip.anim = 'q';
  yield D('chip', 'riendo', '¡Listo! ¿Vieron estos músculos?');
  yield D('cata', 'riendo', '¡Abajo de la roca estaba el hueso!');
}

// ---------- LA SELVA TUPIDA: el dibujo de Caro ----------
const SENDEROS4 = [{ k: 'tronco', n: 'Sendero del tronco', x: 92 }, { k: 'lianas', n: 'Sendero de las lianas', x: 165 }, { k: 'helechos', n: 'Sendero de los helechos', x: 238 }];
ESC.dselva = {
  fondo: 'd_selva', piso: 166, inicio: 20, musica: 'selva',
  salidas: { izq: { a: 'dbosque', x: 300, dir: -1 }, der: { a: 'dlago', x: 16 } },
  entrar: function* () {
    if (F('selva4')) return;
    setF('selva4'); yield ESPERA(0.3);
    yield D('cata', 'sorprendido', '¡Qué selva tan tupida! Salen tres senderos... y parecen todos iguales.');
  },
  cosas: SENDEROS4.map(s => ({ id: 's_' + s.k, n: s.n, x: s.x, y: 116, si: () => !tieneH('pata_tras2'), a: function* () { yield* seguirSendero(s.k); } })),
};
function* seguirSendero(k) {
  const ok = k === 'lianas' && tiene('dibujoSelva');
  yield IR('dselva', cata.x, cata.dir);
  if (ok) {
    yield D('cata', 'riendo', '¡Siguiendo el dibujo de Caro llegué! Hay algo blanco entre las raíces...');
    yield* ganarHueso('pata_tras2'); return;
  }
  E.f.perdida = (E.f.perdida || 0) + 1; guardarAv();
  if (tiene('dibujoSelva')) yield D('cata', 'contento', '¡Uy! Di vueltas y vueltas y aparecí en el mismo lugar. Mejor miro el dibujo de Caro (en la mochila).');
  else yield D('cata', E.f.perdida > 1 ? 'triste' : 'sorprendido', E.f.perdida > 1 ? '¡Otra vez me perdí! Si alguien pudiera ver la selva desde arriba...' : 'Camino, camino... ¡y aparezco en el mismo lugar! Todos los caminos parecen iguales.');
}
function* dibujoCaro() {
  yield LLAMA('caro');
  if (tiene('dibujoSelva')) { yield D('caro', 'contento', 'Ya te lo dibujé, Cata: está en tu mochila.'); return; }
  yield D('caro', 'contento', '¿Te perdés? ¡Esperame que me subo a ese árbol y dibujo la selva desde arriba!');
  if (ACT.caro) ACT.caro.vis = false;
  for (let i = 0; i < 3; i++) { SFX.pisar(); yield ESPERA(0.4); }
  yield ESPERA(0.6); if (ACT.caro) ACT.caro.vis = true;
  yield D('caro', 'riendo', '¡Listo! Desde arriba se ve clarito. Mirá:');
  dar('dibujoSelva'); yield DIBUJO_SELVA();
  yield PREMIO('dibujoSelva');
}
function DIBUJO_SELVA() {   // la selva vista desde arriba: tres senderos, uno llega al hueso
  return { t: 0, init() { SFX.ok(); }, update(dt) { this.t += dt; return this.t > 0.6 && (inp.p.a || inp.p.b); },
    draw() {
      panel(50, 8, 220, 164, '#fff8e6', '#8a6a40');
      drawTextCenter('La selva desde arriba', 160, 13, '#28180f');
      ctx.fillStyle = '#cfe8c0'; ctx.fillRect(58, 26, 204, 126);
      for (let i = 0; i < 30; i++) { ctx.fillStyle = i % 2 ? '#7cb85c' : '#5a9a48'; ctx.beginPath(); ctx.arc(62 + (i * 47) % 196, 30 + (i * 29) % 118, 7, 0, 7); ctx.fill(); }
      const xs = [100, 160, 220], abajo = 148;
      ctx.setLineDash([3, 3]); ctx.lineWidth = 2;
      // los dos senderos que dan la vuelta
      [[0, '#8a6a40'], [2, '#8a6a40']].forEach(([i, c]) => {
        ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(xs[i], abajo); ctx.bezierCurveTo(xs[i] + (i ? 30 : -30), 90, xs[i] + (i ? -40 : 40), 50, xs[i], 70); ctx.bezierCurveTo(xs[i] - 10, 100, xs[i] + 10, 130, xs[i] + (i ? -6 : 6), abajo); ctx.stroke();
      });
      ctx.strokeStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(xs[1], abajo); ctx.bezierCurveTo(xs[1] - 20, 110, xs[1] + 30, 80, xs[1], 44); ctx.stroke();
      ctx.setLineDash([]); ctx.lineWidth = 1;
      // dibujitos al principio de cada sendero
      ctx.fillStyle = '#7a4a28'; ctx.fillRect(xs[0] - 10, abajo - 2, 20, 5); ctx.fillStyle = '#a06a40'; ctx.fillRect(xs[0] - 10, abajo - 2, 20, 2);   // tronco
      ctx.strokeStyle = '#3a7a2a'; for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.moveTo(xs[1] + j * 6, abajo - 12); ctx.quadraticCurveTo(xs[1] + j * 6 + 3, abajo - 6, xs[1] + j * 6, abajo); ctx.stroke(); }   // lianas
      ctx.fillStyle = '#2e8a3a'; for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.moveTo(xs[2] + j * 5, abajo + 2); ctx.lineTo(xs[2] + j * 5 - 4, abajo - 8); ctx.lineTo(xs[2] + j * 5 + 4, abajo - 8); ctx.fill(); }   // helechos
      // la X con el hueso
      drawText('X', xs[1] - 3, 36, '#c0392b', 2);
      if (IMG.c4_h_pata_tras2) ctx.drawImage(IMG.c4_h_pata_tras2, xs[1] + 10, 28, 12, 22);
      drawTextCenter('Tronco    Lianas   Helechos', 160, 156, '#28180f');
      if (Math.floor(this.t * 2) % 2) drawText('A', 256, 160, '#8a6a40');
    } };
}

// ---------- EL LAGO: las piedras tortuga y el pajarito ----------
const TORTUGAS = [{ x: 52, cosa: 'ojota' }, { x: 116, cosa: 'cangrejo' }, { x: 186, cosa: 'hueso' }, { x: 252, cosa: 'pina' }];
ESC.dlago = {
  fondo: 'd_lago', piso: 164, inicio: 20, musica: 'dinos',
  salidas: { izq: { a: 'dselva', x: 300, dir: -1 }, der: { a: 'dacantilado', x: 16 } },
  entrar: function* () {
    if (F('lago4')) return;
    setF('lago4'); yield ESPERA(0.3);
    yield D('cata', 'contento', '¡Un lago con cascada! Y cuántas piedras raras en la orilla.');
  },
  dibujarFondo() {
    const rev = E.f.tort || {};
    TORTUGAS.forEach((t, i) => {
      dibujarImg('o_tortuga' + (i + 1), t.x, piso() + 1, i % 2 === 1);
      if (rev[i] && t.cosa !== 'hueso') dibujarImg('o_' + t.cosa, t.x + 16, piso() + 1);
      if (rev[i] && t.cosa === 'hueso' && !tieneH('pata_del2')) dibujarHuesoSuelto('pata_del2', t.x + 16, piso() + 1);
    });
    const salto = F('pistaPajaro') && Math.floor(T * 2) % 4 === 0 ? 1 : 0;
    dibujarImg('o_pajaro', 296, 132 - salto);
  },
  cosas: [
    ...TORTUGAS.map((t, i) => ({ id: 't' + i, get n() { return F('pistaPajaro') ? 'Piedra tortuga' : 'Piedra'; }, x: t.x, y: 140, a: function* () { yield* revisarTortuga(i); } })),
    { id: 'pajaro', n: 'Pajarito', x: 296, y: 112, a: function* () {
        if (F('pistaPajaro')) { yield D('cata', 'riendo', 'El pajarito me guiñó un ojo. ¡Pío!'); return; }
        yield D('pajaro', '', '¡Pío, pío! ¡Piiío, pío, pío!');
        yield D('cata', 'contento', 'Me quiere decir algo... pero no le entiendo nada.');
      } },
  ],
};
function* revisarTortuga(i) {
  if (!F('pistaPajaro')) { yield D('cata', 'contento', ['Una piedra con forma rara. Parece un caparazón...', 'Una piedra. Fría y dura. Como todas las piedras.'][i % 2]); return; }
  if (!E.f.tort) E.f.tort = {};
  const t = TORTUGAS[i], ya = E.f.tort[i]; E.f.tort[i] = true; guardarAv();
  if (t.cosa === 'hueso') {
    if (tieneH('pata_del2')) { yield D('cata', 'riendo', 'Acá estaba el hueso. ¡El pajarito tenía razón!'); return; }
    yield D('cata', 'sorprendido', '¡Acá está! ¡Al lado de la piedra con forma de tortuga!');
    yield* ganarHueso('pata_del2'); return;
  }
  if (t.cosa === 'ojota') yield D('cata', 'contento', ya ? 'La ojota vieja sigue ahí.' : '¡Una ojota vieja! Alguien la perdió... no me sirve para nada.');
  if (t.cosa === 'cangrejo') { if (!ya) { tocarNota('c'); yield ESPERA(0.3); } yield D('cata', 'riendo', ya ? 'Shhh... el cangrejo sigue durmiendo.' : '¡Un cangrejo durmiendo la siesta! Zzz... Shhh, no lo despierto.'); }
  if (t.cosa === 'pina') yield D('cata', 'contento', ya ? 'Una piña. Sigue siendo una piña.' : 'Una piña. Ni hueso, ni nada.');
}
function* miaPajaro() {
  yield LLAMA('mia');
  if (F('pistaPajaro')) { yield D('mia', 'riendo', 'Dice que la piedra tortuga es la que tiene el hueso al lado. ¡Fijate en todas!'); return; }
  yield D('mia', 'riendo', '¡Un pajarito! A ver qué dice... ¡pío, pío!');
  yield D('pajaro', '', '¡Pío, piiío, pío pío!');
  yield D('mia', 'contento', 'Dice que vio un hueso enorme al lado de "la piedra con forma de tortuga".');
  yield D('mia', 'riendo', '¡Y que te regala esto! Unos aritos de estrellita que encontró. A los pájaros les encantan las cosas que brillan.');
  ganarAcc('estrellas'); yield PREMIO('estrellas', true);
  setF('pistaPajaro');
  yield D('cata', 'sorprendido', '¿La piedra con forma de tortuga? ¡Pero acá hay un montón de piedras así!');
}

// ---------- EL ACANTILADO: las gaviotas ----------
let subeHueso = 0;
ESC.dacantilado = {
  fondo: 'd_acantilado', piso: 166, inicio: 20, xmax: 184, musica: 'dinos',
  salidas: { izq: { a: 'dlago', x: 300, dir: -1 } },
  entrar: function* () {
    if (F('acantilado4')) return;
    setF('acantilado4'); yield ESPERA(0.3);
    yield D('cata', 'sorprendido', '¡Qué alto! Abajo está el mar... ¡y en la cornisa de la pared hay un hueso!');
  },
  dibujarFondo() {
    if (tieneH('costillas')) return;
    const x = 226 - subeHueso * 60, y = 112 - subeHueso * 10 + (subeHueso ? Math.sin(T * 12) : 0);
    dibujarImg('h_costillas', x, y);
  },
  cosas: [
    { id: 'cornisa', n: 'Hueso en la cornisa', x: 176, y: 118, si: () => !tieneH('costillas'), a: function* () {
        yield D('cata', 'contento', 'Está ahí abajo, en la cornisa. Si me asomo mucho... ¡me caigo! No, no, no.');
      } },
    { id: 'gaviotas', n: 'Gaviotas', x: 120, y: 60, a: ['¡Las gaviotas vuelan bajito, cerca de la cornisa!', 'Las gaviotas van y vienen. ¡Ellas sí llegan a todos lados!'] },
  ],
};
function* gaviotasTraen() {
  fxGaviotas();
  yield ESPERA(1.2);
  for (let i = 0; i <= 30; i++) { subeHueso = i / 30; yield ESPERA(0.05); }
  yield ESPERA(0.3); subeHueso = 0;
  yield D('cata', 'riendo', '¡Las gaviotas me subieron las costillas! ¡Gracias, gaviotas!');
  yield* ganarHueso('costillas');
}

// ---------- LA ENTRADA DE LAS CUEVAS (oscura) ----------
ESC.dcueva = {
  fondo: () => F('luzCueva') ? 'd_cueva_oscura' : 'd_cueva_negra', piso: 166, inicio: 24, adentro: true, musica: 'caverna',
  salidas: { izq: { a: 'dbosque', x: 150, dir: -1 } },
  entrar: function* () {
    if (F('cueva4')) return;
    setF('cueva4'); yield ESPERA(0.3);
    yield D('cata', 'triste', 'Está oscurísimo... no se ve nada. Y me da un poquito de miedo.');
  },
  dibujarFondo() {
    if (!F('luzCueva')) return;
    dibujarPinturasPared(232, 78);
    if (!tieneH('craneo')) dibujarHuesoSuelto('craneo', 226, piso() + 1);
  },
  cosas: [
    { id: 'oscuro', n: 'Oscuridad', x: 250, y: 110, si: () => !F('luzCueva'), a: ['No veo nada de nada. ¿Habrá alguna forma de iluminar?', 'Está tan oscuro que no me veo ni la mano.'] },
    { id: 'craneo', n: 'Cráneo', x: 226, y: 132, si: () => F('luzCueva') && !tieneH('craneo'), a: function* () { yield* ganarHueso('craneo'); } },
    { id: 'pinturas', n: 'Dibujos en la pared', x: 262, y: 84, si: () => F('luzCueva'), a: function* () {
        yield PINTURAS();
        yield D('cata', 'contento', 'Una mamá dinosaurio con un huevo... y una ballena, un delfín y otra ballena. ¿Qué querrá decir?');
      } },
    { id: 'helada', n: 'Pasadizo helado', x: 298, y: 116, si: () => F('luzCueva'), a: function* () { yield IR('dhelada', 24); } },
    { id: 'eco', n: 'Pasadizo del eco', x: 188, y: 116, si: () => F('luzCueva'), a: function* () { yield IR('deco', 24); } },
  ],
};
function dibujarPinturasPared(x, y) {   // los dibujos de la pared, chiquitos
  ctx.globalAlpha = 0.75;
  const ro = IMG.c4_roco; if (ro) ctx.drawImage(pintura('roco', ro, 124, 0, 62, 46), x, y, 31, 23);
  const ni = IMG.c4_o_nido; if (ni) ctx.drawImage(pintura('nido', ni, 0, 0, ni.width, ni.height), x - 12, y + 12, 12, 11);
  const ru = IMG.c4_rupestres;
  if (ru) [1, 2, 1].forEach((f, i) => ctx.drawImage(ru, f * 30, 0, 30, 26, x + 2 + i * 13, y + 26, 13, 11));
  ctx.globalAlpha = 1;
}
const cachePint = {};
function pintura(k, im, sx, sy, sw, sh) {   // una figura "pintada con barro" (solo la silueta, color ocre)
  if (cachePint[k]) return cachePint[k];
  const c = document.createElement('canvas'); c.width = sw; c.height = sh; const x = c.getContext('2d');
  x.drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#a8502a'; x.fillRect(0, 0, sw, sh);
  return (cachePint[k] = c);
}
function PINTURAS() {   // los dibujos de la cueva, en grande
  return { t: 0, init() { SFX.ok(); }, update(dt) { this.t += dt; return this.t > 0.6 && (inp.p.a || inp.p.b); },
    draw() {
      panel(30, 10, 260, 150, '#8a7a68', '#3a2a1a');
      ctx.fillStyle = '#9c8c78'; for (let i = 0; i < 40; i++) ctx.fillRect(34 + (i * 61) % 250, 14 + (i * 37) % 140, 6 + i % 5, 2);
      const ro = IMG.c4_roco, ni = IMG.c4_o_nido, ru = IMG.c4_rupestres;
      if (ro) ctx.drawImage(pintura('roco', ro, 124, 0, 62, 46), 118, 22, 124, 92);
      if (ni) ctx.drawImage(pintura('nido', ni, 0, 0, ni.width, ni.height), 66, 64, 46, 44);
      ctx.fillStyle = '#a8502a';   // notitas que salen de la boca de la mamá
      [[110, 44], [98, 36], [88, 48]].forEach(([x, y], i) => { const b = Math.round(Math.sin(this.t * 3 + i) * 2); ctx.fillRect(x, y + b, 3, 3); ctx.fillRect(x + 2, y - 6 + b, 1, 6); });
      if (ru) [1, 2, 1].forEach((f, i) => ctx.drawImage(ru, f * 30, 0, 30, 26, 86 + i * 52, 116, 45, 39));
      if (Math.floor(this.t * 2) % 2) drawText('A', 278, 150, '#ffe6a0');
    } };
}
function* copiarPinturas() {
  yield LLAMA('caro');
  if (tiene('copia')) { yield D('caro', 'contento', 'Ya los copié, están en tu mochila.'); return; }
  yield D('caro', 'riendo', '¡Qué dibujos antiguos! Los copio en mi libreta, por si los necesitamos.');
  for (let i = 0; i < 3; i++) { SFX.blip(); yield ESPERA(0.3); }
  dar('copia'); yield PREMIO('copia');
}

// ---------- LA CUEVA HELADA ----------
let derrite = 0;
ESC.dhelada = {
  fondo: 'd_cueva_helada', piso: 166, inicio: 24, adentro: true, musica: 'caverna', nieva: false,
  salidas: { izq: { a: 'dcueva', x: 290, dir: -1 } },
  entrar: function* () {
    if (F('helada4')) return;
    setF('helada4'); yield ESPERA(0.3);
    yield D('cata', 'sorprendido', '¡Brrr! Todo de hielo... ¡y en ese bloque hay un hueso congelado!');
  },
  dibujarFondo() {
    const x = 196, y = piso() + 1;
    if (!F('hielo4') || derrite > 0) {
      const im = IMG.c4_o_hielo_hueso; if (!im) return;
      const k = F('hielo4') ? derrite : 1, h = Math.max(1, Math.round(im.height * k));
      if (k < 1) { ctx.fillStyle = 'rgba(160,210,240,0.6)'; ctx.beginPath(); ctx.ellipse(x, y - 1, 18 * (1.4 - k), 3, 0, 0, 7); ctx.fill(); }
      ctx.drawImage(im, 0, im.height - h, im.width, h, x - im.width / 2, y - h, im.width, h);
    } else {
      ctx.fillStyle = 'rgba(160,210,240,0.6)'; ctx.beginPath(); ctx.ellipse(x, y - 1, 20, 3, 0, 0, 7); ctx.fill();
      if (!tieneH('pata_del')) dibujarHuesoSuelto('pata_del', x, y);
    }
  },
  cosas: [
    { id: 'hielo', n: 'Bloque de hielo', x: 196, y: 128, si: () => !F('hielo4'), a: ['¡Un hueso adentro de un bloque de hielo! Está congelado, congeladísimo.', 'Lo toco y se me congelan los dedos. ¡Brrr!'] },
    { id: 'hueso', n: 'Hueso', x: 196, y: 140, si: () => F('hielo4') && !tieneH('pata_del'), a: function* () { yield* ganarHueso('pata_del'); } },
  ],
};
function* derretirHielo() {
  setF('hielo4'); derrite = 1;
  for (let i = 0; i < 30; i++) { derrite = 1 - i / 30; if (i % 6 === 0) tone(1400 - i * 20, now(), 0.08, 'triangle', 0.05); yield ESPERA(0.05); }
  derrite = 0;
  yield D('cata', 'riendo', '¡El hielo se derritió! ¡El hueso quedó libre!');
}

// ---------- LA CUEVA DEL ECO: la catapulta de Iony ----------
const CORNISA_X = 278, CORNISA_Y = 41, LIANA_X = 261;
ESC.deco = {
  fondo: 'd_cueva_eco', piso: 166, inicio: 24, adentro: true, musica: 'caverna',
  salidas: { izq: { a: 'dcueva', x: 188, dir: -1 } },
  entrar: function* () {
    if (F('eco4')) return;
    setF('eco4'); yield ESPERA(0.3);
    yield D('cata', 'sorprendido', '¡Holaaa!');
    yield D('narrador', '', '...hola... hola... hola...');
    yield D('cata', 'riendo', '¡Hay eco! Y allá arriba, en esa cornisa altísima... ¿eso es un hueso?');
  },
  dibujarFondo() {
    ctx.fillStyle = '#5a8a34'; ctx.fillRect(CORNISA_X - 18, CORNISA_Y - 2, 22, 3); ctx.fillStyle = '#7aaa44'; ctx.fillRect(CORNISA_X - 16, CORNISA_Y - 3, 16, 2);   // musguito
    if (!tieneH('cola2')) dibujarHuesoSuelto('cola2', CORNISA_X, CORNISA_Y);
    if (F('catapulta')) dibujarImg('o_catapulta', 150, piso() + 1);
  },
  cosas: [
    { id: 'cornisa', n: 'Cornisa altísima', x: 268, y: 96, si: () => !tieneH('cola2'), a: ['Allá arriba hay un hueso. ¡Está altísimo! Ni saltando llego.', 'Si pudiera volar como las gaviotas... pero acá adentro no entran.'] },
    { id: 'liana', n: 'Liana', x: LIANA_X, y: 130, a: ['Una liana que cuelga desde la cornisa. Tiro y... ¡se suelta un poquito! Para subir no sirve.', 'Para bajar quizás sirve. ¿Pero cómo subo primero?'] },
    { id: 'musgo', n: 'Musgo', x: 40, y: 140, a: 'Un colchón de musgo, blandito como una almohada.' },
    { id: 'gritar', n: 'Eco', x: 110, y: 100, a: function* () { yield D('cata', 'riendo', '¡Marinera Cataaa!'); yield D('narrador', '', '...Cataaa... Cataaa... Cataaa...'); } },
  ],
};
function ARCO(x0, x1, alto, dur) {   // Cata vuela en un arco (la catapulta) y aterriza arriba, a la altura "alto"
  return { t: 0, update(dt) {
    this.t += dt; const k = Math.min(1, this.t / dur);
    cata.x = x0 + (x1 - x0) * k; cata.y = alto * k + 34 * Math.sin(Math.PI * k);
    return k >= 1;
  } };
}
const CORNISA_Y_ALTO = 166 - CORNISA_Y;   // altura de la cornisa sobre el piso
function* catapultaIony() {
  yield LLAMA('iony');
  yield D('iony', 'contento', 'Mmm... ¡ya sé! Con estas ramas y una liana armo una catapulta. ¡Y te lanzo a vos!');
  yield D('cata', 'sorprendido', '¿¡A mí!?');
  for (let i = 0; i < 4; i++) { SFX.pisar(); yield ESPERA(0.3); }
  setF('catapulta');
  yield D('iony', 'riendo', 'Tranqui: allá arriba hay musgo blandito. ¡Subite! Tres, dos, uno...');
  yield CAMINA('cata', 150, 60);
  SFX.jump(); tone(300, now(), 0.5, 'triangle', 0.08, null, 1200);
  yield ARCO(150, CORNISA_X - 6, CORNISA_Y_ALTO, 1.1);
  SFX.bump(); cata.dir = 1;
  yield D('cata', 'riendo', '¡Aterricé en el musgo! ¡Y acá está el hueso!');
  yield* ganarHueso('cola2');
  yield D('cata', 'riendo', '¡Y ahora bajo por la liana! ¡Uiiiii!');
  cata.x = LIANA_X; yield SUBE('cata', 0, 70);
  yield D('iony', 'riendo', '¡Funcionó! Soy una genia.');
}

// ---------- EL VOLCÁN: el barro caliente y el nido ----------
const PIEDRAS_X = [126, 162, 198];
ESC.dvolcan = {
  fondo: 'd_volcan', piso: 166, inicio: 24, musica: 'cueva',
  get xmax() { return F('cruzo') ? 300 : 106; },
  salidas: { izq: { a: 'dpradera', x: 168, dir: -1 } },
  actores: () => F('huevo') ? [] : [{ id: 'tilo', x: 64, dir: 1 }],
  entrar: function* () {
    if (F('volcan4')) return;
    setF('volcan4'); yield ESPERA(0.3);
    yield D('tilo', 'contento', '¡Llegamos arriba del volcán! Uf, qué calor.');
    yield D('cata', 'sorprendido', 'El camino está lleno de barro caliente que burbujea. ¡Hay que pisar las piedras seguras, como en el mapa!');
  },
  dibujarFondo() {
    const y = piso();
    ctx.fillStyle = '#6a3a24'; ctx.fillRect(110, y - 6, 110, 8);
    ctx.fillStyle = '#9a4a24'; for (let i = 0; i < 9; i++) { const r = 2 + Math.abs(Math.sin(T * 2 + i)) * 2; ctx.beginPath(); ctx.arc(114 + i * 12, y - 3, r, 0, 7); ctx.fill(); }
    PIEDRAS_X.forEach((x, i) => { [0, 1, 2].forEach(f => dibujarForma(f, x - 10 + f * 10, y - 5 - (f % 2) * 2)); });
    dibujarImg('o_nido', 276, y + 1);
  },
  cosas: [
    { id: 'barro', n: 'Barro caliente', x: 106, y: 140, si: () => !F('cruzo'), a: function* () { yield* cruzarBarro(); } },
    { id: 'nido', n: 'Nido', x: 276, y: 134, si: () => F('cruzo') && !F('huevo'), a: function* () { yield* tomarHuevo(); } },
    { id: 'tilo', act: 'tilo', n: 'Tilo', y: 126, si: () => !!ACT.tilo, a: '¡Seguí el mapa, Cata! Yo voy atrás tuyo.' },
  ],
};
function dibujarForma(f, x, y) {   // las piedras: 0 redonda, 1 triangular, 2 cuadrada
  ctx.fillStyle = '#4a4440';
  if (f === 0) { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#7a726a'; ctx.beginPath(); ctx.arc(x - 1, y - 1, 2.5, 0, 7); ctx.fill(); }
  if (f === 1) { ctx.beginPath(); ctx.moveTo(x - 5, y + 3); ctx.lineTo(x + 5, y + 3); ctx.lineTo(x, y - 5); ctx.fill(); ctx.fillStyle = '#7a726a'; ctx.beginPath(); ctx.moveTo(x - 3, y + 2); ctx.lineTo(x + 2, y + 2); ctx.lineTo(x, y - 3); ctx.fill(); }
  if (f === 2) { ctx.fillRect(x - 4, y - 4, 8, 8); ctx.fillStyle = '#7a726a'; ctx.fillRect(x - 3, y - 3, 5, 5); }
}
function* cruzarBarro() {
  yield D('cata', 'contento', 'Hay tres filas de piedras sobre el barro: redondas, triangulares y cuadradas. ¿Cuáles eran las seguras?');
  cata.x = 100;
  for (let paso = 0; paso < 3; paso++) {
    const r = yield ELIGE(FORMAS.concat(['Mirar el mapa']));
    if (r === 3) { yield MAPA_NIDO(); paso--; continue; }
    if (r !== SEQ_PIEDRAS[paso]) {
      noise(now(), 0.4, 0.08, 800); SFX.dolor();
      yield D('cata', 'sorprendido', '¡Ay, ay, quema! ¡Esa piedra se hunde en el barro!');
      yield CAMINA('cata', 96, 80);
      yield D('cata', 'contento', 'Mejor vuelvo a empezar y miro bien el mapa.');
      return;
    }
    SFX.pisar(); yield CAMINA('cata', PIEDRAS_X[paso], 50);
    if (paso < 2) yield D('cata', 'riendo', ['¡Esta es segura! ¿Y la que sigue?', '¡Otra segura! Falta una.'][paso]);
  }
  setF('cruzo'); yield CAMINA('cata', 236, 60);
  yield D('cata', 'riendo', '¡Crucé el barro! Y ahí está... ¡el nido!');
}
function* tomarHuevo() {
  yield D('cata', 'sorprendido', '¡El huevo! Está tibiecito.');
  dar('huevo'); setF('huevo'); yield PREMIO('huevo');
  for (let i = 0; i < 3; i++) { noise(now(), 0.4, 0.12, 120); yield ESPERA(0.35); }
  ACT.roco = mkAct({ id: 'roco', x: 380, dir: -1, anim: 'ruge' }); yield CAMINA('roco', 300, 80); ACT.roco.anim = 'ruge';
  yield D('roco', 'enojado', '¡GRRR! ¡Ladrones! ¡Ese huevo es mío!');
  if (!ACT.tilo) ACT.tilo = mkAct({ id: 'tilo', x: 180, dir: 1 });
  yield CAMINA('tilo', 228, 120);
  yield D('tilo', 'contento', '¡Cata, subite a mi lomo! ¡Agarrá fuerte el huevo y vamos para abajo!');
  go('bajada'); yield ESPERA(1);
}

// ---------- EL BORDE DEL CRÁTER: la canción de cuna ----------
ESC.dcrater = {
  fondo: 'd_volcan', piso: 166, inicio: 70, xmin: 30, xmax: 200, musica: () => F('fin4') ? 'fiesta' : 'jefe',
  actores: () => F('fin4') ? [{ id: 'roco', x: 236, dir: -1, anim: 'duerme' }, { id: 'tilo', x: 46, dir: 1 }] : [{ id: 'roco', x: 252, dir: -1, anim: 'ruge' }, { id: 'tilo', x: 46, dir: 1, anim: 'miedo' }],
  entrar: function* () {
    if (F('fin4') || F('crater4')) return;
    setF('crater4'); yield ESPERA(0.4);
    yield D('narrador', '', 'Al final de la bajada... ¡el borde del cráter! No hay para dónde escapar.');
    yield D('roco', 'enojado', '¡GRRR! ¡Devolveme el huevo!');
    yield D('cata', 'triste', '¡Estamos acorralados! ¿Y ahora qué hacemos?');
    yield D('tilo', 'contento', '¡Cata! ¡Hacé algo, por favor!');
  },
  dibujarFondo() {
    ctx.fillStyle = 'rgba(80,20,10,0.18)'; ctx.fillRect(0, 0, W, H);
    if (F('fin4')) dibujarImg('o_nido_roto', 200, piso() + 1);
  },
  cosas: [
    { id: 'roco', act: 'roco', n: 'Roco', y: 116, w: 110, a: function* () {
        if (F('fin4')) { yield D('roco', 'contento', 'Shhh... el chiquito se durmió. ¡Gracias, marinera!'); return; }
        E.f.rocoGrr = (E.f.rocoGrr || 0) + 1;
        yield D('roco', 'enojado', '¡GRRR! ¡No me engañás! ¡Ese huevo es mío!');
        if (E.f.rocoGrr > 1) yield D('cata', 'contento', 'Está muy nervioso... ¿Cómo se calma a alguien tan nervioso? ¿Y si le toco algo con la caracola?');
      } },
  ],
};
function* rocoSeAcerca() {
  const r = ACT.roco; if (r) { r.anim = 'ruge'; yield CAMINA('roco', Math.max(190, r.x - 12), 60); r.anim = 'ruge'; }
  noise(now(), 0.3, 0.1, 150);
  yield D('roco', 'enojado', '¡GRRR! ¡Esa música no me gusta!');
}
function* finalCap4() {
  if (!E.mel.includes('cuna')) { E.mel.push('cuna'); guardarAv(); }
  efecto({ dur: 3, draw() { for (let i = 0; i < 6; i++) { const a = this.t * 1.5 + i; dibujarNota(['b', 'd', 'b'][i % 3], 150 + Math.cos(a) * 40 + this.t * 20, 70 - this.t * 12 + Math.sin(a * 2) * 6); } } });
  const r = ACT.roco; if (r) r.anim = 'q';
  yield ESPERA(1.2);
  yield D('roco', 'contento', '... ... Esa canción... me la cantaba mi mamá cuando yo era un huevito.');
  if (r) r.anim = 'duerme';
  yield D('roco', 'contento', 'Yo escondí el huevo para cuidarlo del temblor... ¿y ustedes lo llevaban de vuelta a su casa?');
  yield D('cata', 'contento', '¡Sí! Tilo extraña muchísimo a su hermanito.');
  yield D('narrador', '', 'Crac... crac... ¡CRAC! ¡Con la canción, el huevo se está rompiendo!');
  setF('fin4'); sacar('huevo');
  yield VIDEO('nace_dinosaurito');
  yield ESPERA(0.5);
  yield D('tilo', 'contento', '¡Mi hermanito! ¡Hola, chiquitito! ¡Bienvenido a la isla!');
  yield D('roco', 'contento', 'Perdón por el susto, marinera. Tomá: esto brillaba en el fondo del cráter.');
  sacar('brujula3'); dar('brujula4'); yield PREMIO('brujula4');
  yield D('cata', 'riendo', '¡El cuarto fragmento de la brújula! ¡Gracias, Roco!');
  yield D('nico', 'riendo', '¡Esto se festeja con bifes para todos! ¡Hasta para el dinosaurio glotón!');
  yield VIDEO('festejo');
  yield CARTEL('Fin del Capítulo 4', 3);
  yield CARTEL(`Ropa encontrada: ${E.acc.length} de ${TOTAL_ROPA}. ¡Probátela en el espejo del barco!`, 4);
  E.esc = 'dcamarote'; E.x = 150; guardarAv();
  go('avMapa');
}

// ---------- Qué pasa con cada melodía ----------
const CAP4_TOCAR = (m, real) => {
  if (real === 'cuna') {
    if (E.esc === 'dcrater' && !F('fin4')) return finalCap4();
    return (function* () {
      const nueva = !E.mel.includes('cuna'); if (nueva) { E.mel.push('cuna'); guardarAv(); }
      yield D('cata', 'contento', nueva ? 'Ballena, delfín, ballena... ¡qué melodía tan tranquila! Me dio sueño... ¡Ahhh! Parece una canción de cuna.' : 'La canción de cuna... ¡Ahhh! Me da sueñito.');
    })();
  }
  if (E.esc === 'dcrater' && !F('fin4')) return m ? rocoSeAcerca() : null;
  if (m === 'luz' && E.esc === 'dcueva' && !F('luzCueva')) return (function* () { fxLuz(); setF('luzCueva'); yield ESPERA(0.6); yield D('cata', 'riendo', '¡Luz! Ahora se ve todo: un cráneo enorme... ¡y dibujos en la pared!'); })();
  if (m === 'derretir' && E.esc === 'dhelada' && !F('hielo4')) return derretirHielo();
  if (m === 'viento' && E.esc === 'dbosque' && !F('hojas')) return soplarHojas();
  if (m === 'gaviotas' && E.esc === 'dacantilado' && !tieneH('costillas')) return gaviotasTraen();
  if (m === 'derretir' && E.esc === 'dvolcan') return decir('¡No, no! ¡Acá ya hace demasiado calor!');
  return null;
};

// ---------- Pistas de Coco ----------
const CAP4_PISTA = () => {
  const P = [];
  if (!F('tiloAmigo')) P.push({ k: 'tilo', esc: 'dplaya', p: ['¡Cra! Algo tiembla detrás de los helechos. ¡Andá a ver!'] });
  if (!F('armado')) {
    if (!tieneH('cuello')) P.push({ k: 'cuello', esc: 'dpradera', p: ['¡Cra! Ese glotón no suelta el hueso. ¿Y si le das algo más rico?', '¡Cra! ¿Quién de la tripulación cocina?'] });
    if (!tieneH('cadera')) P.push({ k: 'cadera', esc: 'dpradera', p: ['¡Cra! El Tricerátops Sabio guarda un hueso. ¡Hablale!', '¡Cra! Mové un solo huesito y mirá si la cuenta da bien. ¡Pensá en el más y el menos!'] });
    if (!tieneH('pata_tras')) P.push({ k: 'hojas', esc: 'dbosque', p: ['¡Cra! Son muchísimas hojas. ¿Qué las haría volar a todas juntas?', '¡Cra! ¿Te acordás de la melodía del viento?'] });
    if (!tieneH('cola1')) P.push({ k: 'roca', esc: 'dbosque', p: ['¡Cra! Esa roca es enorme. ¿Quién es el más forzudo de la tripulación?'] });
    if (!tieneH('craneo')) P.push({ k: 'luz', esc: 'dcueva', p: ['¡Cra! ¡Qué oscuro! ¿Qué melodía da luz?', '¡Cra! Probá la melodía de la Luz con la caracola (Y).'] });
    if (!tieneH('pata_del')) P.push({ k: 'hielo', esc: 'dhelada', p: ['¡Cra! Ese hueso está congelado. ¿Qué melodía derrite el hielo?'] });
    if (!tieneH('cola2')) P.push({ k: 'eco', esc: 'deco', p: ['¡Cra! Para llegar allá arriba hay que volar. ¿Quién de la tripulación inventa cosas?', '¡Cra! Llamá a Iony desde la mochila (B).'] });
    if (!tieneH('pata_tras2')) P.push({ k: 'selva', esc: 'dselva', p: ['¡Cra! Desde abajo los senderos son iguales. ¿Quién podría dibujar la selva desde arriba?', '¡Cra! Caro dibuja mapas. ¡Llamala!'] });
    if (!tieneH('pata_del2')) P.push({ k: 'lago', esc: 'dlago', p: F('pistaPajaro') ? ['¡Cra! Revisá todas las piedras con forma de tortuga.'] : ['¡Cra! Ese pajarito sabe algo. ¿Quién de la tripulación habla con los animales?'] });
    if (!tieneH('costillas')) P.push({ k: 'gaviotas', esc: 'dacantilado', p: ['¡Cra! Las gaviotas llegan a todos lados. ¿Qué melodía las llama?'] });
    if (nh() >= 10) P.push({ k: 'armar', esc: 'dclaro', p: ['¡Cra! ¡Tenés los diez huesos! Andá a la losa del claro.', '¡Cra! Fijate el tamaño de cada hueso y el contorno de la losa. ¡Algunos hay que girarlos con Y!'] });
    else P.push({ k: 'huesos', esc: 'dplaya', p: [`¡Cra! Te faltan ${10 - nh()} huesos. Recorré la isla: la pradera, el bosque, las cuevas, la selva, el lago, el acantilado...`] });
  } else if (!F('huevo')) P.push({ k: 'volcan', esc: 'dvolcan', p: ['¡Cra! El camino al volcán sale de la pradera. ¡Mirá el mapa del nido para las piedras!', '¡Cra! Primero triangular, después redonda, después cuadrada. ¡Fijate en el mapa!'] });
  else if (!F('fin4')) P.push({ k: 'roco', esc: 'dcrater', p: ['¡Cra! ¿Te acordás de los dibujos de la cueva? Una mamá dinosaurio... ¿qué estaba haciendo?', '¡Cra! Ballena, delfín, ballena. ¡Tocalo con la caracola!'] });
  return P.find(p => p.esc === E.esc) || P[0] || null;
};
const CAP4_LIBRETA = () => [
  [F('tiloAmigo'), 'Averiguar qué pasa en la isla'],
  F('tiloAmigo') ? [nh() >= 10, `Juntar los huesos del Gran Abuelo (${nh()}/10)`] : null,
  F('tiloAmigo') ? [F('armado'), 'Armar al Gran Abuelo en la losa del claro'] : null,
  F('armado') ? [F('huevo'), 'Encontrar el nido secreto en el volcán'] : null,
  F('huevo') ? [F('fin4'), 'Calmar a Roco'] : null,
];
const CAP4_LUGARES = [
  { esc: 'dcamarote', n: 'Barco', x: 30, y: 130, xe: 92 }, { esc: 'dplaya', n: 'Playa', x: 50, y: 118, xe: 40 },
  { esc: 'dclaro', n: 'Claro', x: 72, y: 50, xe: 30 }, { esc: 'dpradera', n: 'Pradera', x: 104, y: 120, xe: 30 },
  { esc: 'dbosque', n: 'Bosque', x: 190, y: 150, xe: 30 }, { esc: 'dcueva', n: 'Cuevas', x: 236, y: 136, xe: 30 },
  { esc: 'dselva', n: 'Selva', x: 112, y: 26, xe: 30 }, { esc: 'dlago', n: 'Lago', x: 214, y: 26, xe: 30 },
  { esc: 'dacantilado', n: 'Acantilado', x: 268, y: 96, xe: 30 }, { esc: 'dvolcan', n: 'Volcán', x: 150, y: 70, xe: 24 },
];

CAPS[4] = {
  PISTA: CAP4_PISTA, TOCAR: CAP4_TOCAR, TRIPU_NO: null, LIBRETA: CAP4_LIBRETA, LUGARES: CAP4_LUGARES, MAPA: 'c4_mapa', TOTAL: 16,
  LLAMAR: {
    nico: () => E.esc === 'dpradera' && !F('cuello') ? cocinarBife() : null,
    chip: () => {
      if (E.esc === 'dbosque' && !F('rocaMovida')) return empujarRoca();
      if (E.esc === 'dhelada' && !F('hielo4')) return (function* () { yield LLAMA('chip'); yield D('chip', 'enojado', '¡Lo rompo de una piña! ¡Ay, ay, ay! ¡Qué frío! Está durísimo.'); yield SEVA('chip'); })();
      if (E.esc === 'deco' && !tieneH('cola2')) return (function* () { yield LLAMA('chip'); yield D('chip', 'triste', 'Si te subo a mis hombros... ¡tampoco llegás! Está altísimo.'); yield SEVA('chip'); })();
      return null;
    },
    caro: () => {
      if (E.esc === 'dselva' && !tieneH('pata_tras2')) return dibujoCaro();
      if (E.esc === 'dcueva' && F('luzCueva')) return copiarPinturas();
      return null;
    },
    mia: () => E.esc === 'dlago' ? miaPajaro() : null,
    iony: () => E.esc === 'deco' && !tieneH('cola2') ? catapultaIony() : null,
  },
};
