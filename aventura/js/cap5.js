'use strict';
// ================= CAPÍTULO 5: LA ISLA DE LOS GLOBOS =================
// La isla está de fiesta con el Gran Premio de los Globos. La copa tiene el quinto fragmento de la brújula.
// El único globo que queda es Bombo, emparchado y triste (antes corría con Inflón, que lo dejó cuando se pinchó).
// Cata y Caro corren 3 duelos y una carrera contra todos; cada carrera ganada le da una mejora a Bombo, que Iony
// le pone en su taller. La final es contra Inflón: al perder le pide perdón a Bombo, se amigan y les da la copa.
Object.assign(NOMBRES, { bombop: 'Bombo', mamaiz: 'Mamá Iz', sandia: 'Mellizas Sandía', pescado: 'Pescado Rabioso', inflon: 'Inflón', bombo: 'Bombo' });
Object.assign(VOZ, { bombop: 440, mamaiz: 520, sandia: 1300, pescado: 210, inflon: 170, bombo: 440 });
Object.assign(NOMBRE_ESC, { gcubierta: 'Barco', gpuerto: 'Puerto', gtaller: 'Taller de Iony', gcamarote: 'Barco' });
ICON_IDX.push('trofeo', 'flores', 'banderines', 'lucecitas');
Object.assign(ITEMS, {
  brujula5:   { n: 'Cinco fragmentos de brújula', d: 'Ya tengo cinco. ¡La mitad! Faltan cinco.', icono: ['brujula'] },
  flores:     { n: 'Guirnalda de flores', d: 'Para decorar la canasta de Bombo.' },
  banderines: { n: 'Banderines de colores', d: 'Para decorar la canasta de Bombo.' },
  lucecitas:  { n: 'Guirnalda de lucecitas', d: 'Para decorar la canasta de Bombo.' },
  trofeo:     { n: 'La copa del Gran Premio', d: '¡La ganamos con Bombo!' },
});
Object.assign(ACCS, { antiparras: { n: 'Antiparras de aviadora' }, globitos: { n: 'Aritos de globito' } });
SPR.mamaiz = { img: 'c5_mamaiz', fw: 22, fh: 36, q: [0], habla: [1, 0], riendo: [2], copa: [3] };
SPR.sandia = { img: 'c5_sandia', fw: 28, fh: 27, q: [0], riendo: [1], aplauden: [2, 0] };
SPR.pescado = { img: 'c5_pescado', fw: 45, fh: 56, q: [0], contento: [1], triste: [2], sorpresa: [3] };
SPR.bombo = { img: 'c5_bombo_lado', fw: 38, fh: 79, q: [0], e1: [0], e2: [1], e3: [2], e4: [3], e5: [4] };
SPR.inflon = { img: 'c5_inflon', fw: 48, fh: 48, q: [0, 1, 2], enojado: [0, 1, 2], contento: [4], vel: 3 };

// ---------- Estado ----------
const ganadas = () => E.f.ganadas || 0;           // carreras ganadas (0 a 5)
const mejoras = () => E.f.mejoras || 0;           // mejoras que Iony ya le puso a Bombo (0 a 4)
const etapaBombo = () => 1 + Math.min(4, mejoras());
const DECOS = () => E.f.decos || (E.f.decos = []);
const RIVAL_DE = ['las Mellizas Sandía', 'Pescado Rabioso', 'Mamá Iz', 'las tres juntas', 'Inflón'];
const MEJORA = [
  ['un quemador nuevo', 'Con este fuego Bombo sube y acelera mucho más rápido.'],
  ['tela nueva', '¡Chau parches! Con la tela nueva Bombo corta el viento y va más rápido.'],
  ['un timón nuevo', 'Ahora Caro dobla muchísimo mejor en las curvas.'],
  ['bolsas de arena', 'Para frenar y bajar rapidísimo. ¡Listo para la final!'],
];
function BD(cara, txt) {   // Bombo con parches (antes de la tela nueva) o ya arreglado
  if (mejoras() < 2) return D('bombopt', cara, txt);
  return D('bombot', cara === 'triste' ? 'sorprendido' : cara, txt);
}
function dibujarImg5(n, x, y) { const im = IMG['c5_' + n]; if (im) ctx.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height)); }
function bomboAnim() { return 'e' + etapaBombo(); }
function decoBombo(a) {   // la decoración que eligió Cata, colgada de la canasta
  const d = E.f.deco; if (!d || !a) return;
  dibujarIcono(d, Math.round(a.x - 6), Math.round(piso() - a.y - 13 + (a.dy || 0)));
}
function flotar(dt) {
  for (const id of ['bombo', 'inflon', 'pescado']) { const a = ACT[id]; if (a) a.dy = Math.round(Math.sin(T * 2 + (id.length)) * 1.5); }
}
function mostrarCopa() {
  efecto({ dur: 2.6, draw() {
    const k = Math.min(1, this.t * 3), im = IMG.c5_trofeo; if (!im) return;
    ctx.fillStyle = `rgba(255,240,180,${0.25 * k})`; ctx.beginPath(); ctx.arc(160, 70, 34 * k, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(160, 92); ctx.scale(1.6 * k, 1.6 * k); ctx.drawImage(im, -im.width / 2, -im.height); ctx.restore();
    if (Math.floor(this.t * 6) % 2) dibujarBrillo(172, 50);
  } });
}
function fxMejora(x) {
  efecto({ dur: 1.4, draw() { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28 + this.t * 2, r = 10 + this.t * 30; dibujarBrillo(x + Math.cos(a) * r, piso() - 45 + Math.sin(a) * r * 0.8); } } });
}

// ---------- PRÓLOGO EN EL BARCO ----------
ESC.gcubierta = {
  fondo: 'cubierta', piso: 170, inicio: 60, musica: 'historieta',
  actores: () => [{ id: 'nico', x: 150, dir: -1 }, { id: 'caro', x: 180, dir: -1 }, { id: 'chip', x: 215, dir: -1 },
                  { id: 'mia', x: 248, dir: -1 }, { id: 'iony', x: 272, dir: -1 }, { id: 'coco', x: 87, y: 23, capa: 1 }],
  entrar: function* () {
    if (F('intro5')) { yield IR('gpuerto', 30); return; }
    yield ESPERA(0.5);
    yield D('caro', 'contento', '¡Los cuatro fragmentos apuntan para arriba! La próxima isla... ¡está flotando entre las nubes!');
    yield D('mia', 'riendo', '¡Es la Isla de los Globos! Dicen que todos ahí andan en globo aerostático.');
    yield D('nico', 'riendo', '¿Y cómo subimos el barco hasta allá arriba?');
    yield D('iony', 'contento', '¡Con un globo gigante atado al mástil! Ya lo tengo pensado.');
    yield D('chip', 'sorprendido', '¿Volar? ¿Nosotros? Uy... yo prefiero el agua.');
    setF('intro5');
    yield CARTEL('El Estrella del Mar sube hasta la Isla de los Globos...', 2.8);
    yield VIDEO('llegada_globos');
    yield IR('gpuerto', 30);
  },
};

// ---------- EL PUERTO: el Gran Premio ----------
ESC.gpuerto = {
  fondo: 'g_puerto', piso: 148, inicio: 30, xmin: 12, musica: () => F('fin5') ? 'fiesta' : 'globos',
  salidas: { der: { a: 'gtaller', x: 30, si: () => F('puerto5'), no: 'Primero quiero ver qué pasa en el puerto.' } },
  actores: () => {
    const L = [{ id: 'mamaiz', x: 150, dir: -1 }, { id: 'sandia', x: 196, dir: -1 }, { id: 'pescado', x: 248, dir: -1, y: 1, anim: ganadas() >= 2 ? 'contento' : 'q' }];
    if (F('puerto5')) L.push({ id: 'bombo', x: 92, dir: 1, y: 1, anim: bomboAnim() });
    if (F('puerto5')) L.push({ id: 'inflon', x: 176, dir: -1, y: 74, anim: F('fin5') ? 'contento' : 'enojado' });
    return L;
  },
  update: flotar,
  dibujarFondo() {
    dibujarImg5('globo_sandia', 214, piso() - 10);
    dibujarImg5('globo_mamaiz', 170, piso() - 12);
  },
  dibujarFrente() { decoBombo(ACT.bombo); },
  entrar: function* () {
    if (E.f.vuelta) { const v = E.f.vuelta; E.f.vuelta = null; guardarAv(); yield* despuesDeCarrera(v); return; }
    if (F('puerto5')) return;
    yield* llegadaPuerto();
  },
  cosas: [
    { id: 'bombo', act: 'bombo', n: 'Bombo', y: 92, si: () => F('puerto5'), a: function* () { yield* hablarBombo(); } },
    { id: 'mamaiz', act: 'mamaiz', n: 'Mamá Iz', y: 104, a: function* () { yield* hablarMamaIz(); } },
    { id: 'sandia', act: 'sandia', n: 'Mellizas Sandía', y: 114, a: function* () { yield* hablarSandia(); } },
    { id: 'pescado', act: 'pescado', n: 'Pescado Rabioso', y: 90, a: function* () { yield* hablarPescado(); } },
    { id: 'inflon', act: 'inflon', n: 'Inflón', y: 30, si: () => F('puerto5'), a: function* () { yield* hablarInflon(); } },
    { id: 'bote', n: 'Barco', x: 24, y: 120, a: function* () { yield IR('gcamarote', 92); } },
  ],
};
function* llegadaPuerto() {
  yield ESPERA(0.4);
  yield D('cata', 'sorprendido', '¡Cuántos globos! Y banderines por todos lados... ¡parece una fiesta!');
  yield CAMINA('cata', 118, 60);
  const m = ACT.mamaiz; if (m) m.anim = 'habla';
  yield D('mamaiz', 'riendo', '¡Hola, marineras! ¿Vienen a correr el Gran Premio de los Globos?');
  yield D('cata', 'sorprendido', '¿El Gran Premio? ¿De qué?');
  yield D('mamaiz', 'contento', '¡La carrera más importante de la isla! Y el que gana la final se lleva esta copa...');
  if (m) m.anim = 'copa';
  mostrarCopa(); yield ESPERA(1.4);
  yield D('cata', 'sorprendido', '¡Miren! ¡La copa tiene un fragmento de la brújula incrustado!');
  yield D('cata', 'riendo', '¡Ahí está la pieza que necesitamos! ¡Tenemos que participar!');
  if (m) m.anim = 'q';
  yield D('mamaiz', 'triste', 'Ay... pero para correr hace falta un globo. Y queda uno solo. El que nadie quiere...');
  ACT.bombo = mkAct({ id: 'bombo', x: -30, dir: 1, y: 1, anim: 'e1' });
  yield CAMINA('bombo', 92, 30); ACT.bombo.anim = 'e1';
  yield BD('triste', 'Hola... Soy Bombo. Ya sé, ya sé: estoy lleno de parches.');
  const s = ACT.sandia; if (s) s.anim = 'riendo';
  yield D('sandia', 'riendo', '¡Ja, ja! ¡Ese globo emparchado no llega ni a la esquina!');
  if (s) s.anim = 'q';
  ACT.inflon = mkAct({ id: 'inflon', x: 360, dir: -1, y: 74, anim: 'enojado' });
  yield CAMINA('inflon', 176, 90); ACT.inflon.anim = 'enojado';
  yield D('inflon', 'enojado', '¿Otra vez el globo pinchado? Yo gano el Gran Premio todos los años. ¡Nadie me gana!');
  yield BD('triste', 'Es verdad... siempre salgo último.');
  yield D('cata', 'contento', 'Bombo, mirame. Vos y yo vamos a ganar.');
  yield BD('sorprendido', '¿De verdad? ¿Me eligen a mí?');
  yield BD('contento', '¡Gracias, Cata! ¡Voy a dar todo!');
  yield D('mamaiz', 'contento', 'La primera carrera es un duelo contra las Mellizas Sandía. ¡Cuando estén listas, hablen con Bombo!');
  setF('puerto5');
  yield D('narrador', '', 'Hablá con Bombo para correr. Caro maneja el timón y vos el fuego: gatillo derecho para acelerar, izquierdo para frenar. Cada carrera ganada es una mejora en el taller de Iony, a la derecha.');
}
function* hablarBombo() {
  if (F('fin5')) { yield BD('contento', '¡Somos campeones, Cata! Y con Inflón somos amigos otra vez. ¡Gracias!'); return; }
  if (mejoras() < ganadas() && mejoras() < 4) {
    yield BD('contento', '¡Ganamos! Antes de la próxima, ¿me llevás al taller de Iony? ¡Me tiene una sorpresa!');
    return;
  }
  const n = ganadas(), pista = ORDEN_GLOBO[n];
  yield BD('contento', n === 4 ? '¡Es la final contra Inflón! ¿Estás lista?' : n === 3 ? 'Ahora corremos contra las tres juntas. ¡Hay que llegar entre las dos primeras!' : `Ahora nos toca contra ${RIVAL_DE[n]}. ¿Vamos?`);
  const r = yield ELIGE(['¡Vamos a correr!', 'Todavía no']);
  if (r !== 0) { yield BD('contento', '¡Te espero acá!'); return; }
  if (n === 0 && !F('despego5')) { setF('despego5'); yield VIDEO('bombo_despega'); }
  if (n === 4 && !F('largada5')) { setF('largada5'); yield VIDEO('largada_final'); }
  go('globos', { pista, etapa: etapaBombo(), historia: true }); yield ESPERA(1);
}
function* hablarMamaIz() {
  const m = ACT.mamaiz;
  if (F('fin5')) { if (m) m.anim = 'riendo'; yield D('mamaiz', 'riendo', '¡Qué Gran Premio! El mejor de la historia de la isla.'); if (m) m.anim = 'q'; return; }
  if (!F('puerto5')) return;
  if (ganadas() < 2) { yield D('mamaiz', 'contento', 'Yo también corro, ¿eh? Con mi globo amarillo. ¡Pero soy medio torpe para doblar!'); return; }
  if (ganadas() === 2) { yield D('mamaiz', 'riendo', '¡Ahora me toca a mí! No me tengan piedad, ¿eh? Ja, ja.'); return; }
  yield D('mamaiz', 'contento', '¡Qué bien que vuela Bombo! Hacía años que no lo veía tan contento.');
}
function* hablarSandia() {
  const s = ACT.sandia;
  if (ganadas() === 0) { if (s) s.anim = 'riendo'; yield D('sandia', 'riendo', '¡Somos las más rápidas en las rectas! ¡Ese globo emparchado no tiene chance!'); if (s) s.anim = 'q'; return; }
  if (ganadas() < 4) { yield D('sandia', 'enojado', 'Hmpf. Fue suerte. En la carrera de todos juntos nos vamos a vengar.'); return; }
  if (s) s.anim = 'aplauden';
  yield D('sandia', 'riendo', '¡Bueno, está bien! ¡Bombo vuela bárbaro! ¡Les hacemos barra!');
  if (s) s.anim = 'q';
}
function* hablarPescado() {
  if (ganadas() < 2) { yield D('pescado', 'enojado', 'Yo soy lento... pero nunca, nunca me equivoco en una curva. Hmpf.'); return; }
  yield D('pescado', 'contento', 'Me ganaste bien, marinera. Respeto. Mucho respeto.');
}
function* hablarInflon() {
  if (F('fin5')) { yield D('inflon', 'contento', '¡El año que viene corremos juntos con Bombo, como antes!'); return; }
  yield D('inflon', 'enojado', ganadas() >= 4 ? '¿Llegaron a la final? Ja. Igual no me van a ganar. ¡Soplo más fuerte que nadie!' : 'Hmpf. Ese globo pinchado no va a llegar a la final. Ya van a ver.');
}

// ---------- Lo que pasa al volver de cada carrera ----------
function* despuesDeCarrera(v) {
  yield ESPERA(0.3);
  const i = ORDEN_GLOBO.indexOf(v.pista);
  if (!v.gano) {
    yield BD('triste', 'Perdón, Cata... esta vez no pudimos.');
    yield D('cata', 'contento', '¡No pasa nada, Bombo! Probamos otra vez cuando quieras.');
    return;
  }
  if (i < 0 || F('premio5_' + i)) { yield BD('contento', '¡Qué lindo volar con vos, Cata!'); return; }
  setF('premio5_' + i);
  if (i === 0) {
    yield D('sandia', 'enojado', '¡No vale! ¡Fue pura suerte!');
    yield BD('contento', '¡Ganamos! ¡Es la primera vez en mi vida que no salgo último!');
    yield D('mamaiz', 'riendo', '¡Qué carrera! Tomá, Cata: para una aviadora de verdad hacen falta antiparras.');
    ganarAcc('antiparras'); yield PREMIO('antiparras', true);
  } else if (i === 1) {
    yield D('pescado', 'triste', 'Nunca me equivoco... pero hoy me ganaron igual. Snif.');
    yield D('cata', 'contento', '¡Corriste muy bien, Pescado!');
    yield D('pescado', 'contento', 'Gracias. Tomá, para la canasta de tu globo. La hice yo.');
    DECOS().push('flores'); guardarAv(); yield PREMIO('flores');
  } else if (i === 2) {
    yield D('mamaiz', 'riendo', '¡Ay, me ganaron! ¡Y yo que doblé para el otro lado! Ja, ja, ja.');
    yield D('mamaiz', 'contento', 'Estos aritos de globito eran míos de chiquita. Ahora son tuyos.');
    ganarAcc('globitos'); yield PREMIO('globitos', true);
  } else if (i === 3) {
    const s = ACT.sandia; if (s) s.anim = 'aplauden';
    yield D('sandia', 'riendo', '¡Llegaron a la final! ¡Bueno, bueno... Bombo vuela bárbaro!');
    if (s) s.anim = 'q';
    yield D('mamaiz', 'contento', '¡Para la final, la canasta tiene que estar de fiesta!');
    DECOS().push('banderines'); guardarAv(); yield PREMIO('banderines');
    yield D('inflon', 'enojado', '¿La final? ¿Contra el globo pinchado? Ja. Van a ver lo que es soplar de verdad.');
  } else if (i === 4) { yield* finalCap5(); return; }
  if (i < 4) yield BD('contento', '¡Vamos al taller de Iony! ¡A ver qué me pone!');
}

// ---------- EL TALLER DE IONY ----------
ESC.gtaller = {
  fondo: 'g_taller', piso: 166, inicio: 30, musica: 'historieta',
  salidas: { izq: { a: 'gpuerto', x: 300, dir: -1 } },
  actores: () => [{ id: 'iony', x: 136, dir: 1 }, { id: 'bombo', x: 200, dir: -1, y: 1, anim: bomboAnim() }],
  update: flotar,
  dibujarFrente() { decoBombo(ACT.bombo); },
  entrar: function* () {
    if (mejoras() < ganadas() && mejoras() < 4) { yield* ponerMejora(); return; }
    if (F('taller5')) return;
    setF('taller5'); yield ESPERA(0.3);
    yield D('iony', 'contento', '¡Bienvenida a mi taller! Cada vez que ganen, traigan a Bombo y le pongo una mejora.');
    yield D('iony', 'riendo', '¡Y acá también está el garage! Hablá con Bombo y lo pintás del color que quieras: el globo, la canasta, ¡y hasta stickers!');
  },
  cosas: [
    { id: 'iony', act: 'iony', n: 'Iony', y: 126, a: function* () {
        if (mejoras() >= 4) { yield D('iony', 'riendo', '¡Bombo está mejor que nuevo! No le puedo poner nada más.'); return; }
        yield D('iony', 'contento', mejoras() < ganadas() ? '¡A ver, a ver! ¡Traé a Bombo que le pongo la mejora!' : `Ganen la próxima y le pongo ${MEJORA[mejoras()][0]}.`);
      } },
    { id: 'bombo', act: 'bombo', n: 'Pintar a Bombo', y: 112, a: function* () {
        yield BD('contento', '¡Vamos al garage! ¿De qué color me pintás hoy?');
        go('garage'); yield ESPERA(1);
      } },
  ],
};
function* ponerMejora() {
  const k = mejoras(), [que, efectoTxt] = MEJORA[k];
  yield ESPERA(0.3);
  yield D('iony', 'riendo', `¡Ganaron! Lo prometido: ¡a Bombo le toca ${que}!`);
  yield CAMINA('iony', 176, 60);
  for (let i = 0; i < 4; i++) { noise(now(), 0.08, 0.06, 2500); tone(500 + i * 120, now(), 0.06, 'square', 0.05); yield ESPERA(0.25); }
  E.f.mejoras = k + 1; guardarAv();
  if (ACT.bombo) ACT.bombo.anim = bomboAnim();
  fxMejora(200); SFX.victoria(); yield ESPERA(1);
  yield D('iony', 'contento', efectoTxt);
  yield BD('contento', ['¡Siento el fuego bien fuerte! ¡Fuuush!', '¡Miren! ¡Ya no tengo ni un parche!', '¡Puedo doblar como un pájaro!', '¡Estoy listo para Inflón!'][k]);
  if (k === 1) yield* secretoBombo();
  yield CAMINA('iony', 136, 60);
  if (k < 3) yield D('narrador', '', `Próxima carrera: contra ${RIVAL_DE[k + 1]}. Hablá con Bombo en el puerto.`);
  else yield D('narrador', '', '¡Llegó la final contra Inflón! Hablá con Bombo en el puerto.');
}
function* secretoBombo() {
  yield D('cata', 'contento', 'Bombo... ¿por qué Inflón te dice "el globo pinchado"?');
  yield BD('triste', 'Porque antes él y yo éramos compañeros. Corríamos juntos y ganamos el Gran Premio.');
  yield BD('triste', 'Pero un día me pinché con una rama... e Inflón me dejó tirado. Dijo que ya no le servía.');
  yield D('cata', 'triste', 'Ay, Bombo... qué feo eso.');
  yield D('cata', 'contento', 'Pero mirate ahora: sin un solo parche. ¡Vamos a demostrarle lo que valés!');
  yield BD('contento', '¡Sí! ¡Gracias, Cata!');
}
function* elegirDeco() {
  const L = DECOS(), ops = L.map(d => ITEMS[d].n).concat(['Nada', 'Dejarla como está']);
  yield D('cata', 'riendo', '¿Qué le cuelgo a la canasta de Bombo?');
  const r = yield ELIGE(ops);
  if (r < L.length) { E.f.deco = L[r]; guardarAv(); SFX.gorro(); yield BD('contento', '¡Qué lindo! ¡Soy el globo más fachero de la isla!'); }
  else if (r === L.length) { E.f.deco = null; guardarAv(); }
}

// ---------- CAMAROTE (vestidor) ----------
ESC.gcamarote = {
  fondo: 'camarote', piso: 168, inicio: 92, xmin: 8, xmax: 312, adentro: true, musica: 'historieta',
  cosas: [
    { id: 'escalera', n: 'Escalera', x: 86, y: 108, a: function* () { yield IR('gpuerto', 30); } },
    { id: 'baul', n: 'Baúl', x: 158, y: 134, a: ['Ropa, ropa y más ropa. ¿Habrá algo para aviadoras?'] },
    { id: 'espejo', n: 'Espejo', x: 302, y: 110, a: function* () { yield D('cata', 'riendo', '¡A ver qué me pongo hoy!'); go('vestidor'); yield ESPERA(1); } },
  ],
};

// ---------- LA FINAL ----------
function* finalCap5() {
  setF('fin5');
  const inf = ACT.inflon; if (inf) inf.anim = 'enojado';
  yield D('inflon', 'enojado', '¿Me... me ganaron? ¿A mí? ¿El globo pinchado me ganó?');
  yield BD('contento', 'Ya no estoy pinchado, Inflón. Cata y Caro creyeron en mí.');
  if (inf) { inf.anim = 'contento'; yield CAMINA('inflon', 140, 40); inf.anim = 'contento'; }
  yield D('inflon', 'contento', 'Bombo... perdoname. Te dejé solo cuando más me necesitabas. Fui un mal amigo.');
  yield BD('contento', 'Ya está, Inflón. Te perdono. ¿Amigos otra vez?');
  yield D('inflon', 'contento', '¡Amigos! Y esta copa es de ustedes. Se la ganaron.');
  yield VIDEO('bombo_copa');
  dar('trofeo'); yield PREMIO('trofeo');
  yield D('cata', 'riendo', '¡Y adentro tiene el quinto fragmento de la brújula!');
  sacar('brujula4'); dar('brujula5'); yield PREMIO('brujula5');
  yield D('mamaiz', 'riendo', '¡Esto se festeja! ¡Lucecitas para la canasta del campeón!');
  DECOS().push('lucecitas'); E.f.deco = 'lucecitas'; guardarAv(); yield PREMIO('lucecitas');
  const s = ACT.sandia; if (s) s.anim = 'aplauden';
  yield D('sandia', 'riendo', '¡Bombo! ¡Bombo! ¡Bombo!');
  yield D('nico', 'riendo', '¡Esto se festeja con una torta con forma de globo!');
  yield CARTEL('Fin del Capítulo 5', 3);
  yield CARTEL(`Ropa encontrada: ${E.acc.length} de ${TOTAL_ROPA}. ¡Probátela en el espejo del barco!`, 4);
  E.esc = 'gcamarote'; E.x = 150; guardarAv();
  go('avMapa');
}

// ---------- Melodías ----------
const CAP5_TOCAR = (m) => {
  if (m === 'viento' && E.esc === 'gpuerto') return decir('¡Fiuuu! Los banderines se vuelan todos. Pero para ganar hay que correr, no soplar.');
  if (m === 'luz' && E.esc === 'gtaller') return (function* () { fxLuz(); yield ESPERA(0.5); yield D('iony', 'riendo', '¡Gracias, Cata! Ahora veo bien los tornillos.'); })();
  if (m === 'cuna' && E.esc === 'gpuerto' && !F('fin5')) return (function* () { yield D('inflon', 'enojado', '¿Una canción de cuna? ¡Ja! Yo no me duermo nunca. ¡Bostezo! Digo... ¡no!'); })();
  return null;
};

// ---------- Pistas de Coco ----------
const CAP5_PISTA = () => {
  if (!F('puerto5')) return { k: 'puerto', esc: 'gpuerto', p: ['¡Cra! ¡Hay una fiesta en el puerto! Andá a ver.'] };
  if (F('fin5')) return null;
  if (mejoras() < ganadas() && mejoras() < 4) return { k: 'taller' + mejoras(), esc: 'gtaller', p: ['¡Cra! ¡Ganaron! Llevá a Bombo al taller de Iony, a la derecha del puerto.'] };
  const n = ganadas();
  return { k: 'carrera' + n, esc: 'gpuerto', p: [`¡Cra! Hablá con Bombo para correr contra ${RIVAL_DE[n]}.`,
    '¡Cra! Mirá la línea: verde, fuego (gatillo derecho). Rojo, frená (gatillo izquierdo). Amarillo, soltá.',
    '¡Cra! Si te pasás de largo en una curva, soltá el fuego un poquito antes. ¡Y agarrá los brillitos para el turbo!'] };
};
const CAP5_LIBRETA = () => [
  [F('puerto5'), 'Averiguar qué fiesta hay en el puerto'],
  F('puerto5') ? [ganadas() >= 1, 'Ganarles a las Mellizas Sandía'] : null,
  ganadas() >= 1 ? [ganadas() >= 2, 'Ganarle a Pescado Rabioso'] : null,
  ganadas() >= 2 ? [ganadas() >= 3, 'Ganarle a Mamá Iz'] : null,
  ganadas() >= 3 ? [ganadas() >= 4, 'Llegar entre las 2 primeras contra las tres'] : null,
  ganadas() >= 4 ? [F('fin5'), 'Ganarle la final a Inflón'] : null,
  F('puerto5') ? [mejoras() >= Math.min(4, ganadas()), `Mejoras de Bombo (${mejoras()}/4)`] : null,
];

CAPS[5] = { PISTA: CAP5_PISTA, TOCAR: CAP5_TOCAR, TRIPU_NO: null, LIBRETA: CAP5_LIBRETA, LUGARES: [], MAPA: 'c5_mapa', TOTAL: 18,
  LLAMAR: {
    iony: () => E.esc === 'gpuerto' ? (function* () { yield LLAMA('iony'); yield D('iony', 'contento', 'Mi taller está a la derecha del puerto. ¡Ahí arreglo a Bombo!'); yield SEVA('iony'); })() : null,
    caro: () => E.esc === 'gpuerto' && F('puerto5') ? (function* () { yield LLAMA('caro'); yield D('caro', 'riendo', '¡Yo manejo el timón! Vos encargate del fuego, Cata.'); yield SEVA('caro'); })() : null,
    mia: () => E.esc === 'gpuerto' ? (function* () { yield LLAMA('mia'); yield D('mia', 'contento', 'Pescado Rabioso dice que es gruñón, pero en el fondo es un amor. Me lo dijo una gaviota.'); yield SEVA('mia'); })() : null,
  },
};

// ---------- EL GARAGE DE BOMBO: Cata elige el color del globo, de la canasta, los stickers y el adorno ----------
const COLORES_GLOBO = [['Arcoíris', null], ['Rosa', 0.93], ['Violeta', 0.78], ['Celeste', 0.56], ['Verde', 0.36], ['Amarillo', 0.14], ['Naranja', 0.07], ['Rojo', 0.0]];
const COLORES_CANASTA = [['Mimbre', null], ['Rosa', 0.93], ['Celeste', 0.56], ['Lila', 0.78], ['Verde', 0.36], ['Blanca', 'blanco']];
const STICKERS = ['Ninguno', 'Corazones', 'Estrellas', 'Los dos'];
function gustoBombo() { return (E && E.f && E.f.bombo) || { globo: 0, canasta: 0, stickers: 0 }; }
const cacheBombo = {};
// pinta una imagen de Bombo (hoja de cuadros de ancho fw) con los colores que eligió Cata
function bomboTenido(nombre, fw, arriba) {   // arriba: visto desde arriba (no se ve la canasta)
  const im = IMG[nombre]; if (!im) return null;
  const g = gustoBombo(), key = nombre + '|' + g.globo + '|' + g.canasta + '|' + g.stickers;
  if (cacheBombo[key]) return cacheBombo[key];
  const hG = COLORES_GLOBO[g.globo][1], hC = COLORES_CANASTA[g.canasta][1];
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  fw = fw || im.width; const nF = Math.max(1, Math.round(im.width / fw));
  let d; try { d = x.getImageData(0, 0, c.width, c.height); } catch (e) { return (cacheBombo[key] = c); }
  let p = d.data;
  for (let f = 0; f < nF; f++) {
    // caja de este cuadro: dónde empieza la canasta (el último cuarto)
    let y0 = 1e9, y1 = -1, x0 = 1e9, x1 = -1;
    for (let y = 0; y < c.height; y++) for (let xx = f * fw; xx < Math.min(c.width, (f + 1) * fw); xx++) if (p[(y * c.width + xx) * 4 + 3]) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); }
    if (y1 < 0) continue;
    const corte = arriba ? y1 + 1 : y0 + (y1 - y0) * 0.74;
    for (let y = y0; y <= y1; y++) for (let xx = x0; xx <= x1; xx++) {
      const o = (y * c.width + xx) * 4; if (!p[o + 3]) continue;
      const [h, s, v] = rgb2hsv(p[o], p[o + 1], p[o + 2]);
      let nh = null, ns = s, nv = v;
      if (y < corte && hG !== null) { if (v > 0.25 && !(s < 0.12 && v > 0.88)) { nh = hG; ns = Math.min(1, s * 0.55 + 0.38); nv = Math.min(1, v * 1.05); } }
      else if (y >= corte && hC !== null) {
        if (h > 0.02 && h < 0.16 && s > 0.2 && v > 0.2) {
          if (hC === 'blanco') { nh = 0.1; ns = s * 0.15; nv = Math.min(1, v * 1.35 + 0.1); } else { nh = hC; ns = Math.min(1, s * 0.8 + 0.15); nv = Math.min(1, v * 1.15); }
        }
      }
      if (nh !== null) { const [R, G, B] = hsv2rgb(nh, ns, nv); p[o] = R; p[o + 1] = G; p[o + 2] = B; }
    }
    x.putImageData(d, 0, 0);
    // stickers sobre la tela del globo
    if (g.stickers) {
      const w = x1 - x0, hh = corte - y0, cx = x0 + w / 2;
      const pos = arriba ? [[cx - w * 0.22, y0 + hh * 0.35, 0], [cx + w * 0.22, y0 + hh * 0.45, 1]] : [[cx - w * 0.34, y0 + hh * 0.5, 0], [cx + w * 0.34, y0 + hh * 0.56, 1], [cx, y0 + hh * 0.12, 2]];
      for (const [sx, sy, i] of pos) {
        const tipo = g.stickers === 1 ? 'c' : g.stickers === 2 ? 'e' : (i % 2 ? 'e' : 'c');
        stickerPix(x, Math.round(sx), Math.round(sy), Math.max(1, Math.round(w / 30)), tipo);
      }
    }
    d = x.getImageData(0, 0, c.width, c.height); p = d.data;
  }
  return (cacheBombo[key] = c);
}
function stickerPix(g, x, y, k, tipo) {   // corazón o estrella de 5x5 pixeles con borde blanco
  const M = tipo === 'c' ? ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..'] : ['..X..', '.XXX.', 'XXXXX', '.XXX.', 'X...X'];
  g.fillStyle = '#ffffff';
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (M[j][i] === 'X') g.fillRect(x + (i - 2.5) * k - 1, y + (j - 2.5) * k - 1, k + 2, k + 2);
  g.fillStyle = tipo === 'c' ? '#ff4d6d' : '#ffd23f';
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (M[j][i] === 'X') g.fillRect(x + (i - 2.5) * k, y + (j - 2.5) * k, k, k);
}
// las imágenes "pintadas" se piden por nombre, como cualquier otra
Object.defineProperty(IMG, 'c5_bombo_lado_t', { get() { return bomboTenido('c5_bombo_lado', 38); }, configurable: true });
for (let k = 1; k <= 5; k++) Object.defineProperty(IMG, 'c5_bombo' + k + '_t', { get() { return E ? bomboTenido('c5_bombo' + k, 0, true) : IMG['c5_bombo' + k]; }, configurable: true });
for (const q of ['bombo', 'bombop']) for (const cara of ['contento', 'triste', 'sorprendido'])
  Object.defineProperty(IMG, 'cara_' + q + 't_' + cara, { get() { return bomboTenido('cara_' + q + '_' + cara); }, configurable: true });
SPR.bombo.img = 'c5_bombo_lado_t';
Object.assign(NOMBRES, { bombot: 'Bombo', bombopt: 'Bombo' }); Object.assign(VOZ, { bombot: 440, bombopt: 440 });

SCENES.garage = {
  enter() { this.f = 0; this.t = 0; playSong('musical'); if (!E.f.bombo) E.f.bombo = { globo: 0, canasta: 0, stickers: 0 }; },
  filas() {
    const g = E.f.bombo, decos = DECOS();
    const R = [{ k: 'globo', n: 'Globo', ops: COLORES_GLOBO.map(c => c[0]) }, { k: 'canasta', n: 'Canasta', ops: COLORES_CANASTA.map(c => c[0]) }, { k: 'stickers', n: 'Stickers', ops: STICKERS }];
    if (decos.length) R.push({ k: 'deco', n: 'Adorno', ops: ['Nada'].concat(decos.map(d => ITEMS[d].n.split(' de ')[0])), vals: [null].concat(decos) });
    R.push({ k: 'listo', n: 'Listo', ops: [] });
    return R;
  },
  valor(r) { if (r.k === 'deco') return Math.max(0, r.vals.indexOf(E.f.deco || null)); return E.f.bombo[r.k] || 0; },
  update(dt) {
    this.t += dt; const R = this.filas(), r = R[this.f];
    if (inp.p.up) { this.f = (this.f + R.length - 1) % R.length; SFX.move(); }
    if (inp.p.down) { this.f = (this.f + 1) % R.length; SFX.move(); }
    if (r.ops.length && (inp.p.left || inp.p.right)) {
      const v = (this.valor(r) + (inp.p.right ? 1 : r.ops.length - 1)) % r.ops.length;
      if (r.k === 'deco') E.f.deco = r.vals[v]; else E.f.bombo[r.k] = v;
      SFX.blip(); guardarAv();
    }
    if ((inp.p.a && r.k === 'listo') || inp.p.b) { SFX.ok(); guardarAv(); E.esc = 'gtaller'; E.x = 170; go('aventura'); }
  },
  draw() {
    if (IMG.fondo_g_taller) ctx.drawImage(IMG.fondo_g_taller, 0, 0);
    ctx.fillStyle = 'rgba(30,18,8,0.55)'; ctx.fillRect(0, 0, W, H);
    drawTextCenter('El garage de Bombo', 160, 6, '#ffd23f', 1, '#28180f');
    const R = this.filas();
    panel(6, 20, 188, 16 + R.length * 16, 'rgba(40,24,15,0.9)', '#ffd23f');
    R.forEach((r, i) => {
      const y = 28 + i * 16, sel = i === this.f;
      if (sel) { ctx.fillStyle = 'rgba(255,210,63,0.25)'; ctx.fillRect(9, y - 3, 182, 14); }
      drawText(r.n, 13, y, sel ? '#ffd23f' : '#fff');
      if (r.ops.length) {
        const v = this.valor(r), txt = r.ops[v];
        const hue = r.k === 'globo' ? COLORES_GLOBO[v][1] : r.k === 'canasta' ? COLORES_CANASTA[v][1] : undefined;
        if (hue !== undefined) { ctx.fillStyle = '#28180f'; ctx.fillRect(72, y - 1, 10, 10); ctx.fillStyle = hue === null ? (r.k === 'globo' ? '#ff8c3f' : '#b08050') : hue === 'blanco' ? '#f4f0e6' : 'rgb(' + hsv2rgb(hue, 0.6, 0.95).join(',') + ')'; ctx.fillRect(73, y, 8, 8);
          if (hue === null && r.k === 'globo') { ['#ff4d6d', '#ffd23f', '#4cc96b', '#3fa2ff'].forEach((c, j) => { ctx.fillStyle = c; ctx.fillRect(73 + j * 2, y, 2, 8); }); } }
        drawText((sel ? '<' : ' ') + txt + (sel ? '>' : ''), 85, y, '#fff');
      }
    });
    drawText('Arriba/abajo: elegir', 10, 30 + R.length * 16 + 12, '#c8a070');
    drawText('Izq/der: cambiar', 10, 30 + R.length * 16 + 22, '#c8a070');
    // Bombo grande, con lo que eligió
    const im = bomboTenido('c5_bombo_lado', 38); if (im) {
      const fw = 38, f = etapaBombo() - 1, k = 2, bob = Math.sin(this.t * 2) * 2;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(im, f * fw, 0, fw, im.height, 262 - fw * k / 2, 172 - im.height * k + bob, fw * k, im.height * k);
      if (E.f.deco) dibujarIcono(E.f.deco, 250, Math.round(150 + bob), 2);
    }
  },
};
