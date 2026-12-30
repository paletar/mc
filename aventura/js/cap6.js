'use strict';
// ================= CAPÍTULO 6: LA ISLA DE LAS ESTRELLAS =================
// Llegan de noche y está todo oscuro: los Apagones tiraron las estrellas del cielo. Con la melodía de la luz aparece
// Alfa Centauri, una estrellita escondida. En el buggy que armó Iony corren 4 etapas de rally hasta cada estrella caída
// (Alfa va colgada del espejito y carga los cohetes). Con la constelación completa aparece el jefe de los Apagones con su
// aspiradora de luz: hay que perseguirlo, chocarlo tres veces, romperle el escudo con el láser y la aspiradora con un cohete.
Object.assign(NOMBRES, { alfa: 'Alfa Centauri', jefeap: 'Jefe de los Apagones' });
Object.assign(VOZ, { alfa: 1600, jefeap: 120, tormenta: 95 });
NOMBRES.tormenta = 'Capitán Tormenta';
ASSETS_CAP.push(...['enojado', 'contento', 'sorprendido'].map(c => ['cara_tormenta_' + c, 'assets/caras/tormenta_' + c + '.png']), ['c6_tormenta', 'assets/c6/tormenta.png'], ['u_barco', 'assets/c9/barco.png']);
SPR.tormenta = { img: 'c6_tormenta', fw: 34, fh: 44, q: [0], habla: [1, 0], enojado: [2, 0], rendido: [3], vel: 3 };
Object.assign(NOMBRE_ESC, { ecubierta: 'Barco', eplaya: 'Playa', ecamarote: 'Barco' });
Object.assign(ITEMS, { brujula6: { n: 'Seis fragmentos de brújula', d: 'Ya tengo seis. Faltan cuatro.', icono: ['brujula'] } });
SPR.alfa = { img: 'c6_alfa', fw: 24, fh: 22, q: [0], miedo: [1], triste: [2], brilla: [3, 0], vuela: [4], vel: 3 };
SPR.jefeap = { img: 'c6_jefe', fw: 45, fh: 44, q: [0], enojado: [1, 0], vel: 3 };
SPR.buggy = { img: 'c6_buggy_lado', fw: 50, fh: 45, q: [0], e1: [0], e2: [1], e3: [2], e4: [3], e5: [4] };

const etapas6 = () => E.f.etapas || 0;      // etapas de rally ganadas (0 a 5; la 5 es el jefe)
const MEJORA6 = ['ruedas todo terreno', 'un portacohetes en el techo', 'un alerón con estrellas', 'luces de estrella'];
// la constelación del barco, en el cielo de la playa
const CONSTE = [[44, 42], [58, 56], [96, 56], [112, 42], [78, 42], [78, 10], [104, 36], [54, 36]];   // casco (las 4 estrellas grandes), mástil y velas
const UNION = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 4], [5, 7], [7, 4]];
function dibujarConstelacion() {
  const k = Math.min(4, etapas6()), lleno = etapas6() >= 4;
  const n = lleno ? CONSTE.length : k;
  ctx.strokeStyle = 'rgba(255,240,170,0.7)'; ctx.lineWidth = 1; ctx.beginPath();
  for (const [a, b] of UNION) if (a < n && b < n) { ctx.moveTo(CONSTE[a][0], CONSTE[a][1]); ctx.lineTo(CONSTE[b][0], CONSTE[b][1]); }
  ctx.stroke();
  for (let i = 0; i < n; i++) { const [x, y] = CONSTE[i], r = 1.5 + Math.sin(T * 3 + i) * 0.6; ctx.fillStyle = '#fff6c0'; ctx.fillRect(x - r, y, r * 2 + 1, 1); ctx.fillRect(x, y - r, 1, r * 2 + 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - 1, 2, 2); }
  if (F('fin6')) for (let i = 0; i < 70; i++) { const x = (i * 97 + 13) % W, y = (i * 37) % 80; if ((i + Math.floor(T * 2)) % 4) { ctx.fillStyle = i % 3 ? '#fff6c0' : '#ffffff'; ctx.fillRect(x, y, 1 + (i % 5 === 0), 1 + (i % 5 === 0)); } }
}

// ---------- PRÓLOGO EN EL BARCO ----------
ESC.ecubierta = {
  fondo: 'cubierta', piso: 170, inicio: 60, musica: 'historieta',
  actores: () => [{ id: 'nico', x: 150, dir: -1 }, { id: 'caro', x: 180, dir: -1 }, { id: 'chip', x: 215, dir: -1 },
                  { id: 'mia', x: 248, dir: -1 }, { id: 'iony', x: 272, dir: -1 }, { id: 'coco', x: 87, y: 23, capa: 1 }],
  dibujarFrente() { ctx.fillStyle = 'rgba(10,14,40,0.45)'; ctx.fillRect(0, 0, W, H); },
  entrar: function* () {
    if (F('intro6')) { yield IR('eplaya', 40); return; }
    yield ESPERA(0.5);
    yield D('caro', 'contento', 'Los cinco fragmentos apuntan a esa isla... pero qué raro: es de noche y no se ve ni una estrella.');
    yield D('mia', 'contento', 'Es la Isla de las Estrellas. Dicen que ahí está el cielo más lindo del mundo.');
    yield D('chip', 'sorprendido', '¿Lindo? ¡Está más oscuro que una cueva! No me gusta nada.');
    yield D('iony', 'riendo', 'Por las dudas, en la bodega traje algo con ruedas. ¡Ya van a ver!');
    setF('intro6');
    yield CARTEL('El Estrella del Mar llega a la Isla de las Estrellas...', 2.8);
    yield IR('eplaya', 40);
  },
};

// ---------- LA PLAYA ----------
ESC.eplaya = {
  fondo: 'e_playa', piso: 166, inicio: 40, xmin: 14, musica: () => F('fin6') ? 'fiesta' : F('luz6') ? 'cristal' : null,
  actores: () => {
    const L = [];
    if (F('luz6')) { L.push({ id: 'iony', x: 196, dir: -1 }); L.push({ id: 'buggy', x: 236, dir: -1, anim: 'e' + Math.min(5, etapas6() + 1) }); }
    if (F('alfa6')) L.push({ id: 'alfa', x: 214, dir: -1, y: 34, anim: F('fin6') ? 'brilla' : 'q', sinSombra: true });
    return L;
  },
  update() { const a = ACT.alfa; if (a) a.dy = Math.round(Math.sin(T * 3) * 2); },
  dibujarFondo() { dibujarConstelacion(); },
  dibujarFrente() {
    if (F('luz6')) return;
    // todo oscuro: solo se ve un poquito alrededor de Cata
    for (const [r, a] of [[30, 0.45], [23, 0.35], [17, 0.3]]) {   // tres capas con un agujero redondo: Cata se ve clarita en el medio
      ctx.fillStyle = `rgba(4,6,18,${a})`; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(cata.x, piso() - 12, r, 0, Math.PI * 2, true); ctx.fill();
    }
  },
  entrar: function* () {
    if (E.f.vuelta6) { const v = E.f.vuelta6; E.f.vuelta6 = null; guardarAv(); yield* despuesDeEtapa(v); return; }
    if (F('playa6')) return;
    setF('playa6'); yield ESPERA(0.4);
    yield D('cata', 'sorprendido', '¡No se ve nada de nada! Y el cielo está vacío...');
    yield D('cata', 'triste', 'Tengo un poquito de miedo. Necesito luz.');
    yield D('narrador', '', 'Está todo oscuro. ¿Qué melodía da luz? Tocala con la caracola (Y).');
  },
  cosas: [
    { id: 'buggy', act: 'buggy', n: 'Buggy', y: 130, si: () => F('alfa6'), a: function* () { yield* subirAlBuggy(); } },
    { id: 'iony', act: 'iony', n: 'Iony', y: 140, si: () => F('luz6'), a: function* () {
        yield D('iony', 'contento', etapas6() >= 4 ? '¡El buggy está a full! Andá por ese jefe.' : etapas6() ? `Cada estrella que devuelven, le pongo algo nuevo al buggy. ¡Ya tiene ${MEJORA6.slice(0, etapas6()).join(', ')}!` : 'Lo armé con piezas del barco. ¡Corre como un rayo!');
      } },
    { id: 'alfa', act: 'alfa', n: 'Alfa', y: 112, si: () => F('alfa6'), a: function* () {
        if (F('fin6')) { yield D('alfa', 'riendo', '¡Miren el cielo! ¡Todas mis amigas volvieron a brillar!'); return; }
        yield D('alfa', 'contento', etapas6() >= 4 ? '¡Hay que alcanzar al jefe antes de que se lleve toda la luz!' : `Faltan ${4 - etapas6()} estrellas para la constelación. ¡Vamos en el buggy!`);
      } },
    { id: 'roca', n: 'Roca', x: 286, y: 146, si: () => !F('alfa6'), a: function* () {
        if (!F('luz6')) { yield D('cata', 'sorprendido', 'Algo se mueve atrás de esa roca... ¡pero está muy oscuro para ver!'); return; }
        yield D('cata', 'contento', 'Hay alguien escondido atrás de la roca...');
      } },
    { id: 'bote', n: 'Barco', x: 30, y: 130, a: function* () { yield IR('ecamarote', 92); } },
  ],
};
function* aparecerAlfa() {
  fxLuz(); setF('luz6'); yield ESPERA(0.6);
  playSong('cristal');
  yield D('cata', 'riendo', '¡Luz! Ahora sí... ¡y la playa está llena de estrellitas caídas!');
  ACT.alfa = mkAct({ id: 'alfa', x: 290, dir: -1, y: 4, anim: 'miedo', sinSombra: true });
  yield ESPERA(0.5);
  yield D('alfa', 'triste', '¿Esa... esa luz la hiciste vos? ¿No sos un Apagón?');
  yield D('cata', 'contento', '¡No! Soy Cata, una marinera. ¿Y vos quién sos?');
  ACT.alfa.anim = 'q'; yield SUBE('alfa', 34, 30); yield CAMINA('alfa', 214, 50);
  yield D('alfa', 'contento', 'Me llamo Alfa Centauri. Bueno... mis amigas me dicen Alfa.');
  yield D('alfa', 'triste', 'Unos robotitos gruñones, los Apagones, odian la luz. Tiraron las estrellas grandes del cielo y las desparramaron por la isla.');
  yield D('alfa', 'contento', 'Juntas formábamos una constelación con forma de barco, que guiaba a los marineros. Y donde apuntaba, brillaba algo... ¡como ese pedacito que tenés vos!');
  yield D('cata', 'sorprendido', '¡Un fragmento de la brújula! Entonces hay que devolver las estrellas al cielo.');
  ACT.iony = mkAct({ id: 'iony', x: -20, dir: 1 }); ACT.buggy = mkAct({ id: 'buggy', x: -60, dir: 1, anim: 'e1' });
  yield CAMINA('buggy', 236, 90); ACT.buggy.dir = -1; yield CAMINA('iony', 196, 90); ACT.iony.dir = -1;
  yield D('iony', 'riendo', '¡Sorpresa! Les armé un buggy de rally. Las estrellas están lejos, ¡pero con esto llegan!');
  yield D('alfa', 'riendo', '¡Yo voy colgada del espejito! Con las estrellitas del camino brillo más fuerte y te cargo los cohetes.');
  setF('alfa6');
  yield D('narrador', '', 'Caro maneja el volante y vos los pedales: gatillo derecho acelera, izquierdo frena. L1: láser para cajas, barriles y Apagones. R1: cohete para rocas y rejas. Hablá con el buggy para salir.');
}
function* subirAlBuggy() {
  if (F('fin6')) { yield D('cata', 'riendo', '¡El mejor buggy de todos los mares!'); return; }
  const n = Math.min(5, etapas6() + 1);
  if (n === 5 && !F('jefeVisto')) { yield* apareceJefe(); return; }
  yield D('cata', 'contento', n === 5 ? '¡A perseguir al jefe de los Apagones! ¿Vamos?' : `Etapa ${n}: ¡a buscar la estrella! ¿Vamos?`);
  const r = yield ELIGE(['¡Arrancamos!', 'Todavía no']);
  if (r !== 0) return;
  go('rally', { etapa: n, auto: n, historia: true }); yield ESPERA(1);
}
function* despuesDeEtapa(v) {
  yield ESPERA(0.3);
  if (!v.gano) { yield D('alfa', 'contento', '¡No pasa nada! Cuando quieras volvemos a salir.'); return; }
  if (F('etapa6_' + v.n)) return;
  setF('etapa6_' + v.n);
  if (v.n === 5) { yield* finalCap6(); return; }
  efecto({ dur: 2, draw() { const [x, y] = CONSTE[v.n - 1], k = Math.min(1, this.t); ctx.globalAlpha = 1 - k * 0.5; ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.arc(x, y + (1 - k) * 120, 4 + (1 - k) * 6, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } });
  yield ESPERA(1.6);
  yield D('alfa', 'riendo', ['¡Volvió la primera estrella! ¡Miren el cielo!', '¡Ya son dos! ¡Se empieza a ver la línea!', '¡Tres! ¡Ya casi se ve el barco!', '¡La cuarta! ¡La constelación está completa!'][v.n - 1]);
  if (v.n < 4) {
    yield D('iony', 'riendo', `¡Para festejar, le pongo al buggy ${MEJORA6[v.n - 1]}!`);
    if (ACT.buggy) ACT.buggy.anim = 'e' + (v.n + 1);
    SFX.victoria(); yield ESPERA(0.6);
    yield D('narrador', '', `Hablá con el buggy para la etapa ${v.n + 1}.`);
    return;
  }
  yield D('iony', 'riendo', `¡Y para la última, ${MEJORA6[3]}!`);
  if (ACT.buggy) ACT.buggy.anim = 'e5';
  yield* apareceJefe();
}
function* apareceJefe() {
  setF('jefeVisto');
  yield D('cata', 'sorprendido', '¡Miren! ¡Baja un rayo de luz desde el barco de estrellas! Señala la colina del observatorio...');
  efecto({ dur: 3, draw() { ctx.globalAlpha = 0.35 + Math.sin(this.t * 8) * 0.1; ctx.fillStyle = '#fff6c0'; ctx.fillRect(250, 0, 16, 150); ctx.globalAlpha = 1; } });
  yield ESPERA(1);
  for (let i = 0; i < 3; i++) { noise(now(), 0.3, 0.1, 150); yield ESPERA(0.3); }
  ACT.jefeap = mkAct({ id: 'jefeap', x: 360, dir: -1, anim: 'enojado' });
  yield CAMINA('jefeap', 292, 60); ACT.jefeap.anim = 'enojado';
  yield D('jefeap', 'enojado', '¡JA! ¡Llegué primero! Ese fragmento que brilla es mío. ¡Y con mi aspiradora me voy a llevar TODA la luz!');
  yield D('alfa', 'triste', '¡Es el jefe de los Apagones! ¡Si se lleva la luz, las estrellas se apagan otra vez!');
  yield D('jefeap', 'enojado', '¡A ver si me alcanzan, marineras! ¡Bwa, ja, ja!');
  yield CAMINA('jefeap', 380, 140); delete ACT.jefeap;
  yield D('cata', 'enojado', '¡Al buggy! ¡Hay que alcanzarlo!');
  yield D('narrador', '', 'La persecución: chocalo de atrás, después de un costado y del otro. Después, láser al escudo (L1) y cohete a la aspiradora (R1).');
}
function* finalCap6() {
  setF('fin6'); playSong('fiesta');
  fxLuz(); yield ESPERA(1);
  yield D('cata', 'riendo', '¡Lo logramos! ¡La aspiradora explotó y salió toda la luz!');
  if (ACT.alfa) ACT.alfa.anim = 'brilla';
  yield D('alfa', 'riendo', '¡Miren el cielo! ¡Está lleno de estrellas otra vez!');
  ACT.jefeap = mkAct({ id: 'jefeap', x: 300, dir: -1 });
  yield D('jefeap', 'contento', 'Bzzz... quedé todo desarmado en chispitas. Pero... ¿saben qué? Las estrellas son lindas. Un poquito.');
  yield D('alfa', 'contento', 'Si querés, te enseño a mirarlas. ¡No dan miedo, te lo prometo!');
  delete ACT.jefeap;
  yield D('alfa', 'riendo', 'Y esto es para vos, Cata. Brillaba donde apuntaba el barco de estrellas.');
  sacar('brujula5'); dar('brujula6'); yield PREMIO('brujula6');
  yield D('cata', 'riendo', '¡El sexto fragmento de la brújula! ¡Gracias, Alfa!');
  yield D('alfa', 'contento', 'Gracias a vos. Cuando miren el cielo de noche, acuérdense de mí. Voy a ser la que más brilla.');
  yield D('nico', 'riendo', '¡Esto se festeja con un picnic mirando las estrellas!');
  yield* visionDePapa();
  yield CARTEL('Fin del Capítulo 6', 3);
  E.esc = 'ecamarote'; E.x = 150; guardarAv();
  go('avMapa');
}

// ---------- El giro: las estrellas muestran a Papá, preso del Capitán Tormenta ----------
function* visionDePapa() {
  stopSong(); yield ESPERA(0.8);
  yield D('alfa', 'triste', 'Esperen... las estrellas se están moviendo solas. ¡Quieren mostrarnos algo!');
  for (let i = 0; i < 5; i++) { tone(880 + i * 110, now() + i * 0.12, 0.4, 'sine', 0.05); }
  efecto({ dur: 2.2, draw() { for (let i = 0; i < 40; i++) { const a = i * 2.4 + this.t * 1.5, r = 90 * Math.max(0.15, 1 - this.t / 2.2) + i * 0.6; ctx.fillStyle = i % 3 ? '#fff6c0' : '#ffffff'; ctx.fillRect(Math.round(160 + Math.cos(a) * r), Math.round(56 + Math.sin(a) * r * 0.5), 2, 2); } } });
  yield ESPERA(1.8);
  yield VIDEO('papa_preso');
  E.f.vision6 = 1;
  yield D('cata', 'sorprendido', '¡Es Papá! ¡Está encerrado en un barco que vuela!');
  yield D('caro', 'triste', '¿Y ese quién es? Tiene la barba hecha de nube de tormenta...');
  yield D('alfa', 'triste', 'Es el Capitán Tormenta, el pirata de las nubes. Se enteró de que juntás los fragmentos de la brújula.');
  yield D('tormenta', 'enojado', '¡Marinerita! Si querés a tu papá, traeme la brújula entera. ¡Y todos los mares van a ser míos! ¡Jo, jo, jo!');
  yield D('cata', 'triste', 'Papá...');
  yield D('alfa', 'contento', 'Escuchame, Cata. La brújula completa es lo único que puede llevarte hasta él. Con diez fragmentos te va a mostrar el camino.');
  yield D('cata', 'enojado', 'Entonces voy a juntar los que faltan. ¡Voy a rescatar a Papá, y ese pirata no se va a quedar con la brújula!');
  yield D('chip', 'contento', '¡Vamos con vos, Capitana! Yo tengo un poquito de miedo... ¡pero voy igual!');
  yield D('coco', 'riendo', '¡Cra! ¡Faltan cuatro! ¡A la Isla Musical!');
}

// ---------- CAMAROTE (vestidor) ----------
ESC.ecamarote = {
  fondo: 'camarote', piso: 168, inicio: 92, xmin: 8, xmax: 312, adentro: true, musica: 'historieta',
  cosas: [
    { id: 'escalera', n: 'Escalera', x: 86, y: 108, a: function* () { yield IR('eplaya', 40); } },
    { id: 'baul', n: 'Baúl', x: 158, y: 134, a: ['Ropa, ropa y más ropa. ¿Habrá algo que brille en la oscuridad?'] },
    { id: 'espejo', n: 'Espejo', x: 302, y: 110, a: function* () { yield D('cata', 'riendo', '¡A ver qué me pongo hoy!'); go('vestidor'); yield ESPERA(1); } },
  ],
};

// ---------- Melodías ----------
const CAP6_TOCAR = (m) => {
  if (m === 'luz' && E.esc === 'eplaya' && !F('luz6')) return aparecerAlfa();
  if (m === 'luz' && E.esc === 'eplaya') return (function* () { fxLuz(); yield ESPERA(0.5); yield D('alfa', 'riendo', '¡Qué linda luz! Me hace cosquillas en las puntas.'); })();
  if (m === 'cuna' && E.esc === 'eplaya' && F('alfa6')) return (function* () { yield D('alfa', 'contento', 'Mmm... qué linda canción. Pero no me duermo: ¡las estrellas trabajamos de noche!'); })();
  return null;
};
const CAP6_PISTA = () => {
  if (!F('luz6')) return { k: 'luz', esc: 'eplaya', p: ['¡Cra! ¡Qué oscuro! ¿Qué melodía da luz?', '¡Cra! Delfín, gaviota, ballena: la melodía de la Luz. ¡Tocala con la caracola (Y)!'] };
  if (F('fin6')) return null;
  const n = etapas6() + 1;
  if (n >= 5) return { k: 'jefe', esc: 'eplaya', p: ['¡Cra! Hablá con el buggy y perseguí al jefe.', '¡Cra! Acelerá a fondo para alcanzarlo. Caro se pone sola del costado que hace falta.', '¡Cra! Con el escudo: láser (L1). Después, cohete (R1).'] };
  return { k: 'etapa' + n, esc: 'eplaya', p: [`¡Cra! Hablá con el buggy para la etapa ${n}.`, '¡Cra! Si algo te bloquea: cajas y barriles con láser (L1), rocas y rejas con cohete (R1).', '¡Cra! Juntá estrellitas en el camino: cargan los cohetes.'] };
};
const CAP6_LIBRETA = () => [
  [F('luz6'), 'Hacer luz en la playa oscura'],
  F('luz6') ? [F('alfa6'), 'Conocer a quien se esconde atrás de la roca'] : null,
  F('alfa6') ? [etapas6() >= 4, `Devolver las estrellas al cielo (${Math.min(4, etapas6())}/4)`] : null,
  etapas6() >= 4 ? [F('fin6'), 'Atrapar al jefe de los Apagones'] : null,
];
CAPS[6] = { PISTA: CAP6_PISTA, TOCAR: CAP6_TOCAR, TRIPU_NO: null, LIBRETA: CAP6_LIBRETA, LUGARES: [], MAPA: 'c5_mapa', TOTAL: 18,
  LLAMAR: {
    caro: () => F('alfa6') ? (function* () { yield LLAMA('caro'); yield D('caro', 'riendo', '¡Yo manejo! Vos ocupate de acelerar, frenar y disparar.'); yield SEVA('caro'); })() : null,
    chip: () => !F('luz6') ? (function* () { yield LLAMA('chip'); yield D('chip', 'sorprendido', '¡Qué oscuro! Mejor tocá la melodía de la luz, Cata. Por favor. Ya.'); yield SEVA('chip'); })() : null,
  },
};
