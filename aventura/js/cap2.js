'use strict';
/* =====================================================================
   CAPÍTULO 2: LA ISLA DE HELADO
   ===================================================================== */
const dice = (q, c, t) => (function* () { yield D(q, c, t); })();
const rescatados = () => ['p1', 'p2', 'p3'].filter(k => F(k)).length;
const entregados = () => E.f.entregados || 0;
function notaFlota(k, x, y) { tocarNota(k); efecto({ dur: 1.3, draw() { ctx.globalAlpha = Math.max(0, 1 - this.t / 1.3); dibujarNota(k, x - 6, y - this.t * 16); ctx.globalAlpha = 1; } }); }
function iconoGrande(id, x, y, k = 2) { dibujarIcono(id, x, y, k); }
function bloqueHielo(x, y, w, h) {
  ctx.fillStyle = 'rgba(170,225,255,0.55)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(x + 2, y + 2, w - 4, 2); ctx.fillRect(x + 2, y + 2, 2, h - 6);
  ctx.strokeStyle = 'rgba(80,140,200,0.9)'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function pinguDibujo(x, y, bufanda, k = 1) {
  ctx.drawImage(IMG.pinguinito, 0, 0, 12, 13, Math.round(x), Math.round(y), 12 * k, 13 * k);
  if (bufanda) { ctx.fillStyle = bufanda; ctx.fillRect(Math.round(x) + 2 * k, Math.round(y) + 7 * k, 8 * k, 2 * k); }
}

// ---------- Respuestas para Glaciar ----------
const INSULTOS = { gol: '¡Soy tan grande que tapo el sol!', arana: '¡Cuando camino tiembla la montaña!',
                   pescado: '¡Nadie aguanta mi aliento helado!', llueve: '¡Soy el rey del hielo y de la nieve!' };
const RESPUESTAS = { gol: '¡Y yo tan rápida que te meto un gol!', arana: '¡Y tus ronquidos asustan a una araña!',
                     pescado: '¡Porque comés helado de pescado!', llueve: '¡Un rey que se derrite cuando llueve!' };
function* aprenderRima(k) {
  if (E.rimas.includes(k)) return;
  E.rimas.push(k); guardarAv(); SFX.gorro();
  yield D('narrador', '', `Aprendiste una respuesta para Glaciar: "${RESPUESTAS[k]}" (${E.rimas.length} de 4)`);
}
function* duelo() {
  yield D('glaciar', 'enojado', '¡Duelo de rimas! Yo digo una y vos me contestás. Si me ganás 3 seguidas, te dejo pasar.');
  const orden = Object.keys(INSULTOS).sort(() => Math.random() - 0.5);
  let seguidas = 0, i = 0;
  while (seguidas < 3) {
    const k = orden[i % 4]; i++;
    ACT.glaciar.anim = 'enojado';
    yield D('glaciar', 'enojado', INSULTOS[k]);
    const ops = E.rimas.map(r => RESPUESTAS[r]).concat(['¿Ah, sí? ¡Y vos... también!']);
    const keys = E.rimas.slice().concat([null]);
    const elec = yield ELIGE(ops);
    yield D('cata', 'contento', ops[elec]);
    if (keys[elec] === k) {
      seguidas++;
      yield D('glaciar', 'sorprendido', ['¡Grrr! Buena esa.', '¡¿Qué?! ¡No puede ser!', '¡Uy! Esa me dolió.'][seguidas - 1] || '¡Grrr!');
    } else {
      ACT.glaciar.anim = 'riendo';
      yield D('glaciar', 'riendo', '¡Ja, ja! ¡Eso no rima ni con hielo! ¡Perdiste!');
      ACT.glaciar.anim = 'enojado';
      yield D('cata', 'triste', E.rimas.length < 4 ? 'Necesito aprender mejores respuestas por la isla.' : 'Uy, me equivoqué. ¡La próxima le gano!');
      return;
    }
  }
  setF('duelo');
  ACT.glaciar.anim = 'riendo';
  yield D('glaciar', 'riendo', '¡Ja, ja, ja! ¡Me ganaste! Hace mil años que no me reía tanto.');
  yield D('glaciar', 'contento', 'Está bien, marinera. Pasá al molino grande.');
  ACT.glaciar.anim = 'feliz';
  yield CAMINA('glaciar', 282, 50);
}

// ---------- PRÓLOGO EN EL BARCO ----------
ESC.hcubierta = {
  fondo: 'cubierta', piso: 170, inicio: 60, sinFila: true, musica: 'historieta',
  actores: () => [{ id: 'nico', x: 150, dir: -1 }, { id: 'caro', x: 180, dir: -1 }, { id: 'chip', x: 215, dir: -1 },
                  { id: 'mia', x: 248, dir: -1 }, { id: 'iony', x: 272, dir: -1 }, { id: 'coco', x: 87, y: 23, capa: 1 }],
  entrar: function* () {
    if (F('intro2')) { yield IR('hplaya', 40); return; }
    yield ESPERA(0.5);
    yield D('nico', 'triste', '¡Qué calor! Se me derrite hasta el gorro de cocinero.');
    ACT.chip.anim = 'esp';
    yield D('chip', 'triste', '¿Alguien tiene un helado? ¿Uno chiquito? ¿Uno gigante?');
    yield D('cata', 'sorprendido', '¡Miren! ¡El fragmento de la brújula está brillando!');
    yield D('caro', 'contento', 'La luz apunta a la Isla de Helado. ¡Ya la dibujé en el mapa!');
    dar('mapa2'); yield PREMIO('mapa2');
    yield D('caro', 'contento', 'Y te presto mi libreta: ahí anoto lo que falta hacer.');
    dar('libreta'); yield PREMIO('libreta');
    yield D('narrador', '', 'El mapa y la libreta están en la mochila (botón B). Con el mapa podés viajar a los lugares que ya conocés.');
    yield D('chip', 'riendo', '¡Isla de Helado! ¡Por fin!');
    setF('intro2');
    yield CARTEL('El Estrella del Mar navega hacia la Isla de Helado...', 2.8);
    yield VIDEO('llegada_helado');
    yield IR('hplaya', 40);
  },
  cosas: [],
};

// ---------- PLAYA DERRETIDA ----------
function* entregar() {
  const lista = E.pingus.slice();
  if (!lista.length || !ACT.pinwi) return;
  for (const id of lista) {
    const a = ACT[id];
    if (a) { a.sigue = false; yield CAMINA(id, ACT.pinwi.x - 12, 90); delete ACT[id]; }
    E.pingus = E.pingus.filter(x => x !== id); E.f.entregados = entregados() + 1;
  }
  guardarAv(); ACT.pinwi.anim = 'feliz';
  yield D('pinwi', 'riendo', lista.length > 1 ? '¡Mis hermanitos! ¡Gracias, Cata!' : '¡Mi hermanito! ¡Gracias, Cata!');
  if (!E.rimas.includes('pescado')) {
    yield D('pinwi', 'riendo', '¿Sabés qué le contesto a Glaciar cuando dice "nadie aguanta mi aliento helado"?');
    yield D('pinwi', 'riendo', '"¡Porque comés helado de pescado!" ¡Je, je! Se pone colorado.');
    yield* aprenderRima('pescado');
  }
  if (entregados() >= 3 && !E.acc.includes('bufanda')) {
    yield D('pinwi', 'riendo', '¡Están los tres! Tomá, te tejí una bufanda para cuando vuelva el frío.');
    ganarAcc('bufanda'); yield PREMIO('bufanda', true);
  } else if (entregados() < 3) yield D('pinwi', 'contento', `Faltan ${3 - entregados()}. ¡Vos podés, Cata!`);
  ACT.pinwi.anim = 'q';
}
ESC.hplaya = {
  fondo: 'helado', piso: 152, inicio: 40, musica: 'helado',
  salidas: { izq: { a: 'hlago', x: 300, dir: -1 }, der: { a: 'hheladeria', x: 14 } },
  actores: () => F('pinwiVisto') ? [{ id: 'pinwi', x: 206, dir: -1 }] : [],
  entrar: function* () {
    if (!F('llego2')) {
      yield ESPERA(0.4);
      yield D('cata', 'sorprendido', '¡Qué calor! ¡La isla se está derritiendo!');
      ACT.pinwi = mkAct({ id: 'pinwi', x: 340, dir: -1 }); yield CAMINA('pinwi', 206, 70);
      yield D('pinwi', 'triste', '¡Ayuda! ¡Ayuda! ¡La isla se derrite!');
      yield D('cata', 'contento', '¡Un pingüino! ¿Y vos quién sos?');
      yield D('pinwi', 'triste', 'Soy Pinwi, el pingüino cartero. ¡Mis 3 hermanitos se perdieron!');
      yield D('pinwi', 'triste', 'Uno entró a la heladería, otro se fue al lago y otro al bosque de cucuruchos.');
      yield D('pinwi', 'triste', 'Y los molinos de frío se trabaron. Por eso hace tanto calor.');
      yield D('cata', 'riendo', '¡Tranquilo, Pinwi! La tripulación y yo te ayudamos.');
      setF('llego2'); setF('pinwiVisto');
      return;
    }
    if (E.pingus.length) { yield ESPERA(0.3); yield* entregar(); }
  },
  dibujarFrente() {   // el aire tiembla de calor
    if (F('fin2')) return;
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    for (let i = 0; i < 6; i++) { const x = (i * 57 + 20) % 320, y = 150 - ((T * 18 + i * 31) % 90); ctx.fillRect(x + Math.sin(T * 3 + i) * 3, y, 10, 1); }
  },
  cosas: [
    { id: 'barco', n: 'Barco', x: 14, y: 110, a: function* () { yield IR('hcamarote', 92); } },
    { id: 'palmera', n: 'Palmera', x: 64, y: 66, a: () => E.acc.includes('pompon') ? 'Una palmera de helado de chocolate. Gotea.' : 'En la punta de la palmera hay algo colgado. ¡Está altísimo!',
      llamar: { chip: function* () { yield LLAMA('chip'); yield D('chip', 'triste', '¡Esa palmera es de helado! Si trepo, se derrite conmigo arriba.'); } } },
    { id: 'sombrilla', n: 'Sombrillita', x: 140, y: 128, si: () => !tiene('sombrilla'), dibujar: () => dibujarIcono('sombrilla', 134, 140),
      a: function* () { yield D('cata', 'contento', 'Una sombrillita de cóctel. ¿Me servirá para algo?'); dar('sombrilla'); yield PREMIO('sombrilla'); } },
    { id: 'pinwi', act: 'pinwi', n: 'Pinwi', y: 116, si: () => F('pinwiVisto'), a: function* () {
        if (E.pingus.length) { yield* entregar(); return; }
        if (F('fin2')) { yield D('pinwi', 'riendo', '¡La isla está fresquita otra vez! ¡Gracias!'); return; }
        const falta = { p1: 'el de la heladería', p2: 'el del lago', p3: 'el del bosque de cucuruchos' };
        const quedan = ['p1', 'p2', 'p3'].filter(k => !F(k)).map(k => falta[k]);
        if (quedan.length) yield D('pinwi', 'triste', 'Todavía falta ' + quedan.join(', ') + '.');
        else yield D('pinwi', 'contento', '¡Ya están mis hermanitos! Ahora los molinos de frío, más allá del bosque.');
        if (!F('glaciarVisto')) yield D('pinwi', 'triste', 'Ojo: al lado del molino grande vive Glaciar. ¡Es gruñón!');
      } },
    { id: 'cuchara', n: 'Cuchara gigante', x: 252, y: 104, si: () => !tiene('cuchara') && !tiene('cana'),
      dibujar: () => { ctx.save(); ctx.translate(252, 150); ctx.rotate(-0.35); ctx.fillStyle = '#7d8590'; ctx.fillRect(-2, -42, 4, 34); ctx.fillStyle = '#a9b1bc'; ctx.beginPath(); ctx.ellipse(0, -46, 7, 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#e8ecf0'; ctx.fillRect(-4, -50, 2, 6); ctx.restore(); },
      a: ['Una cuchara gigante clavada en el helado duro. ¡No sale!', 'Tiro y tiro... ¡no se mueve ni un poquito!'],
      llamar: { chip: function* () {
        yield LLAMA('chip');
        yield D('chip', 'riendo', '¡Una cuchara gigante! ¿Viene con helado?');
        ACT.chip.anim = 'levanta'; SFX.bump(); yield ESPERA(0.6); ACT.chip.anim = 'q';
        dar('cuchara'); yield PREMIO('cuchara');
        yield D('chip', 'triste', 'Sin helado... qué tristeza.');
      } } },
    { id: 'helado', n: 'Helado gigante', x: 300, y: 98, a: 'Un helado gigante con cara. ¡Me guiña un ojo!' },
  ],
};

// ---------- HELADERÍA ABANDONADA ----------
function* rescatarP1() {
  for (let i = 0; i < 4; i++) { tone(300 - i * 40, now(), 0.15, 'triangle', 0.08); yield ESPERA(0.25); }
  setF('p1');
  yield D('cata', 'riendo', '¡El hielo se derrite!');
  ACT.p1 = mkAct({ id: 'p1', spr: 'pingu', x: 252, bufanda: BUFANDAS.p1, dir: -1 });
  yield D('pingu', '', '¡Brrr! ¡Gracias! Tenía frío y calor al mismo tiempo.');
  sumarPingu('p1'); ACT.p1.sigue = true; ACT.p1.capa = -1;
  yield D('cata', 'contento', 'Vení conmigo, te llevo con Pinwi.');
}
ESC.hheladeria = {
  fondo: 'heladeria', piso: 170, inicio: 30, musica: 'historieta', adentro: true,
  salidas: { izq: { a: 'hplaya', x: 306, dir: -1 }, der: { a: 'hbosque', x: 14 } },
  cosas: [
    { id: 'batidora', n: 'Batidora rota', x: 58, y: 86, si: () => !tiene('batidora') && !tiene('cana'), dibujar: () => iconoGrande('batidora', 46, 86),
      a: function* () { yield D('cata', 'contento', 'Una batidora rota. No bate nada... ¿para qué la quiero?'); dar('batidora'); yield PREMIO('batidora'); } },
    { id: 'conos', n: 'Cucuruchos', x: 143, y: 60, a: function* () {
        if (tiene('cono')) { yield D('cata', 'contento', 'Más cucuruchos vacíos. Con uno alcanza.'); return; }
        yield D('cata', 'contento', 'Un cucurucho vacío. Sin helado no sirve... pero me lo llevo.'); dar('cono'); yield PREMIO('cono');
      } },
    { id: 'heladera', n: 'Heladera', x: 180, y: 76, a: () => E.acc.includes('orejeras') ? 'Vacía. Bueno, casi: hay un hielito triste.' : 'Está muy oscuro adentro de la heladera. No veo nada.' },
    { id: 'cartel', n: 'Cartel', x: 212, y: 48, a: function* () {
        yield D('cata', 'contento', 'Dice: "Helado Glaciar, el rey del hielo y de la nieve".');
        yield D('cata', 'riendo', 'Y abajo, alguien escribió: "¡Un rey que se derrite cuando llueve!" ¡Je!');
        yield* aprenderRima('llueve');
      } },
    { id: 'bloque', n: 'Bloque de hielo', x: 252, y: 118, w: 26, si: () => !F('p1'),
      dibujar: () => { pinguDibujo(246, 150, BUFANDAS.p1); bloqueHielo(239, 140, 26, 28); },
      a: 'Un pingüinito congelado adentro de un bloque de hielo. ¡Pobrecito!',
      llamar: {
        chip: function* () { yield LLAMA('chip'); yield D('chip', 'triste', 'Si le pego al hielo, lo lastimo. Mejor no.'); },
        iony: function* () { yield LLAMA('iony'); yield D('iony', 'contento', 'Para esto necesitaría algo calentito... o algo mágico.'); },
        nico: function* () { yield LLAMA('nico'); yield D('nico', 'triste', 'Si prendo el horno acá, se derrite toda la heladería.'); },
        mia: function* () { yield LLAMA('mia'); yield D('mia', 'contento', 'Dice que tiene frío en las patitas. ¡Hay que sacarlo de ahí!'); },
      } },
  ],
};

// ---------- LAGO DE LICUADO ----------
let tempT = 0, lineaOn = false, bloqueT = 0;
function* subirBloque() { yield CAMINA('cata', 228, 60); cata.dir = 1; SFX.bump(); yield SUBE('cata', 50, 140); cata.anim = 'q'; }
function* bajarBloque() { SFX.bump(); yield SUBE('cata', 0, 140); }
function* noLlegaBloque() {   // se sube, estira el brazo y no llega: le falta algo para agarrar
  yield* subirBloque();
  yield D('cata', 'sorprendido', '¡Estiro el brazo... y no llego! El pingüinito está muy lejos.');
  yield D('cata', 'contento', 'Necesito algo largo para agarrar el pedazo de hielo.');
  yield* bajarBloque();
}
function* pescar() {
  yield* subirBloque();
  yield D('cata', 'contento', '¡Desde acá sí! Allá va la caña.');
  lineaOn = true;
  yield { update(dt) { tempT = Math.min(1, tempT + dt / 1.8); return tempT >= 1; } };
  lineaOn = false; setF('p2');
  ACT.p2 = mkAct({ id: 'p2', spr: 'pingu', x: 214, y: 50, bufanda: BUFANDAS.p2, dir: -1 });
  yield* bajarBloque(); yield SUBE('p2', 0, 80);
  yield D('pingu', '', '¡Me pescaste! ¡Gracias, Cata!');
  yield D('pingu', '', 'Pensé que me iba a quedar flotando hasta derretirme.');
  sumarPingu('p2'); ACT.p2.sigue = true; ACT.p2.capa = -1;
}
function* noLlega() { yield D('cata', 'contento', 'Tiro la caña... ¡no llega! Está demasiado lejos.'); yield D('cata', 'contento', 'Si estuviera más adentro del lago...'); }
ESC.hlago = {
  fondo: 'lago_licuado', piso: 162, inicio: 290, musica: 'tortuga', nieve: true,
  salidas: { der: { a: 'hplaya', x: 14 } },
  dibujarFondo() {
    for (let i = 0; i < 14; i++) {   // brillitos en el licuado
      if (Math.sin(T * 3 + i * 1.7) > 0.7) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(160 + (i * 41) % 155, 84 + (i * 23) % 50, 2, 1); }
    }
    const tp = F('p2') ? 1 : tempT;
    const tx = 240 + (206 - 240) * tp, ty = 64 + (92 - 64) * tp;
    if (IMG.tempano) ctx.drawImage(IMG.tempano, Math.round(tx), Math.round(ty));
    if (!F('p2') && !lineaOn || (lineaOn && tempT < 1)) pinguDibujo(tx + 17, ty + 2, BUFANDAS.p2);
    const bt = F('muelle') ? 1 : bloqueT;
    if (F('muelle') || bloqueT > 0) {
      const bx = 98 + (216 - 98) * bt, by = 146 - (146 - 112) * bt;
      bloqueHielo(Math.round(bx), Math.round(by), 26, 16);
    } else bloqueHielo(98, 146, 26, 16);
    if (lineaOn) {
      ctx.strokeStyle = '#555'; ctx.beginPath(); ctx.moveTo(cata.x + 6, piso() - cata.y - 20);
      ctx.quadraticCurveTo((cata.x + tx + 20) / 2, ty - 10, tx + 20, ty + 8); ctx.stroke();
    }
  },
  cosas: [
    { id: 'tempano', n: 'Pedazo de hielo', x: 263, y: 58, w: 30, si: () => !F('p2'),
      a: () => F('muelle') ? noLlegaBloque() : 'Hay un pingüinito arriba del hielo. ¡Está lejísimos!',
      usar: { cana: function* () { if (!F('muelle')) yield* noLlega(); else yield* pescar(); } },
      llamar: {
        iony: function* () {
          if (!tiene('cana') && tiene('cuchara') && tiene('batidora')) { yield* armarCana(); return; }
          yield LLAMA('iony');
          yield D('iony', 'contento', tiene('cana') ? 'Con la caña llegás... pero desde la orilla no. ¡Tendrías que estar más adentro!' : 'Para sacar algo de tan lejos haría falta una caña: un palo largo y un gancho.');
        },
        mia: function* () { yield LLAMA('mia'); yield D('mia', 'contento', 'Dice que no sabe nadar en licuado. ¡Es muy espeso!'); },
        chip: function* () { yield LLAMA('chip'); yield D('chip', 'triste', 'Yo nado... ¡pero en licuado me hundo como una galletita!'); },
      } },
    { id: 'bloque', n: 'Bloque de hielo', x: 111, y: 132, w: 26, si: () => !F('muelle'),
      a: 'Un bloque de hielo enorme. Pesa una tonelada.',
      llamar: { chip: function* () {
        yield LLAMA('chip');
        yield D('chip', 'riendo', '¡Un empujoncito y al agua!');
        ACT.chip.anim = 'levanta';
        yield { update(dt) { bloqueT = Math.min(1, bloqueT + dt / 1.4); return bloqueT >= 1; } };
        ACT.chip.anim = 'q'; setF('muelle'); SFX.bump();
        yield D('cata', 'sorprendido', '¡Quedó flotando en el lago como un muelle! Me puedo subir.');
      } } },
    { id: 'muelle', n: 'Bloque en el agua', x: 228, y: 98, si: () => F('muelle') && !F('p2'),
      a: () => tiene('cana') ? pescar() : noLlegaBloque(),
      usar: { cana: pescar } },
  ],
};

// ---------- BOSQUE DE CUCURUCHOS ----------
const CAMINO = ['rosa', 'menta', 'rosa'];
const SENDEROS = [['rosa', 88, '#f4a0c0'], ['menta', 160, '#a8e6c8'], ['chocolate', 232, '#8a5530']];
function elegirSendero(color) {
  return function* () {
    const paso = E.f.paso || 0;
    if (color === CAMINO[paso]) {
      E.f.paso = paso + 1; guardarAv();
      yield D('cata', 'contento', E.f.paso < 3 ? 'Entro por el sendero... ¡sigo adelante!' : 'Entro por el sendero... ¡escucho a alguien!');
      yield IR('hbosque', 40);
    } else {
      E.f.paso = 0; guardarAv();
      yield IR('hbosque', 40);
      yield D('cata', 'sorprendido', '¡Uy! Di toda la vuelta y volví al principio.');
    }
  };
}
ESC.hbosque = {
  fondo: 'cucuruchos', piso: 152, inicio: 30, musica: 'selva',
  salidas: { izq: { a: 'hheladeria', x: 300, dir: -1 }, der: { a: 'hmolinos', x: 14 } },
  actores: () => (E.f.paso || 0) >= 3 && !F('p3') ? [{ id: 'p3', spr: 'pingu', x: 200, bufanda: BUFANDAS.p3, dir: -1 }] : [],
  dibujarFrente() {
    const p = E.f.paso || 0;
    if (p > 0 && p < 3 && !F('p3')) { ctx.fillStyle = `rgba(40,20,60,${0.1 * p})`; ctx.fillRect(0, 0, W, H); drawText('Paso ' + p + ' de 3', 4, 4, '#fff', 1, '#28180f'); }
  },
  llamar: {
    mia: function* () {
      yield LLAMA('mia');
      if (F('gaviotaBosque')) {
        ACT.mia.anim = 'esp'; yield ESPERA(0.6); ACT.mia.anim = 'q';
        yield D('mia', 'contento', 'La gaviota dice que vio un pingüinito desde arriba.');
        yield D('mia', 'riendo', 'El camino es: rosa, menta, rosa.');
        setF('caminoSabido');
        yield D('cata', 'contento', '¡Rosa, menta, rosa! Lo anoto en la libreta.');
      } else yield D('mia', 'contento', 'Acá no hay animales para preguntar... ¿Y alguno que vuele alto?');
    },
    caro: function* () { yield LLAMA('caro'); yield D('caro', 'triste', F('caminoSabido') ? 'Rosa, menta, rosa. ¡Está en la libreta!' : 'Todos los cucuruchos son iguales. Así no puedo dibujar el camino.'); },
  },
  cosas: [
    ...SENDEROS.map(([color, x, col]) => ({ id: 's' + color, n: 'Sendero ' + color, x, y: 104, si: () => !F('p3') && (E.f.paso || 0) < 3,
      dibujar: () => { ctx.fillStyle = '#c98a4a'; ctx.beginPath(); ctx.moveTo(x - 5, 124); ctx.lineTo(x + 5, 124); ctx.lineTo(x, 138); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, 122, 6, 0, 7); ctx.fill(); },
      a: elegirSendero(color) })),
    { id: 'p3', act: 'p3', n: 'Pingüinito', y: 128, si: () => (E.f.paso || 0) >= 3 && !F('p3'), a: function* () {
        yield D('pingu', '', '¡Me encontraste! Me perdí entre tantos cucuruchos iguales.');
        yield D('pingu', '', 'Glaciar dice que cuando camina tiembla la montaña... ¡pero sus ronquidos asustan a una araña!');
        yield* aprenderRima('arana');
        setF('p3'); E.f.paso = 0; sumarPingu('p3'); ACT.p3.sigue = true; ACT.p3.capa = -1;
        yield D('cata', 'contento', 'Vamos, te llevo con Pinwi.');
      } },
  ],
};

// ---------- LOS 3 MOLINOS ----------
const ASPAS = [{ x: 61, y: 63, s: 64, img: 'aspas_amarilla' }, { x: 181, y: 75, s: 46, img: 'aspas_violeta' }, { x: 267, y: 75, s: 52, img: 'aspas_amarilla' }];
function molino(i, nota, x, y, n, frase) {
  return { id: 'mol' + i, n, x, y, a: function* () {
    if (F('viento')) { yield D('cata', 'riendo', 'Gira y sopla aire fresquito.'); return; }
    notaFlota(nota, x, y - 6);
    if (!F('m' + i)) { setF('m' + i); yield ESPERA(0.5); yield D('cata', 'sorprendido', frase); }
  } };
}
ESC.hmolinos = {
  fondo: 'molinos3_sin', piso: 164, inicio: 20, musica: 'cristal', nieva: true, nieve: true,
  salidas: { izq: { a: 'hbosque', x: 300, dir: -1 }, der: { a: 'hfuerte', x: 14 } },
  dibujarFondo() {
    const ang = F('viento') ? T * 1.6 : 0;
    ASPAS.forEach((a, i) => {
      const im = IMG[a.img]; if (!im) return;
      ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(i === 1 ? -ang : ang);
      ctx.drawImage(im, -a.s / 2, -a.s / 2, a.s, a.s * im.height / im.width); ctx.restore();
    });
  },
  cosas: [
    molino(1, 'g', 61, 44, 'Molino amarillo', '¡Hace un sonido de gaviota!'),
    molino(2, 'd', 181, 60, 'Molino violeta', '¡Este suena como un delfín!'),
    molino(3, 'g', 267, 58, 'Molino amarillo', '¡Otra gaviota!'),
    { id: 'trineo', n: 'Trineo', x: 122, y: 150, si: () => F('viento'),
      dibujar: () => { ctx.fillStyle = '#b5652e'; ctx.fillRect(110, 152, 24, 6); ctx.fillStyle = '#7a3c18'; ctx.fillRect(110, 157, 24, 2);
        ctx.fillStyle = '#c8ccd8'; ctx.fillRect(108, 159, 28, 1); ctx.fillRect(133, 154, 2, 5); },
      a: () => bajarEnTrineo(false) },
  ],
};

// ---------- FUERTE DE LOS PINGÜINOS ----------
const ESCONDITES = [{ x: 50, y: 112 }, { x: 116, y: 102 }, { x: 205, y: 104 }, { x: 284, y: 106 }];
ESC.hfuerte = {
  fondo: 'guerra', piso: 174, inicio: 20, musica: 'globos', nieva: true, nieve: true,
  salidas: { izq: { a: 'hmolinos', x: 300, dir: -1 }, der: { a: 'hmolinog', x: 14 } },
  entrar: function* () {
    if (!F('guerraRecien')) return;
    setF('guerraRecien', false);
    if (!F('guerra')) {
      setF('guerra');
      yield D('jefe', '', '¡Me ganaste! ¡Qué puntería!');
      yield D('jefe', '', 'El secreto: Glaciar siempre dice "Soy tan grande que tapo el sol".');
      yield D('jefe', '', 'Contestale: "¡Y yo tan rápida que te meto un gol!"');
      yield* aprenderRima('gol');
      yield D('jefe', '', 'Y tomá estos mitones, para que no se te congelen las manos.');
      ganarAcc('mitones'); yield PREMIO('mitones', true);
    } else yield D('jefe', '', '¡Otra vez me ganaste! Sos la reina de las bolas de nieve.');
  },
  dibujarFondo() {   // pingüinos que se asoman de vez en cuando
    ESCONDITES.forEach((e, i) => {
      const up = Math.max(0, Math.sin(T * 0.9 + i * 1.9)) ** 3;
      if (up < 0.05) return;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, e.y); ctx.clip(); pinguDibujo(e.x - 6, e.y - 12 * up, null); ctx.restore();
    });
  },
  cosas: [
    { id: 'muneco', n: 'Muñeco de nieve', x: 40, y: 80, a: function* () {
        const n = (E.f.muneco || 0) + 1; E.f.muneco = n; guardarAv();
        if (E.acc.includes('escarcha')) { yield D('cata', 'riendo', 'El muñeco de nieve me sonríe.'); return; }
        if (n === 1) yield D('cata', 'contento', 'Hola, señor muñeco.');
        else if (n === 2) yield D('cata', 'contento', '¿No habla? Qué maleducado.');
        else {
          yield D('muneco', '', '¡Achís!');
          yield D('cata', 'sorprendido', '¡El muñeco estornudó escarcha y me quedó brillando el cachete!');
          ganarAcc('escarcha'); yield PREMIO('escarcha', true);
        }
      } },
    { id: 'iglu', n: 'Iglú', x: 116, y: 86, a: ['Un iglú. Huele a pescado.', 'Adentro hay un pingüino durmiendo la siesta. ¡Shh!'] },
    { id: 'jefe', n: 'Jefe pingüino', x: 162, y: 130,
      dibujar: () => { pinguDibujo(150, 148, '#8a5cd0', 2); ctx.fillStyle = '#ffd23f'; ctx.fillRect(154, 144, 16, 4); ctx.fillRect(154, 141, 3, 3); ctx.fillRect(160, 140, 4, 4); ctx.fillRect(167, 141, 3, 3); },
      a: function* () {
        if (!F('guerra')) {
          yield D('jefe', '', '¡Alto! Este es el fuerte de los pingüinos.');
          yield D('jefe', '', '¿Jugamos una guerra de bolas de nieve? Si me ganás, te cuento un secreto de Glaciar.');
        } else yield D('jefe', '', '¿Revancha? ¡Dale!');
        yield D('narrador', '', 'Mové la mira con la palanca, tirá con A y mantené B para agacharte.');
        go('guerra'); yield ESPERA(1);
      } },
    { id: 'castillo', n: 'Castillo de nieve', x: 288, y: 86, a: 'Un castillo de nieve. Adentro solo hay más nieve.' },
  ],
};

// ---------- MOLINO GRANDE Y GLACIAR ----------
function* finalCap2() {
  setF('fin2'); fxLuz();
  for (let i = 0; i < 3; i++) { noise(now(), 0.6, 0.08, 400); yield ESPERA(0.5); }
  yield VIDEO('vuelve_frio');
  yield D('cata', 'riendo', '¡El molino grande sopla! ¡Vuelve el frío!');
  if (ACT.glaciar) ACT.glaciar.anim = 'riendo';
  yield D('glaciar', 'riendo', '¡La isla se congela otra vez! ¡Ja, ja!');
  yield D('pinwi', 'riendo', '¡Gracias, Cata! ¡La isla está salvada!');
  yield D('chip', 'sorprendido', '¿Y ahora... hay helado?');
  yield D('nico', 'riendo', '¡Helado para todos! ¡Y el más grande para Mr. Chip!');
  yield D('chip', 'riendo', '¡Por fin! ¡El mejor día de mi vida!');
  yield D('glaciar', 'contento', 'Tomá, marinera: el segundo fragmento de la brújula.');
  sacar('brujula'); dar('brujula2'); yield PREMIO('brujula2');
  yield D('glaciar', 'contento', 'Y volvé cuando quieras. ¡Me debés una revancha de rimas!');
  yield VIDEO('festejo');
  yield CARTEL('Fin del Capítulo 2', 3);
  yield CARTEL(`Ropa encontrada: ${E.acc.length} de ${TOTAL_ROPA}. ¡Probátela en el espejo del barco!`, 4);
  E.esc = 'hcamarote'; E.x = 150; guardarAv();
  go('avMapa');
}
function faltaParaFinal() {
  if (!F('viento')) return 'Los 3 molinitos tienen que soplar primero. Están pasando el bosque.';
  if (entregados() < 3) return 'El molino grande sopla cuando la isla está completa. ¡Faltan hermanitos de Pinwi en la playa!';
  return null;
}
ESC.hmolinog = {
  fondo: 'molino', piso: 160, inicio: 20, musica: 'torre', nieva: true, nieve: true,
  salidas: { izq: { a: 'hfuerte', x: 300, dir: -1 } },
  actores: () => [{ id: 'glaciar', x: F('duelo') ? 282 : 205, dir: -1, anim: F('duelo') ? 'feliz' : 'enojado', sinSombra: true }],
  update() { this.xmax = F('duelo') ? 314 : 156; },
  entrar: function* () {
    if (F('glaciarVisto')) return;
    yield ESPERA(0.4); SFX.boom();
    yield D('glaciar', 'enojado', '¡Alto ahí! ¡Nadie toca MIS molinos!');
    yield D('cata', 'sorprendido', '¡Pero la isla se está derritiendo!');
    yield D('glaciar', 'enojado', 'Hace mil años que nadie me hace reír.');
    yield D('glaciar', 'enojado', 'Si querés pasar, ganame un duelo de rimas. ¡Tres seguidas!');
    setF('glaciarVisto');
  },
  cosas: [
    { id: 'glaciar', act: 'glaciar', n: 'Glaciar', y: 64, w: 96, a: function* () {
        if (!F('duelo')) { yield* duelo(); return; }
        const f = faltaParaFinal();
        yield D('glaciar', 'contento', f || 'Tocá Viento al lado del molino grande, marinera.');
      } },
    { id: 'molino', n: 'Molino grande', x: 205, y: 80, w: 30, si: () => F('duelo'), a: function* () {
        const f = faltaParaFinal();
        if (f) yield D('glaciar', 'contento', f); else yield D('cata', 'contento', 'Las aspas están congeladas. ¿Y si toco Viento acá?');
      } },
  ],
};

// ---------- CAMAROTE (vestidor) ----------
ESC.hcamarote = {
  fondo: 'camarote', piso: 168, inicio: 92, xmin: 8, xmax: 312, adentro: true, musica: 'historieta',
  cosas: [
    { id: 'escalera', n: 'Escalera', x: 86, y: 108, a: function* () { yield IR('hplaya', 26); } },
    { id: 'baul', n: 'Baúl', x: 158, y: 134, a: function* () {
        if (!E.acc.includes('remeras')) { yield D('cata', 'sorprendido', '¡Remeras rayadas de todos los colores!'); ganarAcc('remeras'); yield PREMIO('remeras', true); }
        else yield D('cata', 'contento', 'Ropa, ropa y más ropa. Y una media sin par.');
      } },
    { id: 'espejo', n: 'Espejo', x: 302, y: 110, a: function* () { yield D('cata', 'riendo', '¡A ver qué me pongo hoy!'); go('vestidor'); yield ESPERA(1); } },
  ],
};

// ---------- La caña de Iony ----------
function* armarCana() {
  yield LLAMA('iony');
  yield D('iony', 'contento', '¿Una cuchara gigante y una batidora rota? ¡A ver...!');
  for (let i = 0; i < 3; i++) { SFX.pisar(); yield ESPERA(0.3); }
  yield D('iony', 'riendo', '¡Este batidor torcido es un gancho perfecto!');
  sacar('cuchara'); sacar('batidora'); dar('cana');
  yield PREMIO('cana');
  yield D('iony', 'contento', 'Listo: una caña para pescar cosas que están lejos.');
}

// ---------- Guerra de bolas de nieve (con mira) ----------
SCENES.guerra = {
  enter() {
    this.t = 0; this.mx = 160; this.my = 96; this.pegos = 0; this.meta = 8; this.fin = 0; this.splat = 0; this.ayuda = 5;
    this.ps = ESCONDITES.map((e, i) => ({ x: e.x, yc: e.y, st: 'abajo', t: 0.8 + i * 0.7, up: 0 }));
    this.bola = null; this.tiro = null; this.efs = [];
    playSong('globos');
  },
  update(dt) {
    this.t += dt; if (this.ayuda > 0) this.ayuda -= dt;
    this.efs = this.efs.filter(f => (f.t += dt) < 0.5);
    if (this.fin) { this.fin -= dt; if (this.fin <= 0) { E.f.guerraRecien = true; guardarAv(); go('aventura'); } return; }
    const ag = inp.b; this.ag = ag;
    const v = 80;
    if (!ag) {
      if (inp.left) this.mx -= v * dt; if (inp.right) this.mx += v * dt;
      if (inp.up) this.my -= v * dt; if (inp.down) this.my += v * dt;
    }
    this.mx = Math.max(10, Math.min(310, this.mx)); this.my = Math.max(30, Math.min(150, this.my));
    // la mira se pega un poquito al pingüino que está cerca
    for (const p of this.ps) if (p.st === 'arriba' || p.st === 'apunta') {
      const hx = p.x, hy = p.yc - 16, d = Math.hypot(hx - this.mx, hy - this.my);
      if (d < 20) { this.mx += (hx - this.mx) * Math.min(1, dt * 3); this.my += (hy - this.my) * Math.min(1, dt * 3); }
    }
    const arriba = this.ps.filter(p => p.st !== 'abajo').length;
    for (const p of this.ps) {
      p.t -= dt;
      if (p.st === 'abajo') { if (p.t <= 0 && arriba < 2) { p.st = 'sube'; p.t = 0.25; } }
      else if (p.st === 'sube') { p.up = 1 - Math.max(0, p.t) / 0.25; if (p.t <= 0) { p.st = 'arriba'; p.up = 1; p.t = 1.8 + Math.random(); } }
      else if (p.st === 'arriba') {
        if (!this.tiro && this.ps.every(q => q.st !== 'apunta') && p.t > 0.6 && Math.random() < dt * 0.5) { p.st = 'apunta'; p.t = 0.9; }
        else if (p.t <= 0) { p.st = 'baja'; p.t = 0.25; }
      }
      else if (p.st === 'apunta') { if (p.t <= 0) { this.tiro = { x: p.x, y: p.yc - 20, t: 0, dur: 1.0 }; p.st = 'baja'; p.t = 0.25; } }
      else if (p.st === 'baja' || p.st === 'golpe') {
        p.up = Math.max(0, p.t) / (p.st === 'golpe' ? 0.6 : 0.25);
        if (p.t <= 0) { p.st = 'abajo'; p.up = 0; p.t = 0.9 + Math.random() * 1.6; }
      }
    }
    if (inp.p.a && !this.bola && !ag) { this.bola = { x1: this.mx, y1: this.my, t: 0 }; tone(500, now(), 0.08, 'triangle', 0.08); }
    if (this.bola) {
      this.bola.t += dt / 0.32;
      if (this.bola.t >= 1) {
        const b = this.bola; this.bola = null;
        const hit = this.ps.find(p => (p.st === 'arriba' || p.st === 'apunta' || p.st === 'sube') && Math.abs(p.x - b.x1) < 13 && b.y1 > p.yc - 30 && b.y1 < p.yc + 2);
        this.efs.push({ x: b.x1, y: b.y1, t: 0 });
        if (hit) {
          hit.st = 'golpe'; hit.t = 0.6; this.pegos++;
          tone(880, now(), 0.1, 'square', 0.07); tone(1320, now() + 0.08, 0.12, 'square', 0.06);
          if (this.pegos >= this.meta) { this.fin = 2.4; SFX.gorro(); }
        } else noise(now(), 0.12, 0.05, 2000);
      }
    }
    if (this.tiro) {
      this.tiro.t += dt;
      if (this.tiro.t >= this.tiro.dur) {
        if (!ag) { this.splat = 1.4; noise(now(), 0.25, 0.12, 800); tone(330, now(), 0.2, 'triangle', 0.08); }
        else tone(1200, now(), 0.15, 'sine', 0.05);
        this.tiro = null;
      }
    }
    if (this.splat > 0) this.splat -= dt;
  },
  draw() {
    if (IMG.fondo_guerra) ctx.drawImage(IMG.fondo_guerra, 0, 0);
    for (const p of this.ps) {
      if (p.up <= 0) continue;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, p.yc); ctx.clip();
      pinguDibujo(p.x - 12, p.yc - 26 * p.up + 2, null, 2);
      if (p.st === 'apunta') {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x + 8, p.yc - 30, 4, 0, 7); ctx.fill();
        drawText('!', p.x - 2, p.yc - 46, '#e8463a', 1, '#fff');
      }
      if (p.st === 'golpe') { ctx.fillStyle = '#ffd23f'; for (let k = 0; k < 3; k++) ctx.fillRect(p.x - 10 + k * 8 + Math.sin(T * 10 + k) * 2, p.yc - 30, 2, 2); }
      ctx.restore();
    }
    for (const f of this.efs) { ctx.fillStyle = `rgba(255,255,255,${1 - f.t * 2})`; for (let k = 0; k < 6; k++) ctx.fillRect(f.x + Math.cos(k) * f.t * 20, f.y + Math.sin(k) * f.t * 20, 2, 2); }
    if (this.bola) {
      const b = this.bola, t = b.t, x = 160 + (b.x1 - 160) * t, y = 178 + (b.y1 - 178) * t - Math.sin(Math.PI * t) * 30;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#8ab'; ctx.beginPath(); ctx.arc(x, y, 6 - t * 3, 0, 7); ctx.fill(); ctx.stroke();
    }
    if (this.tiro) {
      const t = this.tiro.t / this.tiro.dur, x = this.tiro.x + (160 - this.tiro.x) * t, y = this.tiro.y + (150 - this.tiro.y) * t;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#8ab'; ctx.beginPath(); ctx.arc(x, y, 2 + 30 * t * t, 0, 7); ctx.fill(); ctx.stroke();
    }
    if (this.ag) {
      ctx.fillStyle = '#e8f2fb'; ctx.fillRect(0, 112, W, 68);
      ctx.fillStyle = '#c4d6ea'; for (let y = 120; y < 180; y += 12) for (let x = (y / 12 % 2) * 12; x < W; x += 24) ctx.fillRect(x, y, 22, 1);
      drawTextCenter('¡Agachada!', 160, 140, '#5a7aa0');
    } else {
      ctx.strokeStyle = '#e8463a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(this.mx, this.my, 8, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = '#e8463a'; ctx.fillRect(this.mx - 12, this.my, 6, 1); ctx.fillRect(this.mx + 7, this.my, 6, 1); ctx.fillRect(this.mx, this.my - 12, 1, 6); ctx.fillRect(this.mx, this.my + 7, 1, 6);
    }
    if (this.splat > 0) {
      ctx.fillStyle = `rgba(255,255,255,${Math.min(0.9, this.splat)})`;
      [[110, 70, 40], [190, 95, 34], [150, 120, 45], [230, 60, 28], [80, 120, 30]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
      drawTextCenter('¡Puaj! ¡Ja, ja!', 160, 86, '#5a7aa0');
    }
    panel(4, 4, 118, 13, 'rgba(40,24,15,0.85)', '#ffd23f'); drawText('Aciertos ' + this.pegos + '/' + this.meta, 8, 7, '#fff');
    if (this.ayuda > 0) { panel(4, 22, 312, 13, 'rgba(255,250,240,0.95)', '#28180f'); drawTextCenter('Palanca: mira · A: tirar · B: agacharse', 160, 25, '#28180f'); }
    if (this.fin) { panel(80, 70, 160, 30, 'rgba(40,24,15,0.92)', '#ffd23f'); drawTextCenter('¡Ganaste!', 160, 80, '#ffd23f', 2); }
  }
};

// ---------- Melodías especiales del capítulo 2 ----------
function* gorroPompon() {
  fxGaviotas(); yield ESPERA(1.4);
  yield D('cata', 'sorprendido', '¡Una gaviota bajó algo de la palmera!');
  ganarAcc('pompon'); yield PREMIO('pompon', true);
}
function* heladoGag() {
  yield D('cata', 'contento', 'El helado gigante empieza a gotear...');
  yield LLAMA('chip');
  yield D('chip', 'riendo', '¡Helado derretido! ¡Me lo tomo con pajita!');
  yield D('chip', 'sorprendido', '¡Ay! ¡Se me congeló la lengua!');
  yield D('cata', 'riendo', '¡Ja, ja! Eso te pasa por goloso.');
}
function* aprenderViento() {
  E.mel.push('viento'); setF('viento');
  for (let i = 0; i < 3; i++) { noise(now(), 0.7, 0.06, 600); yield ESPERA(0.4); }
  yield D('cata', 'riendo', '¡Los molinos giran! ¡Sopla viento frío!');
  yield D('cata', 'contento', 'Aprendí una melodía nueva: ¡Viento!');
  yield* bajarEnTrineo(true);
}
function* bajarEnTrineo(primera) {
  if (primera) {
    yield D('cata', 'sorprendido', '¡Desde acá arriba se ve la playa! ¡Y hay un trineo!');
    yield D('cata', 'riendo', '¡Bajemos en trineo!');
  } else yield D('cata', 'riendo', '¡Otra bajada en trineo!');
  yield D('narrador', '', 'Esquivá con la palanca para los costados y saltá con A. ¡Juntá copitos de nieve!');
  go('trineo'); yield ESPERA(1);
}
const CAP2_TOCAR = (m, real) => {
  const e = E.esc;
  if (e === 'hplaya' && m === 'gaviotas' && Math.abs(cata.x - 64) < 90 && !E.acc.includes('pompon')) return gorroPompon();
  if (e === 'hplaya' && m === 'derretir' && cata.x > 200) return heladoGag();
  if (e === 'hheladeria' && m === 'derretir' && !F('p1') && Math.abs(cata.x - 252) < 90) return rescatarP1();
  if (e === 'hheladeria' && m === 'luz' && !E.acc.includes('orejeras') && Math.abs(cata.x - 180) < 70) return (function* () {
    fxLuz(); yield ESPERA(0.6);
    yield D('cata', 'sorprendido', 'Con la luz veo adentro de la heladera... ¡unas orejeras de pingüino!');
    ganarAcc('orejeras'); yield PREMIO('orejeras', true);
  })();
  if (e === 'hbosque' && m === 'gaviotas') return (function* () {
    fxGaviotas(); setF('gaviotaBosque'); yield ESPERA(1.4);
    yield D('cata', 'sorprendido', 'Una gaviota da vueltas arriba del bosque. Grita algo... pero no le entiendo.');
  })();
  if (e === 'hmolinos' && real === 'viento' && !F('viento')) return aprenderViento();
  if (e === 'hmolinog' && m === 'viento') {
    if (!F('duelo')) return dice('glaciar', 'riendo', '¡Ja! Con un vientito no me movés de acá.');
    const f = faltaParaFinal(); if (f) return dice('glaciar', 'contento', f);
    if (!F('fin2')) return finalCap2();
  }
  if (e === 'hmolinog' && m === 'derretir') return dice('glaciar', 'sorprendido', '¡Eh! ¡No me derritas, que me quedo chiquito!');
  if (e === 'hlago' && m === 'derretir') return dice('cata', 'contento', 'El licuado se puso más tibio. ¡Puaj!');
  return null;
};

// ---------- Pistas de Coco (primero una pregunta, después más claro) ----------
const CAP2_PISTA = () => {
  if (!F('llego2')) return null;
  const P = [];
  if (E.pingus.length) P.push({ k: 'entregar', esc: 'hplaya', p: ['¡Llevale los pingüinitos a Pinwi, en la playa!'] });
  if (!F('p1')) P.push({ k: 'p1', esc: 'hheladeria', p: ['¿Viste el bloque de hielo en la heladería? ¡Tiene algo adentro!', '¿Qué melodía tuya derrite cosas?', 'Tocá Derretir al lado del bloque de hielo: derecha, abajo, derecha.'] });
  if (!F('p2')) {
    if (!tiene('cana')) {
      if (!tiene('cuchara') && !tiene('batidora')) P.push({ k: 'piezas', esc: 'hlago', p: ['El pingüinito del lago está lejos. ¿Con qué se saca algo de lejos?', 'Iony arma cosas si tenés las piezas: un palo largo y un gancho.', 'Hay una cuchara gigante en la playa y una batidora rota en la heladería.'] });
      else if (!tiene('cuchara')) P.push({ k: 'cuchara', esc: 'hplaya', p: ['Te falta un palo largo. ¿Qué hay clavado en la playa?', 'La cuchara gigante no sale... ¿quién es el más fuerte de la tripulación?'] });
      else if (!tiene('batidora')) P.push({ k: 'batidora', esc: 'hheladeria', p: ['Te falta algo con forma de gancho. ¿Miraste bien en la heladería?', 'La batidora rota tiene el batidor torcido.'] });
      else P.push({ k: 'iony', esc: 'hlago', p: ['Ya tenés palo y gancho. ¿Quién inventa cosas?', 'Llamá a Iony con B.'] });
    } else if (!F('muelle')) P.push({ k: 'muelle', esc: 'hlago', p: ['Desde la orilla la caña no llega. ¿Y si estuvieras más adentro del lago?', 'Mr. Chip puede empujar el bloque de hielo al agua.'] });
    else P.push({ k: 'pescar', esc: 'hlago', p: ['Abrí la mochila y usá la caña en el pedazo de hielo.'] });
  }
  if (!F('p3')) P.push(F('caminoSabido') ? { k: 'camino', esc: 'hbosque', p: ['Rosa, menta, rosa: elegí los senderos del bosque en ese orden.'] }
    : F('gaviotaBosque') ? { k: 'mia', esc: 'hbosque', p: ['La gaviota sabe algo. ¿Quién les entiende a los animales?', 'Llamá a Mia en el bosque.'] }
    : { k: 'bosque', esc: 'hbosque', p: ['En el bosque de cucuruchos todo es igual. ¿Quién ve todo desde el cielo?', 'Las gaviotas vuelan alto. ¿Y si las llamás con la caracola en el bosque?'] });
  if (!F('viento')) P.push({ k: 'viento', esc: 'hmolinos', p: ['¿Escuchaste a los molinos? Tocalos con A.', 'Cada molino suena como un animal del mar. ¿Y si tocás lo mismo con la caracola?', 'Gaviota, delfín, gaviota: arriba, izquierda, arriba.'] });
  if (!F('glaciarVisto')) P.push({ k: 'glaciar', esc: 'hmolinog', p: ['Más allá del fuerte de los pingüinos está el molino grande. ¿Fuiste a ver?'] });
  else if (!F('duelo')) P.push(E.rimas.length < 4
    ? { k: 'rimas', esc: 'hmolinog', p: ['Para ganarle a Glaciar hacen falta buenas respuestas. ¿Quién sabe rimas en la isla?', 'Hay respuestas en el fuerte de los pingüinos, en un cartel de la heladería, con Pinwi y con un pingüinito del bosque.'] }
    : { k: 'duelo', esc: 'hmolinog', p: ['¡Ya sabés las 4 respuestas! Desafiá a Glaciar.'] });
  if (!P.length && !F('fin2')) P.push({ k: 'final', esc: 'hmolinog', p: ['Tocá Viento al lado del molino grande.'] });
  return P.find(p => p.esc === E.esc) || P[0] || null;
};

// ---------- Libreta y mapa ----------
const CAP2_LIBRETA = () => [
  [entregados() >= 3, `Encontrar a los 3 hermanitos de Pinwi (${rescatados()}/3)`],
  E.pingus.length ? [false, 'Llevar pingüinitos a Pinwi'] : null,
  F('caminoSabido') && !F('p3') ? [false, 'Bosque: rosa, menta, rosa'] : null,
  [F('viento'), 'Mover los molinos de frío'],
  F('glaciarVisto') ? [F('duelo'), `Ganarle a Glaciar el duelo de rimas (respuestas: ${E.rimas.length}/4)`] : null,
  [F('fin2'), 'Soplar el molino grande'],
];
const CAP2_LUGARES = [
  { esc: 'hcamarote', n: 'Barco', x: 36, y: 100, xe: 92 }, { esc: 'hplaya', n: 'Playa', x: 72, y: 136, xe: 40 },
  { esc: 'hheladeria', n: 'Heladería', x: 132, y: 90, xe: 30 }, { esc: 'hlago', n: 'Lago', x: 212, y: 116, xe: 290 },
  { esc: 'hbosque', n: 'Bosque', x: 84, y: 50, xe: 30 }, { esc: 'hmolinos', n: 'Molinos', x: 166, y: 50, xe: 30 },
  { esc: 'hfuerte', n: 'Fuerte', x: 120, y: 122, xe: 30 }, { esc: 'hmolinog', n: 'Molino grande', x: 242, y: 38, xe: 30 },
];

CAPS[2] = {
  PISTA: CAP2_PISTA, TOCAR: CAP2_TOCAR, TRIPU_NO: null, LIBRETA: CAP2_LIBRETA, LUGARES: CAP2_LUGARES,
  LLAMAR: {
    iony: () => {
      if (tiene('cana')) return null;
      if (tiene('cuchara') && tiene('batidora')) return armarCana();
      if (tiene('cuchara')) return (function* () { yield LLAMA('iony'); yield D('iony', 'contento', 'Con la cuchara sola no alcanza. Me falta algo con forma de gancho.'); })();
      if (tiene('batidora')) return (function* () { yield LLAMA('iony'); yield D('iony', 'contento', 'Este batidor torcido parece un gancho... me falta un palo largo.'); })();
      return null;
    },
  },
};
