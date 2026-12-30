'use strict';
// ================= CAPÍTULO 7: LA ISLA MUSICAL =================
// Una aventura tipo Indiana Jones en un templo de música, al estilo Loom. En esta isla la caracola suena con 4 notas de
// verdad, una por botón del joystick: X = do, A = re, B = mi, Y = sol (en rombo, como en el mando). Las melodías se
// aprenden leyéndolas o de oído, y tocadas al revés hacen lo contrario. No hay música de fondo: lo que suena, hace algo.
// La tripulación entra corriendo al templo y queda encerrada; Coco queda aparte, detrás de la primera puerta.
// Al final, el guardián de piedra se desarma con "curar" al revés, y un Simon abre las rejas de la tripulación.
Object.assign(NOMBRE_ESC, { tcubierta: 'Barco', tentrada: 'Entrada del templo', tpuerta: 'Sala de la puerta', ttrampilla: 'La trampilla',
  ttrampa: 'Sala de la trampa', tcofre: 'Sala del cofre', tpuente: 'El puente invisible', testatuas: 'Las estatuas', tpiedra: 'La piedra', tguardian: 'El guardián', tcamarote: 'Barco' });
Object.assign(NOMBRES, { guardian: 'Guardián' });
ICON_IDX.push('canica', 'clavesol', 'notita');
Object.assign(ITEMS, {
  brujula7: { n: 'Siete fragmentos de brújula', d: 'Ya tengo siete. ¡Faltan tres!', icono: ['brujula'] },
  canica:   { n: 'Canica', d: 'Era una piedra gigante. ¡La achiqué con música!' },
});
Object.assign(ACCS, { clavesol: { n: 'Corazón musical para el cachete' }, notita: { n: 'Remera con una notita' } });
SPR.chipv = Object.assign({}, SPR.chip, { img: 'chip_vendado' });
SONGS.silencio = null;   // en el templo no hay música de fondo

// ---------- Las 4 notas y las melodías ----------
const N7 = { c: { n: 'do', f: 'C5', btn: 'x', dir: 'left', L: 'X' }, d: { n: 're', f: 'D5', btn: 'a', dir: 'down', L: 'A' },
             e: { n: 'mi', f: 'E5', btn: 'bRojo', dir: 'right', L: 'B' }, g: { n: 'sol', f: 'G5', btn: 'y', dir: 'up', L: 'Y' } };
const POS7 = { g: [0, -1], c: [-1, 0], e: [1, 0], d: [0, 1] };   // rombo, como los botones del joystick
const COL7 = { g: '#ffd23f', c: '#3f6fe0', e: '#e8463a', d: '#3cb44b' };   // solo para el Simon
const MEL7 = {
  abrir:     { n: 'Abrir', s: 'cdeg', rev: 'Cerrar' },
  curar:     { n: 'Curar', s: 'egec', rev: 'Deshacer' },
  crecer:    { n: 'Crecer', s: 'cceg', rev: 'Achicar' },
  corazones: { n: 'Corazones', s: 'gege', rev: 'Corazones al revés' },
  mariposas: { n: 'Mariposas', s: 'dedc', rev: 'Mariposas al revés' },
  baile:     { n: 'Baile', s: 'ggdc', rev: 'Baile al revés' },
};
const nombresNotas = s => s.split('').map(k => N7[k].n).join(', ');
const reves = s => s.split('').reverse().join('');
const mel7 = () => E.f.mel7 || (E.f.mel7 = []);
function aprender7(m) { if (!mel7().includes(m)) { mel7().push(m); guardarAv(); } }
function tocarNota7(k, t0, largo = 0.5) {   // como una marimba: se distingue de los sonidos de siempre
  audioInit(); if (!AC) return; t0 = t0 || now() + 0.03;
  const f = NOTE(N7[k].f);
  tone(f, t0, largo, 'triangle', 0.24); tone(f * 2, t0, largo * 0.6, 'sine', 0.08); tone(f * 4, t0, 0.08, 'sine', 0.04);
}
function notaApretada() { for (const k in N7) if (inp.p[N7[k].btn] || inp.p[N7[k].dir]) return k; return null; }

// rombo de notas: luces = { k: 0..1 } ; colores = solo en el Simon
function dibujarRombo(cx, cy, r, luces = {}, colores = false, rb = 9) {
  const bola = (x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };
  for (const k in POS7) {
    const [px, py] = POS7[k], x = cx + px * r, y = cy + py * r, on = luces[k] || 0, an = Math.max(0, N7[k].n.length * 4 + 1 - rb);   // "sol" es más largo: la bolita se estira
    ctx.fillStyle = '#28180f'; bola(x, y, rb + an + 2 + on * 2, rb + 2 + on * 2);
    ctx.fillStyle = colores ? COL7[k] : '#cdbb94'; ctx.globalAlpha = colores ? 0.55 + on * 0.45 : 1; bola(x, y, rb + an + on * 2, rb + on * 2); ctx.globalAlpha = 1;
    if (on) { ctx.fillStyle = `rgba(255,255,255,${on * 0.7})`; bola(x, y, rb + an + on * 2, rb + on * 2); }
    drawTextCenter(N7[k].n, x, y - 3, '#28180f');
  }
}
// el machete: siempre en una esquina, qué nota es cada botón
function machete() {
  if (!F('notas7') || (cmd && cmd.tapa)) return;
  panel(2, 2, 62, 62, 'rgba(40,24,15,0.8)', '#c9a24a');
  dibujarRombo(33, 33, 19, {}, false, 9);
}

// ---------- La caracola en esta isla: se toca libre y, al hacer una pausa, se fija si salió una melodía ----------
const _abrirCar7 = abrirCaracola, _updCar7 = updateCaracola, _dibCar7 = dibujarCaracola;
abrirCaracola = function (fc) {
  if (E.cap !== 7) return _abrirCar7(fc);
  if (!F('caracola')) { correr(decir('Todavía no tengo nada para tocar.')); return; }
  car = { c7: true, notas: [], t: 0, pausa: 0, luz: {} }; modo = 'caracola'; bajarMusica();
};
updateCaracola = function (dt) {
  if (!car || !car.c7) return _updCar7(dt);
  car.t += dt; for (const k in car.luz) car.luz[k] = Math.max(0, car.luz[k] - dt * 3);
  if (car.fin) { car.fin -= dt; if (car.fin <= 0) { const r = car.res; cerrarCaracola(); correr(tocar7(r)); } return; }
  if (inp.p.start || (car.t > 0.3 && !car.notas.length && car.t > 6)) { cerrarCaracola(); return; }
  const k = car.t > 0.15 ? notaApretada() : null;
  if (k) { car.notas.push(k); car.luz[k] = 1; car.pausa = 0; tocarNota7(k); if (car.notas.length > 10) car.notas.shift(); }
  if (car.notas.length) car.pausa += dt;
  if (car.notas.length && car.pausa > 1.1) {
    const ult = car.notas.slice(-4).join('');
    let res = null;
    for (const m in MEL7) { if (MEL7[m].s === ult) res = { m, rev: false }; else if (reves(MEL7[m].s) === ult) res = { m, rev: true }; }
    car.res = res || { m: null };
    car.fin = res ? 0.6 : 0.3;
    if (res) [0, 4, 7].forEach((st, i) => tone(NOTE('C6') * Math.pow(2, st / 12), now() + i * 0.06, 0.2, 'sine', 0.05));
  }
};
dibujarCaracola = function () {
  if (!car || !car.c7) return _dibCar7();
  ctx.fillStyle = 'rgba(20,12,5,0.55)'; ctx.fillRect(0, 0, W, H);
  dibujarRombo(160, 58, 30, car.luz, false, 13);
  // las notas que va tocando (con su nombre)
  const ult = car.notas.slice(-8);
  ult.forEach((k, i) => { const x = 160 + (i - (ult.length - 1) / 2) * 24; panel(x - 10, 102, 20, 14, 'rgba(40,24,15,0.9)', '#c9a24a'); drawTextCenter(N7[k].n, x, 105, '#ffe6a0'); });
  drawTextCenter(car.notas.length ? 'Seguí tocando o esperá...' : 'X do · A re · B mi · Y sol', 160, 122, '#ffe6a0', 1, '#28180f');
  drawTextCenter('Start para salir', 160, 168, '#ffe6a0', 1, '#28180f');
  // las melodías que ya sabe: un cartel a cada costado, el nombre arriba y sus notas abajo (así nunca se pisan)
  const L = mel7();
  [0, 1].forEach(lado => {
    const M = L.filter((m, i) => i % 2 === lado); if (!M.length) return;
    const x = lado ? 206 : 2; panel(x, 16, 112, M.length * 26 + 6, 'rgba(40,24,15,0.92)', '#c9a24a');
    M.forEach((m, i) => { drawText(MEL7[m].n, x + 4, 21 + i * 26, '#ffd23f'); drawText(MEL7[m].s.split('').map(k => N7[k].n).join(' '), x + 4, 32 + i * 26, '#fff3c8'); });
  });
};
// qué pasa al tocar una melodía: primero pregunta a la sala, si no, los efectos lindos
function tocar7(r) {
  if (!r || !r.m) return (function* () { yield D('cata', 'contento', ['Suena lindo... pero no pasó nada.', 'Tralalá. ¿Será otra melodía?'][Math.floor(Math.random() * 2)]); })();
  const s = esc.tocar7 && esc.tocar7(r.m, r.rev);
  if (s) return s;
  const m = r.m;
  if (m === 'corazones') return (function* () { fxCorazones(r.rev); yield ESPERA(1.2); yield D('cata', 'riendo', r.rev ? '¡Llueven corazones!' : '¡Corazones por todos lados!'); })();
  if (m === 'mariposas') return (function* () { fxMariposas(); yield ESPERA(1.2); yield D('cata', 'riendo', '¡Mariposas de colores! ¡Qué lindas!'); })();
  if (m === 'baile') return (function* () { yield* fxBaile(); })();
  if (m === 'curar' && !r.rev && F('chipHerido') && !F('chipCurado')) return curarChip();
  if (m === 'curar' && !r.rev) return (function* () { fxBrillitos(cata.x, piso() - 20); yield D('cata', 'contento', 'Una musiquita que cura. Pero acá nadie está lastimado.'); })();
  if (m === 'abrir') return decir(r.rev ? 'Acá no hay nada abierto para cerrar.' : 'Acá no hay ninguna puerta para abrir.');
  if (m === 'crecer') return decir(r.rev ? 'Mmm, acá no hay nada que achicar.' : 'Acá no hay ninguna planta para hacer crecer.');
  return decir('Suena lindo, pero acá no pasa nada.');
}
// ---------- Efectos lindos (para Cata, aunque no sirvan para pasar el nivel) ----------
function fxCorazones(lluvia) {
  const L = Array.from({ length: 22 }, (_, i) => ({ x: Math.random() * W, y: lluvia ? -10 - Math.random() * 60 : piso() - Math.random() * 30, v: 25 + Math.random() * 30, f: Math.random() * 6, c: ['#ff4d6d', '#ff8fb1', '#e8463a'][i % 3] }));
  efecto({ dur: 3, draw() { for (const h of L) { const y = lluvia ? h.y + h.v * this.t * 1.5 : h.y - h.v * this.t; const x = h.x + Math.sin(this.t * 3 + h.f) * 6; corazonPix7(x, y, h.c, this.t > 2.4 ? (3 - this.t) / 0.6 : 1); } } });
  [0, 4, 7, 12].forEach((st, i) => tone(NOTE('G5') * Math.pow(2, st / 12), now() + i * 0.09, 0.25, 'sine', 0.06));
}
function corazonPix7(x, y, c, a) {
  ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = c; x = Math.round(x); y = Math.round(y);
  ctx.fillRect(x - 3, y - 2, 2, 2); ctx.fillRect(x + 1, y - 2, 2, 2); ctx.fillRect(x - 4, y - 1, 8, 2); ctx.fillRect(x - 3, y + 1, 6, 1); ctx.fillRect(x - 2, y + 2, 4, 1); ctx.fillRect(x - 1, y + 3, 2, 1);
  ctx.globalAlpha = 1;
}
function fxMariposas() {
  const L = Array.from({ length: 12 }, (_, i) => ({ x: cata.x + (Math.random() - 0.5) * 40, y: piso() - 10, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 30, c: ['#ff8fb1', '#ffd23f', '#8fd4f5', '#c9a8f0', '#a8e890'][i % 5], f: Math.random() * 6 }));
  efecto({ dur: 4, draw() { for (const b of L) { const x = b.x + b.vx * this.t + Math.sin(this.t * 2 + b.f) * 10, y = b.y + b.vy * this.t + Math.sin(this.t * 4 + b.f) * 4, ab = Math.abs(Math.sin(this.t * 14 + b.f)); ctx.globalAlpha = this.t > 3.4 ? (4 - this.t) / 0.6 : 1; ctx.fillStyle = b.c; ctx.fillRect(Math.round(x - 1 - 3 * ab), Math.round(y - 2), Math.round(3 * ab) + 1, 3); ctx.fillRect(Math.round(x + 1), Math.round(y - 2), Math.round(3 * ab) + 1, 3); ctx.fillStyle = '#28180f'; ctx.fillRect(Math.round(x), Math.round(y - 2), 1, 4); ctx.globalAlpha = 1; } } });
}
function fxBrillitos(x, y) { efecto({ dur: 1.2, draw() { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + this.t * 3, r = 6 + this.t * 20; dibujarBrillo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7); } } }); }
function* fxBaile() {
  const quien = Object.keys(ACT);
  const conf = Array.from({ length: 30 }, (_, i) => ({ x: Math.random() * W, y: -Math.random() * 40, v: 30 + Math.random() * 40, c: ['#ff4d6d', '#ffd23f', '#3cb44b', '#3f6fe0', '#c9a8f0'][i % 5] }));
  efecto({ dur: 3, draw() { for (const p of conf) { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x + Math.sin(this.t * 4 + p.v) * 4), Math.round(p.y + p.v * this.t), 2, 3); } } });
  for (let i = 0; i < 8; i++) {
    const t0 = now(); tocarNota7('cgedc'[i % 5], t0, 0.18);
    cata.dir *= -1; for (const id of quien) { const a = ACT[id]; if (a && a.vis !== false) a.dir *= -1; }
    yield ESPERA(0.22);
  }
  yield D('cata', 'riendo', '¡A bailar! ¡Uno, dos, uno, dos!');
}

// ---------- ECO: algo toca una melodía y Cata la repite de oído ----------
// La ayuda es de a poquito: 2 errores → suena más lento; 3 → se ilumina la primera nota; después, una nota más por intento.
function ECO(seq, o = {}) {
  return { tapa: true, fase: 'escucha', i: 0, t: -0.6, errores: 0, hecho: 0, luz: {}, nTxt: o.titulo || 'Escuchá y repetí',
    paso() { return this.errores >= 2 ? 0.75 : 0.5; },
    pistas() { return Math.max(0, this.errores - 2); },
    update(dt) {
      for (const k in this.luz) this.luz[k] = Math.max(0, this.luz[k] - dt * 3);
      if (inp.p.start) { this.valor = false; return true; }
      if (this.fase === 'escucha') {
        this.t += dt;
        if (this.t >= 0 && this.i < seq.length) {
          const k = seq[this.i]; tocarNota7(k, null, this.paso() * 0.9);
          if (this.i < this.pistas()) this.luz[k] = 1;
          if (o.alSonar) o.alSonar(this.i);
          this.i++; this.t = -this.paso();
        } else if (this.i >= seq.length && this.t >= 0) { this.fase = 'turno'; this.hecho = 0; if (o.reiniciar) o.reiniciar(); }
        return false;
      }
      if (this.fase === 'bien') { this.t += dt; if (this.t > 0.9) { this.valor = true; return true; } return false; }
      if (this.fase === 'mal') { this.t += dt; if (this.t > 0.9) { this.fase = 'escucha'; this.i = 0; this.t = -0.3; } return false; }
      const k = notaApretada(); if (!k) return false;
      tocarNota7(k); this.luz[k] = 1;
      if (k === seq[this.hecho]) {
        this.hecho++; if (o.onNota) o.onNota(this.hecho);
        if (this.hecho >= seq.length) { this.fase = 'bien'; this.t = 0; SFX.victoria(); }
      } else { this.errores++; this.fase = 'mal'; this.t = 0; tone(150, now() + 0.1, 0.25, 'square', 0.05); if (o.alFallar) o.alFallar(); }
      return false;
    },
    draw() {
      const an = Math.max(200, textWidth(this.nTxt) + 12); panel(160 - an / 2, 96, an, 82, 'rgba(40,24,15,0.9)', '#c9a24a');
      drawTextCenter(this.nTxt, 160, 100, '#ffe6a0');
      dibujarRombo(100, 142, 21, this.luz, false, 10);
      // casilleros: cuántas notas tiene (sin decir cuáles)
      for (let i = 0; i < seq.length; i++) { const x = 140 + i * (100 / Math.max(6, seq.length)), y = 120; ctx.fillStyle = i < (this.fase === 'escucha' ? 0 : this.hecho) ? '#ffd23f' : '#5a4430'; ctx.beginPath(); ctx.arc(x + 4, y + 4, 4, 0, 7); ctx.fill(); }
      const t = this.fase === 'escucha' ? 'Escuchá...' : this.fase === 'mal' ? '¡Uy! Escuchá otra vez' : this.fase === 'bien' ? '¡Muy bien!' : '¡Ahora vos!';
      drawText(t, 140, 140, this.fase === 'mal' ? '#ff9a8a' : '#ffffff');
      drawText('Start: dejar', 140, 160, '#a08060');
    } };
}
// ---------- SIMON: la secuencia crece de 4 a 10 notas, con colores y notas juntos ----------
function SIMON(o = {}) {
  const sec = []; while (sec.length < 4) sec.push('cdeg'[Math.floor(Math.random() * 4)]);
  return { tapa: true, sec, ronda: 0, fase: 'escucha', i: 0, t: -0.8, hecho: 0, seguidos: 0, luz: {},
    paso() { return this.seguidos >= 3 ? 0.7 : Math.max(0.38, 0.55 - this.ronda * 0.02); },
    update(dt) {
      for (const k in this.luz) this.luz[k] = Math.max(0, this.luz[k] - dt * 2.5);
      if (inp.p.start) { this.valor = false; return true; }
      if (this.fase === 'escucha') {
        this.t += dt;
        if (this.t >= 0 && this.i < sec.length) { const k = sec[this.i]; tocarNota7(k, null, this.paso() * 0.8); this.luz[k] = 1; this.i++; this.t = -this.paso(); }
        else if (this.i >= sec.length && this.t >= 0) { this.fase = 'turno'; this.hecho = 0; }
        return false;
      }
      if (this.fase === 'bien') {
        this.t += dt;
        if (this.t > 1.1) {
          this.ronda++; if (o.onRonda) o.onRonda(this.ronda);
          if (sec.length >= 10) { this.valor = true; return true; }
          sec.push('cdeg'[Math.floor(Math.random() * 4)]); this.fase = 'escucha'; this.i = 0; this.t = -0.6;
        }
        return false;
      }
      if (this.fase === 'mal') { this.t += dt; if (this.t > 1) { this.fase = 'escucha'; this.i = 0; this.t = -0.4; } return false; }
      const k = notaApretada(); if (!k) return false;
      tocarNota7(k); this.luz[k] = 1;
      if (k === sec[this.hecho]) { this.hecho++; if (this.hecho >= sec.length) { this.fase = 'bien'; this.t = 0; this.seguidos = 0; [0, 4, 7].forEach((st, i) => tone(NOTE('C6') * Math.pow(2, st / 12), now() + 0.2 + i * 0.07, 0.2, 'triangle', 0.07)); } }
      else { this.seguidos++; this.fase = 'mal'; this.t = 0; tone(150, now() + 0.1, 0.25, 'square', 0.05); }
      return false;
    },
    draw() {
      panel(78, 26, 164, 136, 'rgba(40,24,15,0.92)', '#c9a24a');
      drawTextCenter('Candado musical', 160, 30, '#ffe6a0'); drawTextCenter(`Ronda ${Math.min(7, this.ronda + 1)} de 7`, 160, 40, '#c9a24a');
      dibujarRombo(160, 96, 28, this.luz, true, 13);
      const t = this.fase === 'escucha' ? 'Mirá y escuchá...' : this.fase === 'mal' ? '¡Uy! Otra vez' : this.fase === 'bien' ? '¡Bien!' : `¡Tu turno! (${sec.length} notas)`;
      drawTextCenter(t, 160, 141, this.fase === 'mal' ? '#ff9a8a' : '#ffffff');
      drawTextCenter('Start: dejar', 160, 151, '#a08060');
    } };
}

// ---------- Ayuda comunes de las salas ----------
const conChip = (x, dir = 1) => ({ id: 'chip', spr: F('chipCurado') ? 'chipv' : 'chip', x, dir });
const conCoco = (x) => F('cocoLibre') && !F('fin7') ? [{ id: 'coco', x, y: 40, dir: 1 }] : [];
const SALA7 = (o) => Object.assign({ piso: 160, inicio: 24, musica: 'silencio', dibujarFrente() { machete(); } }, o);
function* cocoDice7(txt) { if (F('cocoLibre')) yield D('coco', 'riendo', '¡Cra! ' + txt); }

// ---------- PRÓLOGO EN EL BARCO ----------
ESC.tcubierta = {
  fondo: 'cubierta', piso: 170, inicio: 60, musica: 'historieta',
  actores: () => [{ id: 'nico', x: 150, dir: -1 }, { id: 'caro', x: 180, dir: -1 }, { id: 'chip', x: 215, dir: -1 },
                  { id: 'mia', x: 248, dir: -1 }, { id: 'iony', x: 272, dir: -1 }, { id: 'coco', x: 87, y: 23, capa: 1 }],
  entrar: function* () {
    if (F('intro7')) { yield IR('tentrada', 40); return; }
    yield ESPERA(0.5);
    yield D('caro', 'contento', 'Los seis fragmentos apuntan a esa isla llena de selva. ¡Y hay un templo en el medio!');
    yield D('mia', 'contento', 'Dicen que es un templo de música. Que adentro todo funciona con melodías.');
    yield D('cata', 'enojado', 'Y ahí está el séptimo fragmento. ¡Con cada pedacito estamos más cerca de Papá!');
    yield D('nico', 'riendo', 'Un templo... ¿tendrá un tesoro? ¿Tendrá comida?');
    yield D('chip', 'contento', 'Yo voy con Cata. Si hay que levantar piedras, para eso estoy.');
    setF('intro7');
    yield CARTEL('El Estrella del Mar llega a la Isla Musical...', 2.8);
    yield IR('tentrada', 40);
  },
};

// ---------- LA ENTRADA DEL TEMPLO ----------
ESC.tentrada = SALA7({
  fondo: 't_entrada', piso: 162, xmin: 10,
  salidas: { der: { a: 'tpuerta', x: 20, si: () => F('notas7'), no: 'Primero quiero ver qué pasa acá.' } },
  actores: () => F('notas7') ? [conChip(60)] : [{ id: 'chip', x: 70, dir: 1 }, { id: 'coco', x: 100, y: 40, dir: 1 }, { id: 'nico', x: 140, dir: 1 }, { id: 'caro', x: 165, dir: 1 }, { id: 'mia', x: 190, dir: 1 }, { id: 'iony', x: 212, dir: 1 }],
  entrar: function* () { if (!F('notas7')) yield* llegadaTemplo(); },
  cosas: [
    { id: 'tablilla', n: 'Tablilla', x: 238, y: 122, a: function* () {
        yield D('cata', 'sorprendido', 'Una tablilla de piedra con notas escritas: sol, mi, sol, mi. Y un dibujo de corazones.');
        if (!mel7().includes('corazones')) { aprender7('corazones'); yield D('narrador', '', 'Aprendiste la melodía de los Corazones: sol, mi, sol, mi. Tocala con la caracola (Y).'); }
      } },
    { id: 'tucan', n: 'Tucán', x: 288, y: 40, a: function* () {
        if (mel7().includes('mariposas')) { yield D('cata', 'riendo', 'El tucán sigue cantando su canción de mariposas.'); return; }
        yield D('cata', 'contento', 'El tucán canta una melodía. ¡A ver si la saco de oído!');
        const ok = yield ECO('dedc', { titulo: 'El tucán canta. ¡Repetila!' });
        if (ok) { aprender7('mariposas'); fxMariposas(); yield ESPERA(0.8); yield D('cata', 'riendo', '¡Aprendí la melodía de las Mariposas!'); }
      } },
    { id: 'bote', n: 'Barco', x: 22, y: 140, a: function* () { yield IR('tcamarote', 92); } },
  ],
});
function* llegadaTemplo() {
  yield ESPERA(0.4);
  yield D('cata', 'sorprendido', '¡Qué templo enorme! Y está todo tallado con notas musicales.');
  yield D('coco', 'riendo', '¡Cra! Cata, probá la caracola acá. Dicen que en esta isla suena distinto.');
  setF('caracola');
  for (const k of 'cdeg') { tocarNota7(k); yield ESPERA(0.45); }
  yield D('cata', 'sorprendido', '¡Uy, acá suena distinto! No suenan la ballena ni la gaviota... ¡salen notas de verdad!');
  yield D('coco', 'contento', '¡Cra! Son cuatro notas, una por botón. Mirá: el de la izquierda, X, es DO.');
  tocarNota7('c'); yield ESPERA(0.5);
  yield D('coco', 'contento', 'El de abajo, A, es RE.'); tocarNota7('d'); yield ESPERA(0.5);
  yield D('coco', 'contento', 'El de la derecha, B, es MI.'); tocarNota7('e'); yield ESPERA(0.5);
  yield D('coco', 'contento', 'Y el de arriba, Y, es SOL. ¡Do, re, mi, sol!'); tocarNota7('g'); yield ESPERA(0.5);
  setF('notas7');
  yield D('narrador', '', 'En la esquina vas a tener siempre el machete con qué nota es cada botón. Con Y abrís la caracola y tocás; con Start la cerrás.');
  yield D('nico', 'riendo', '¡El fragmento debe estar adentro! ¡El último que llega es un huevo podrido!');
  yield D('coco', 'sorprendido', '¡Cra! ¡Esperen! ¡Esperen que esto es un templo musical!');
  yield VIDEO('llegada_templo');
  for (const id of ['nico', 'caro', 'mia', 'iony', 'coco']) { const a = ACT[id]; if (a) a.x = 400; }
  for (let i = 0; i < 3; i++) { noise(now(), 0.35, 0.14, 120); yield ESPERA(0.35); }
  yield D('caro', 'sorprendido', '¡Cata! ¡Se cerraron las puertas! ¡Quedamos encerrados todos juntos en una sala!');
  yield D('coco', 'sorprendido', '¡Cra! ¡Y yo quedé solo, del otro lado de otra puerta!');
  yield D('chip', 'sorprendido', 'Yo me quedé afuera porque estaba atándome los cordones... ¡Uf!');
  yield D('cata', 'contento', '¡Aguanten! ¡Vamos a rescatarlos, Chip!');
  for (const id of ['nico', 'caro', 'mia', 'iony', 'coco']) delete ACT[id];
  yield D('narrador', '', 'Entrá al templo, a la derecha. La tablilla y el tucán tienen melodías lindas para aprender.');
}

// ---------- 1a. LA SALA DE LA PUERTA ----------
ESC.tpuerta = SALA7({
  fondo: 't_puerta', piso: 160,
  salidas: { izq: { a: 'tentrada', x: 300, dir: -1 }, der: { a: 'ttrampilla', x: 40, si: () => F('puerta7'), no: 'La puerta está cerrada. Alrededor del marco hay notas escritas.' } },
  actores: () => [conChip(46)],
  dibujarFondo() {
    // las notas escritas alrededor del marco de la puerta
    if (F('puerta7')) ctx.drawImage(IMG.fondo_t_puerta_abierta, 0, 0);
    const L = ['do', 're', 'mi', 'sol'];
    L.forEach((n, i) => { const x = 246 + i * 19, y = 28 + Math.abs(i - 1.5) * 4; ctx.fillStyle = 'rgba(40,24,15,0.8)'; ctx.fillRect(x - 9, y - 2, 18, 11); drawTextCenter(n, x, y, '#ffe6a0'); });
  },
  tocar7(m, rev) {
    if (m !== 'abrir') return null;
    if (rev) return decir(F('puerta7') ? 'Mejor la dejo abierta.' : 'Ya está cerrada.');
    if (F('puerta7')) return decir('¡Ya está abierta!');
    return (function* () { setF('puerta7'); aprender7('abrir'); noise(now(), 0.6, 0.1, 200); fxBrillitos(278, 90); yield ESPERA(0.8); yield D('cata', 'riendo', '¡Se abrió! ¡Do, re, mi, sol abre puertas!'); })();
  },
  cosas: [
    { id: 'puerta', n: 'Puerta', x: 278, y: 96, a: function* () {
        if (F('puerta7')) { yield IR('ttrampilla', 40); return; }
        yield D('cata', 'contento', 'Alrededor del marco hay notas escritas: do, re, mi, sol. ¿Y si las toco con la caracola?');
        aprender7('abrir');
      } },
  ],
});
// ---------- 1b. LA TRAMPILLA: la puerta se cierra sola, sonando al revés ----------
ESC.ttrampilla = SALA7({
  fondo: 't_trampilla', piso: 160, inicio: 40,
  xmax: () => F('trampilla7') ? 314 : 112, pared: '¡Un pozo enorme! Es una trampilla abierta.',
  salidas: { izq: { a: 'tpuerta', x: 250, dir: -1, si: () => F('trampilla7'), no: '¡La puerta se cerró detrás mío! No se abre de este lado.' },
             der: { a: 'ttrampa', x: 24, si: () => F('cocoLibre'), no: 'Primero quiero ayudar a Coco.' } },
  actores: () => [conChip(28)].concat(F('cocoLibre') ? conCoco(60) : [{ id: 'coco', x: 284, y: 22, dir: -1 }]),
  update(dt) {
    if (F('trampilla7') || ocupado()) return;
    this.tt = (this.tt || 0) + dt;
    if (this.tt > 35 && !this.p1) { this.p1 = true; correr(function* () { yield D('coco', 'sorprendido', '¡Cra! Esa música cuando se cerró la puerta... me sonó conocida. ¡Pero al revés!'); }); }
    if (this.tt > 75 && !this.p2) { this.p2 = true; correr(function* () { yield D('coco', 'contento', '¡Cra! Abrir era do, re, mi, sol. ¿Y si la tocás al revés, empezando por el final?'); }); }
  },
  dibujarFondo() {
    // la trampilla del piso
    const k = F('trampilla7') ? 0 : 1;
    if (k) { ctx.fillStyle = '#0a0503'; ctx.fillRect(122, 150, 70, 18); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(118, 148, 78, 2); ctx.fillRect(118, 168, 78, 2); }
    else { ctx.fillStyle = '#7a6a50'; ctx.fillRect(122, 150, 70, 18); ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 1; ctx.strokeRect(122.5, 150.5, 69, 17); ctx.beginPath(); ctx.moveTo(157, 150); ctx.lineTo(157, 168); ctx.stroke(); }
    // la jaula de Coco
    if (!F('cocoLibre')) { ctx.strokeStyle = '#8a7a60'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(270 + i * 6, 112); ctx.lineTo(270 + i * 6, 158); ctx.stroke(); } ctx.fillStyle = '#6a5a40'; ctx.fillRect(266, 110, 38, 3); ctx.fillRect(266, 157, 38, 3); }
  },
  entrar: function* () {
    if (F('llegoTrampilla')) return;
    setF('llegoTrampilla'); ESC.ttrampilla.tt = 0;
    yield ESPERA(0.4);
    for (const k of reves('cdeg')) { tocarNota7(k, null, 0.45); yield ESPERA(0.42); }
    noise(now(), 0.4, 0.16, 110); yield ESPERA(0.5);
    yield D('cata', 'sorprendido', '¡PUM! ¡La puerta se cerró sola detrás mío! ¿Escuchaste esa musiquita, Chip?');
    yield D('chip', 'sorprendido', '¡Y hay un pozo enorme en el piso! No llegamos al otro lado.');
    yield D('coco', 'riendo', '¡Cra! ¡Cata! ¡Acá estoy, encerrado en una jaula, del otro lado del pozo!');
  },
  tocar7(m, rev) {
    if (m === 'abrir' && rev && !F('trampilla7')) return (function* () {
      setF('trampilla7'); aprender7('abrir'); noise(now(), 0.5, 0.1, 300); yield ESPERA(0.6);
      yield D('cata', 'riendo', '¡La trampilla se cerró! ¡La melodía al revés hace lo contrario: abrir al revés es cerrar!');
      yield D('narrador', '', '¡Descubriste el secreto del templo! Toda melodía tocada al revés hace lo contrario.');
    })();
    if (m === 'abrir' && !rev) return decir(F('trampilla7') ? 'Mejor no la abro otra vez.' : 'Uy, el pozo se abrió más todavía... ¡Mejor al revés!');
    return null;
  },
  cosas: [
    { id: 'pozo', n: 'Trampilla', x: 116, y: 150, si: () => !F('trampilla7'), a: ['Un pozo enorme. Es una trampilla abierta.', '¿Cómo cierro una trampilla con música?'] },
    { id: 'jaula', n: 'Jaula de Coco', x: 286, y: 108, si: () => !F('cocoLibre'), a: function* () {
        if (!F('trampilla7')) { yield D('cata', 'triste', 'No llego, está del otro lado del pozo.'); return; }
        setF('cocoLibre'); SFX.victoria(); delete ACT.coco; ACT.coco = mkAct({ id: 'coco', x: 286, y: 30, dir: -1 });
        yield D('coco', 'riendo', '¡Cra! ¡Libre! ¡Gracias, Cata! Ahora voy con ustedes.');
        yield D('coco', 'contento', 'Te enseño una que me sé: la del Baile. Sol, sol, re, do. ¡Probala cuando quieras!');
        aprender7('baile');
      } },
  ],
});

// ---------- 2. LA TRAMPA: Chip se lastima, el arpa enseña a curar ----------
ESC.ttrampa = SALA7({
  fondo: 't_trampa', piso: 163,
  salidas: { izq: { a: 'ttrampilla', x: 290, dir: -1 }, der: { a: 'tcofre', x: 24, si: () => F('chipCurado'), no: '¡No puedo dejar a Chip así!' } },
  actores: () => [{ id: 'chip', spr: F('chipCurado') ? 'chipv' : 'chip', x: F('chipHerido') ? 120 : 40, dir: 1 }].concat(conCoco(70)),
  entrar: function* () {
    if (F('chipHerido')) return;
    yield ESPERA(0.3);
    yield D('chip', 'contento', 'Dejá, Cata, yo voy adelante. ¡Para eso soy fuerte!');
    yield CAMINA('chip', 120, 50);
    noise(now(), 0.15, 0.1, 400); yield ESPERA(0.1);
    for (let i = 0; i < 5; i++) { tone(1400 - i * 120, now(), 0.08, 'square', 0.04); yield ESPERA(0.08); }
    setF('chipHerido');
    yield D('chip', 'dolor', '¡Ay! ¡Una baldosa suelta y me tiraron dardos de juguete! ¡Ay, mi patita!');
    yield D('cata', 'triste', '¡Chip! ¿Te duele mucho?');
    yield D('coco', 'contento', '¡Cra! Esa arpa tallada en la pared... dicen que su música cura. ¡Tocala, Cata!');
  },
  cosas: [
    { id: 'arpa', n: 'Arpa tallada', x: 132, y: 110, a: function* () {
        if (F('chipCurado')) { yield D('cata', 'contento', 'Gracias, arpa. Ya sé tu melodía.'); return; }
        if (!F('chipHerido')) return;
        yield D('cata', 'contento', 'El arpa suena solita cuando la toco. ¡A ver si la saco de oído!');
        const ok = yield ECO(MEL7.curar.s, { titulo: 'El arpa toca. ¡Repetila!' });
        if (ok) { aprender7('curar'); yield* curarChip(); }
      } },
    { id: 'chip', act: 'chip', n: 'Chip', y: 120, si: () => F('chipHerido'), a: function* () {
        if (F('chipCurado')) { yield D('chip', 'aliviado', 'Ya no me duele tanto. Pero no puedo hacer fuerza con esta patita.'); return; }
        yield D('chip', 'dolor', 'Ay, ay... Fijate el arpa de la pared, Cata.');
      } },
  ],
});
function* curarChip() {
  setF('chipCurado'); fxBrillitos(ACT.chip ? ACT.chip.x : 120, piso() - 25); yield ESPERA(0.8);
  if (ACT.chip) ACT.chip.spr = 'chipv';
  yield D('cata', 'riendo', '¡Aprendí la melodía de Curar: mi, sol, mi, do!');
  yield D('chip', 'aliviado', '¡Gracias, Cata! Me vendé la patita. Ya no me duele tanto... pero no voy a poder hacer fuerza por un rato.');
}

// ---------- 3. EL COFRE: Chip no puede empujar; la enredadera sirve de escalera ----------
ESC.tcofre = SALA7({
  fondo: 't_cofre', piso: 165,
  salidas: { izq: { a: 'ttrampa', x: 290, dir: -1 } },
  actores: () => [conChip(70)].concat(conCoco(100)),
  dibujarFondo() { if (F('enredadera7')) { const im = IMG.c7_enredadera; if (im) ctx.drawImage(im, 196, 152 - im.height); } },
  tocar7(m, rev) {
    if (m !== 'crecer') return null;
    if (!rev && !F('enredadera7')) return (function* () { yield* crecerEnredadera(); })();
    if (rev && F('enredadera7')) return decir('Mejor la dejo grande, ¡la necesitamos para trepar!');
    return null;
  },
  cosas: [
    { id: 'cofre', n: 'Cofre gigante', x: 160, y: 130, a: function* () {
        if (F('enredadera7')) { yield D('cata', 'contento', 'No hace falta moverlo. ¡Pasamos por arriba!'); return; }
        yield D('cata', 'contento', 'El cofre tapa la puerta. Chip, ¿lo podés correr?');
        yield D('chip', 'empuja', '¡Mmmmf! ¡Ay! No puedo, Cata. Con la patita vendada no tengo fuerza.');
        yield D('cata', 'contento', 'Bueno... ¿y si en vez de correrlo, pasamos por arriba? Pero está muy alto.');
      } },
    { id: 'maceta', n: 'Maceta', x: 208, y: 140, a: function* () {
        if (F('enredadera7')) { yield D('cata', 'riendo', '¡Qué enredadera más alta! Sirve de escalera.'); return; }
        if (mel7().includes('crecer')) { yield D('cata', 'contento', 'Una maceta con un brotecito. ¿Y si toco la de Crecer?'); return; }
        yield D('cata', 'sorprendido', 'Un brotecito en la maceta... ¡y tararea una melodía! A ver si la repito.');
        const ok = yield ECO(MEL7.crecer.s, { titulo: 'El brotecito tararea. ¡Repetila!' });
        if (ok) { aprender7('crecer'); yield* crecerEnredadera(); }
      } },
    { id: 'enredadera', n: 'Trepar', x: 212, y: 90, si: () => F('enredadera7'), a: function* () {
        yield D('cata', 'riendo', '¡Arriba, Chip! Trepamos y saltamos del otro lado del cofre.');
        yield IR('tpuente', 30);
      } },
  ],
});
function* crecerEnredadera() {
  setF('enredadera7'); aprender7('crecer');
  efecto({ dur: 1.5, draw() { const im = IMG.c7_enredadera; if (!im) return; const h = Math.round(im.height * Math.min(1, this.t / 1.2)); ctx.drawImage(im, 0, im.height - h, im.width, h, 196, 152 - h, im.width, h); } });
  for (let i = 0; i < 6; i++) { tone(300 + i * 80, now(), 0.15, 'triangle', 0.05); yield ESPERA(0.2); }
  yield D('cata', 'riendo', '¡La enredadera creció hasta arriba! Con la melodía de Crecer: do, do, mi, sol.');
  yield D('chip', 'aliviado', '¡Así no hace falta fuerza! Trepamos y listo.');
}

// ---------- 4. EL PUENTE INVISIBLE: aparece nota por nota ----------
const SEQ_PUENTE = 'cegec';
ESC.tpuente = SALA7({
  fondo: 't_puente', piso: 138, inicio: 30,
  xmax: () => F('puente7') ? 314 : 112, pared: '¡Un abismo! No hay puente...',
  salidas: { izq: { a: 'tcofre', x: 230, dir: -1 }, der: { a: 'testatuas', x: 24, si: () => F('puente7') } },
  actores: () => [conChip(40)].concat(conCoco(70)),
  dibujarFondo() {
    const n = F('puente7') ? SEQ_PUENTE.length : (this.tablas || 0), im = IMG.c7_tabla;
    for (let i = 0; i < n; i++) { const x = 122 + i * 15; if (im) ctx.drawImage(im, x, 133); ctx.globalAlpha = 0.3 + Math.sin(T * 4 + i) * 0.2; ctx.fillStyle = '#ffe680'; ctx.fillRect(x, 131, 18, 2); ctx.globalAlpha = 1; }
  },
  cosas: [
    { id: 'abismo', n: 'Notas flotantes', x: 112, y: 100, si: () => !F('puente7'), a: function* () {
        yield D('cata', 'sorprendido', 'Sobre el abismo flotan notas que suenan... ¡Es una melodía! Si la repito, ¿aparecerá un puente?');
        const S = ESC.tpuente;
        const ok = yield ECO(SEQ_PUENTE, { titulo: 'Las notas suenan. ¡Repetilas!', reiniciar: () => { S.tablas = 0; }, onNota: (h) => { S.tablas = h; }, alFallar: () => { S.tablas = 0; } });
        if (ok) { setF('puente7'); yield D('cata', 'riendo', '¡Apareció el puente! ¡Vamos, Chip!'); }
        else S.tablas = 0;
      } },
  ],
});

// ---------- 5. LAS ESTATUAS QUE CANTAN ----------
const SEQ_ESTATUAS = 'gedcde';
ESC.testatuas = SALA7({
  fondo: 't_estatuas', piso: 165,
  salidas: { izq: { a: 'tpuente', x: 290, dir: -1 }, der: { a: 'tpiedra', x: 24, si: () => F('estatuas7'), no: 'El pasadizo está cerrado. Las estatuas me miran...' } },
  actores: () => [conChip(40)].concat(conCoco(70)),
  dibujarFondo() { if (this.cantan > 0) { this.cantan -= 1 / 60; for (let i = 0; i < 3; i++) { const x = 140 + i * 40 + Math.sin(T * 3 + i) * 3, y = 60 - ((T * 20 + i * 10) % 30); ctx.fillStyle = '#ffe680'; ctx.fillRect(Math.round(x), Math.round(y), 2, 5); ctx.fillRect(Math.round(x) - 2, Math.round(y) + 4, 3, 2); } } },
  cosas: [
    { id: 'estatuas', n: 'Estatuas', x: 160, y: 100, a: function* () {
        if (F('estatuas7')) { yield D('cata', 'riendo', '¡Gracias, estatuas! Cantan re lindo.'); return; }
        yield D('cata', 'contento', 'Tres estatuas de cantores. Si me acerco... ¡cantan!');
        const S = ESC.testatuas;
        const ok = yield ECO(SEQ_ESTATUAS, { titulo: 'Las estatuas cantan. ¡Repetila!', alSonar: () => { S.cantan = 0.5; } });
        if (!ok) return;
        setF('estatuas7'); fxBrillitos(160, 80); noise(now(), 0.6, 0.1, 180);
        yield D('cata', 'riendo', '¡Las estatuas sonríen! Se abrió un pasadizo a la derecha.');
        yield D('coco', 'riendo', '¡Cra! ¡Y te dejaron un regalo: un corazón musical para el cachete!');
        ganarAcc('clavesol'); yield PREMIO('clavesol', true);
      } },
    { id: 'brujulita', n: 'Brújula de piedra', x: 250, y: 118, a: ['Es una brújula de piedra pintada. ¡No es el fragmento de verdad!'] },
  ],
});

// ---------- 6. LA PIEDRA QUE RUEDA: crecer al revés achica ----------
const RAMPA7 = [[48, 76], [108, 78], [210, 150], [320, 156]];   // por dónde rueda la piedra
function puntoRampa(u) {   // u de 0 a 3, por tramos
  const i = Math.min(2, Math.floor(u)), f = u - i, a = RAMPA7[i], b = RAMPA7[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}
ESC.tpiedra = SALA7({
  fondo: 't_piedra', piso: 165,
  xmax: () => F('canica7') ? 314 : 270, pared: '¡La piedra gigante no me deja pasar!',
  salidas: { izq: { a: 'testatuas', x: 290, dir: -1 }, der: { a: 'tguardian', x: 290, dir: -1, si: () => F('canica7') } },
  actores: () => [conChip(36)].concat(conCoco(64)),
  update(dt) {
    if (F('canica7')) return;
    const p = this.pz || (this.pz = { u: 0, trabada: 0, vueltas: 0 });
    if (ocupado() && !this.empezo) return;
    this.empezo = true;
    if (p.u < 1.55) { p.u += dt * (p.u < 1 ? 0.6 : 0.35); if (p.u >= 1.55) { p.trabada = 14; if (!p.aviso) { p.aviso = true; correr(function* () { yield D('chip', 'asustado', '¡Una piedra gigante viene rodando! ¡Se trabó en el escalón! ¡Y yo no la puedo frenar!'); }); } } }
    else if (p.trabada > 0) { if (!ocupado()) p.trabada -= dt; p.tiembla = Math.sin(T * 30) * 1; }
    else { p.u += dt * 0.9; if (p.u >= 3) { p.u = 0; p.vueltas++; p.aviso = true; if (p.vueltas === 1) correr(function* () { yield D('cata', 'sorprendido', '¡Uf! Pasó de largo... ¡y vuelve a aparecer arriba!'); }); if (p.vueltas === 2) correr(cocoDice7('Si Crecer agranda las cosas... ¿qué hará al revés?')); if (p.vueltas === 4) correr(cocoDice7('Crecer era do, do, mi, sol. ¡Tocala empezando por el final!')); } }
  },
  dibujarFondo() {
    if (F('canica7')) { if (!tiene('canica')) { const im = IMG.c7_canica; if (im) ctx.drawImage(im, 200, 158); } return; }
    const p = this.pz || { u: 0 }; const [x, y] = puntoRampa(Math.min(2.999, p.u)), im = IMG.c7_piedra; if (!im) return;
    ctx.save(); ctx.translate(Math.round(x + (p.tiembla || 0)), Math.round(y - im.height / 2)); ctx.rotate(p.u * 4); ctx.drawImage(im, -im.width / 2, -im.height / 2); ctx.restore();
  },
  tocar7(m, rev) {
    if (m !== 'crecer' || F('canica7')) return null;
    if (!rev) return decir('¡No! ¡Si la agrando va a ser todavía más gigante!');
    const S = this;
    return (function* () {
      const p = S.pz || { u: 1.55 }; const [x, y] = puntoRampa(Math.min(2.999, p.u));
      efecto({ dur: 1.2, draw() { const im = IMG.c7_piedra; if (!im) return; const k = Math.max(0.15, 1 - this.t); ctx.drawImage(im, x - im.width * k / 2, y - im.height * k, im.width * k, im.height * k); } });
      setF('canica7'); for (let i = 0; i < 5; i++) { tone(900 - i * 120, now(), 0.12, 'triangle', 0.05); yield ESPERA(0.2); }
      yield D('cata', 'riendo', '¡Crecer al revés achica! ¡La piedra gigante quedó como una canica!');
      yield D('chip', 'aliviado', '¡Sos una genia, Cata!');
    })();
  },
  cosas: [
    { id: 'canica', n: 'Canica', x: 204, y: 150, si: () => F('canica7') && !tiene('canica'), a: function* () { dar('canica'); yield PREMIO('canica'); } },
  ],
});

// ---------- 7. EL GUARDIÁN y el SIMON de las rejas ----------
const BARROTES = 7;
ESC.tguardian = SALA7({
  fondo: 't_guardian', piso: 168, inicio: 280, dir: -1, xmin: 70,
  salidas: { der: { a: 'tpiedra', x: 250, dir: -1, si: () => F('guardian7') || !F('guardianDesperto'), no: '¡El guardián no me deja pasar!' } },
  actores: () => {
    const L = [conChip(300, -1)].concat(conCoco(280));
    if (!F('rejas7')) for (const [id, x] of [['nico', 16], ['caro', 30], ['mia', 44], ['iony', 56]]) L.push({ id, x, dir: 1 });
    else for (const [id, x] of [['nico', 100], ['caro', 125], ['mia', 150], ['iony', 175]]) L.push({ id, x, dir: 1 });
    return L;
  },
  update(dt) {
    const g = this.g || (this.g = { x: 160, f: F('guardian7') ? 3 : 0, t: 0 });
    if (!F('guardianDesperto') || F('guardian7') || ocupado()) return;
    g.t += dt; g.f = 2;
    const d = cata.x - g.x; g.x += Math.sign(d) * Math.min(Math.abs(d), 14 * dt);
    if (Math.abs(d) < 22) {   // la alcanza: la empuja sin lastimarla
      cata.x = Math.min(300, g.x + 70); SFX.bump(); g.x = 150;
      correr(function* () { yield D('cata', 'sorprendido', '¡Uy! ¡Me empujó para atrás! ¡Pero no me lastimó!'); if (!F('pistaGuardian')) { setF('pistaGuardian'); yield* cocoDice7('¡Es de piedra! Curar arregla las cosas... ¿al revés las deshace?'); } });
    }
  },
  dibujarFondo() {
    const g = this.g || { x: 160, f: F('guardian7') ? 3 : 0 }, im = IMG.c7_guardian;
    if (im) { const fw = im.width / 4, f = F('guardian7') ? 3 : g.f; ctx.drawImage(im, f * fw, 0, fw, im.height, Math.round(g.x - fw / 2), (f === 0 ? 150 : 170) - im.height, fw, im.height); }
  },
  dibujarFrente() {
    machete();
    // las rejas de la tripulación (en el arco de la izquierda)
    const abiertos = F('rejas7') ? BARROTES : (this.barrotes || 0);
    ctx.fillStyle = '#5a4a38'; ctx.fillRect(2, 70, 66, 4);
    for (let i = 0; i < BARROTES; i++) { const sube = i < abiertos ? 60 : 0; ctx.fillStyle = '#8a7a60'; ctx.fillRect(6 + i * 9, 74 - sube, 3, 96 - 0); ctx.fillStyle = '#5a4a38'; ctx.fillRect(6 + i * 9, 74 - sube, 3, 2); }
  },
  entrar: function* () {
    if (F('guardianDesperto')) return;
    yield ESPERA(0.4);
    yield D('caro', 'contento', '¡Cata! ¡Acá estamos, atrás de las rejas! ¡Viniste!');
    yield D('cata', 'riendo', '¡Chicos! ¡Ya los saco!');
    for (let i = 0; i < 3; i++) { noise(now(), 0.3, 0.12, 90); yield ESPERA(0.3); }
    yield VIDEO('guardian_despierta');
    const S = ESC.tguardian, g = S.g || (S.g = { x: 160, f: 0, t: 0 }); g.f = 1;
    yield D('chip', 'asustado', '¡La estatua del trono se despertó! ¡Es un guardián de piedra!');
    setF('guardianDesperto');
    yield D('narrador', '', '¡El guardián los persigue! No lastima, pero empuja. ¿Qué melodía lo puede desarmar?');
  },
  tocar7(m, rev) {
    if (m === 'curar' && rev && F('guardianDesperto') && !F('guardian7')) {
      const S = this;
      return (function* () {
        setF('guardian7'); if (S.g) S.g.f = 3;
        for (let i = 0; i < 6; i++) { noise(now(), 0.2, 0.1, 150 + i * 40); yield ESPERA(0.15); }
        yield D('cata', 'riendo', '¡Curar al revés deshace! ¡El guardián se desarmó en piedritas!');
        yield D('coco', 'riendo', '¡Cra! ¡Y no se lastimó nadie, porque era de piedra!');
        yield D('iony', 'contento', '¡Cata! ¡Las rejas tienen un candado musical! Hay que repetir lo que toca... ¡y cada vez es más largo!');
      })();
    }
    if (m === 'curar' && !rev && F('guardianDesperto') && !F('guardian7')) return decir('Uy, el guardián brilla todavía más fuerte. ¡Así no!');
    return null;
  },
  cosas: [
    { id: 'rejas', n: 'Candado musical', x: 76, y: 100, si: () => F('guardian7') && !F('rejas7'), a: function* () {
        yield D('cata', 'contento', '¡A abrir el candado! Mirá los colores y escuchá las notas.');
        const S = ESC.tguardian; S.barrotes = 0;
        const ok = yield SIMON({ onRonda: (r) => { S.barrotes = r; SFX.bump(); } });
        if (!ok) { yield D('caro', 'contento', '¡Cuando quieras probás otra vez, Cata!'); S.barrotes = 0; return; }
        yield* finalCap7();
      } },
    { id: 'pedestal', n: 'Fragmento', x: 246, y: 120, si: () => F('rejas7') && !tiene('brujula7'), a: function* () { yield* fragmento7(); } },
  ],
});
function* finalCap7() {
  setF('rejas7'); SFX.victoria(); yield ESPERA(0.6);
  yield D('nico', 'riendo', '¡LIBRES! ¡Cata, sos la mejor!');
  yield D('mia', 'riendo', '¡Y yo que pensaba que íbamos a vivir acá para siempre!');
  yield D('iony', 'contento', 'Tomá, Cata: encontré esta remera en la sala. Tiene una notita, ¡es para vos!');
  ganarAcc('notita'); yield PREMIO('notita', true);
  yield* fragmento7();
}
function* fragmento7() {
  yield D('cata', 'sorprendido', '¡Ahí, en el pedestal! ¡El fragmento de la brújula!');
  sacar('brujula6'); dar('brujula7'); yield PREMIO('brujula7');
  yield D('chip', 'aliviado', 'Y a mí ya casi no me duele la patita. ¡Qué aventura!');
  yield D('cata', 'riendo', '¡Esto se festeja! ¿Toco la del Baile?');
  yield* fxBaile();
  setF('fin7');
  yield CARTEL('Fin del Capítulo 7', 3);
  yield CARTEL(`Ropa encontrada: ${E.acc.length} de ${TOTAL_ROPA}. ¡Probátela en el espejo del barco!`, 4);
  E.esc = 'tcamarote'; E.x = 150; guardarAv();
  go('avMapa');
}

// ---------- CAMAROTE (vestidor) ----------
ESC.tcamarote = {
  fondo: 'camarote', piso: 168, inicio: 92, xmin: 8, xmax: 312, adentro: true, musica: 'historieta',
  cosas: [
    { id: 'escalera', n: 'Escalera', x: 86, y: 108, a: function* () { yield IR('tentrada', 40); } },
    { id: 'baul', n: 'Baúl', x: 158, y: 134, a: ['Ropa, ropa y más ropa.'] },
    { id: 'espejo', n: 'Espejo', x: 302, y: 110, a: function* () { yield D('cata', 'riendo', '¡A ver qué me pongo hoy!'); go('vestidor'); yield ESPERA(1); } },
  ],
};

// ---------- Pistas de Coco y libreta ----------
const CAP7_PISTA = () => {
  if (!F('notas7')) return null;
  if (!F('puerta7')) return { k: 'puerta', esc: 'tpuerta', p: ['¡Cra! Alrededor del marco de la puerta hay notas escritas: do, re, mi, sol. ¡Tocalas con la caracola (Y)!'] };
  if (!F('trampilla7')) return { k: 'trampilla', esc: 'ttrampilla', p: ['¡Cra! Esa música cuando se cerró la puerta... era la de abrir, pero al revés.', '¡Cra! Sol, mi, re, do. ¡Abrir al revés cierra!'] };
  if (!F('cocoLibre')) return null;
  if (!F('chipCurado')) return { k: 'arpa', esc: 'ttrampa', p: ['¡Cra! Tocá el arpa tallada de la pared y repetí lo que suena.'] };
  if (!F('enredadera7')) return { k: 'cofre', esc: 'tcofre', p: ['¡Cra! El brotecito de la maceta tararea algo. ¡Repetilo!', '¡Cra! Si no se puede correr el cofre... ¿y si pasamos por arriba?'] };
  if (!F('puente7')) return { k: 'puente', esc: 'tpuente', p: ['¡Cra! Las notas que flotan sobre el abismo son una melodía. ¡Repetila!'] };
  if (!F('estatuas7')) return { k: 'estatuas', esc: 'testatuas', p: ['¡Cra! Acercate a las estatuas y repetí lo que cantan.'] };
  if (!F('canica7')) return { k: 'piedra', esc: 'tpiedra', p: ['¡Cra! Crecer agranda... ¿y al revés?', '¡Cra! Crecer es do, do, mi, sol. Al revés: sol, mi, do, do.'] };
  if (!F('guardian7')) return { k: 'guardian', esc: 'tguardian', p: ['¡Cra! Curar arregla las cosas. ¿Al revés las deshace?', '¡Cra! Curar es mi, sol, mi, do. Al revés: do, mi, sol, mi.'] };
  if (!F('rejas7')) return { k: 'rejas', esc: 'tguardian', p: ['¡Cra! El candado de las rejas: mirá los colores y escuchá las notas.'] };
  return null;
};
const CAP7_LIBRETA = () => [
  [F('puerta7'), 'Abrir la puerta del templo'],
  F('puerta7') ? [F('cocoLibre'), 'Rescatar a Coco'] : null,
  F('cocoLibre') ? [F('chipCurado'), 'Curar la patita de Chip'] : null,
  F('chipCurado') ? [F('enredadera7'), 'Pasar el cofre gigante'] : null,
  F('enredadera7') ? [F('puente7'), 'Cruzar el abismo'] : null,
  F('puente7') ? [F('estatuas7'), 'Cantar con las estatuas'] : null,
  F('estatuas7') ? [F('canica7'), 'Frenar la piedra gigante'] : null,
  F('canica7') ? [F('rejas7'), 'Rescatar a la tripulación'] : null,
];
CAPS[7] = { PISTA: CAP7_PISTA, TOCAR: null, LIBRETA: CAP7_LIBRETA, LUGARES: [], MAPA: 'c5_mapa', TOTAL: 20,
  TRIPU_NO: (id) => (id === 'coco' ? (F('cocoLibre') || !F('notas7') ? null : '¡Coco está encerrado del otro lado de la primera puerta!') : id === 'chip' ? null : (F('rejas7') || !F('notas7') ? null : `¡${NOMBRES[id] || id} está encerrado con la tripulación!`)),
  LLAMAR: {} };
