'use strict';
// ================= CAPÍTULO 4: armar al Gran Abuelo y los desafíos de huesitos =================

// ---------- huesos dibujados girados ----------
const cacheSil = {};
function silueta(k) {   // el contorno "apenas marcado" en la losa
  if (cacheSil[k]) return cacheSil[k];
  const im = IMG['c4_h_' + k]; if (!im) return null;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#2a2420'; x.fillRect(0, 0, c.width, c.height);
  return (cacheSil[k] = c);
}
function dibujarHuesoGirado(im, cx, cy, rot, k = 1, ang = 0) {
  if (!im) return;
  ctx.save(); ctx.translate(Math.round(cx), Math.round(cy)); ctx.rotate(rot * Math.PI / 2 + ang); ctx.scale(k, k);
  ctx.drawImage(im, -Math.round(im.width / 2), -Math.round(im.height / 2)); ctx.restore();
}
// dónde va cada hueso (el Gran Abuelo mira a la izquierda) y cómo hay que girarlo
const SLOTS = [
  { k: 'craneo', x: 66, y: 44, rot: 0 }, { k: 'cuello', x: 100, y: 64, rot: 1 }, { k: 'costillas', x: 136, y: 76, rot: 0 },
  { k: 'cadera', x: 172, y: 70, rot: 0 }, { k: 'cola2', x: 210, y: 78, rot: 1 }, { k: 'cola1', x: 250, y: 92, rot: 1 },
  { k: 'pata_del', x: 126, y: 104, rot: 0 }, { k: 'pata_del2', x: 146, y: 106, rot: 0 },
  { k: 'pata_tras', x: 166, y: 104, rot: 0 }, { k: 'pata_tras2', x: 188, y: 104, rot: 0 },
];
// en la bandeja: mezclados y algunos girados
const BANDEJA = [['cola1', 0], ['pata_tras2', 0], ['craneo', 0], ['pata_del', 0], ['cuello', 0], ['cadera', 2], ['pata_tras', 0], ['cola2', 0], ['costillas', 0], ['pata_del2', 3]];
const BANDEJA_Y = 156;
SCENES.esqueleto = {
  enter() {
    this.t = 0; this.modo = 'bandeja'; this.sel = 0; this.cur = 0; this.msg = null; this.caidas = []; this.fin = 0;
    const puestos = E.f.esq || [];
    this.p = BANDEJA.map(([k, r], i) => ({ k, rot: r, puesto: puestos.includes(k), bx: 24 + i * 30 }));
    this.sel = Math.max(0, this.p.findIndex(p => !p.puesto));
    playSong('dinos');
  },
  libres() { return this.p.filter(p => !p.puesto); },
  update(dt) {
    this.t += dt;
    if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
    this.caidas = this.caidas.filter(c => (c.t += dt) < 0.7);
    if (this.fin) {
      this.fin += dt;
      if (this.fin > 2.5 && inp.p.a) {
        SFX.ok(); setF('armado'); setF('armadoRecien'); dar('mapaNido');
        E.esc = 'dclaro'; E.x = 120; E.dir = 1; guardarAv(); go('aventura');
      }
      return;
    }
    const L = this.p.filter(p => !p.puesto);
    if (this.modo === 'bandeja') {
      if (!L.length) return;
      let i = L.indexOf(this.p[this.sel]); if (i < 0) i = 0;
      if (inp.p.left) { i = (i + L.length - 1) % L.length; SFX.move(); }
      if (inp.p.right) { i = (i + 1) % L.length; SFX.move(); }
      this.sel = this.p.indexOf(L[i]);
      if (inp.p.a) { this.modo = 'mover'; SFX.ok(); const vac = SLOTS.map((s, j) => j).filter(j => !this.slotLleno(j)); this.cur = vac.reduce((a, j) => Math.abs(SLOTS[j].x - 160) < Math.abs(SLOTS[a].x - 160) ? j : a, vac[0]); }
      if (inp.p.y) { this.p[this.sel].rot = (this.p[this.sel].rot + 1) % 4; SFX.blip(); }
      if (inp.p.b) { SFX.back(); E.f.esq = this.p.filter(p => p.puesto).map(p => p.k); E.esc = 'dclaro'; E.x = 163; guardarAv(); go('aventura'); }
      return;
    }
    // moviendo un hueso por la losa
    const pz = this.p[this.sel];
    if (inp.p.y) { pz.rot = (pz.rot + 1) % 4; SFX.blip(); }
    if (inp.p.b) { this.modo = 'bandeja'; SFX.back(); return; }
    for (const [d, vx, vy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) if (inp.p[d]) {
      const a = SLOTS[this.cur]; let mejor = -1, md = 1e9;
      SLOTS.forEach((s, j) => {
        if (j === this.cur || this.slotLleno(j)) return;
        const dx = s.x - a.x, dy = s.y - a.y, adel = dx * vx + dy * vy; if (adel <= 2) return;
        const lat = Math.abs(dx * vy) + Math.abs(dy * vx), dd = adel + lat * 2.2; if (dd < md) { md = dd; mejor = j; }
      });
      if (mejor >= 0) { this.cur = mejor; SFX.move(); }
    }
    if (inp.p.a) {
      const s = SLOTS[this.cur];
      if (s.k === pz.k && s.rot === pz.rot) {
        pz.puesto = true; this.modo = 'bandeja';
        E.f.esq = this.p.filter(p => p.puesto).map(p => p.k); guardarAv();
        [0, 4, 7].forEach((st, i) => tone(NOTE('G4') * Math.pow(2, st / 12), now() + i * 0.06, 0.15, 'triangle', 0.08)); SFX.bump();
        const L2 = this.p.filter(p => !p.puesto);
        if (!L2.length) { this.fin = 0.01; SFX.victoria(); }
        else this.sel = this.p.indexOf(L2[0]);
      } else {
        this.caidas.push({ k: pz.k, rot: pz.rot, x: s.x, y: s.y, t: 0 });
        SFX.caer(); this.modo = 'bandeja';
        this.msg = { txt: s.k === pz.k ? '¡Casi! Pero así no encaja...' : '¡No encaja! Se cayó.', t: 1.6 };
      }
    }
  },
  slotLleno(j) { const s = SLOTS[j]; return this.p.some(p => p.puesto && p.k === s.k); },
  draw() {
    if (IMG.fondo_d_claro) ctx.drawImage(IMG.fondo_d_claro, 0, 0);
    ctx.fillStyle = 'rgba(20,14,8,0.55)'; ctx.fillRect(0, 0, W, H);
    dibujarLosa(14, 6, 292, 128);
    // los contornos, apenas marcados
    SLOTS.forEach((s, j) => {
      if (this.slotLleno(j)) return;
      ctx.globalAlpha = 0.28; dibujarHuesoGirado(silueta(s.k), s.x, s.y, s.rot); ctx.globalAlpha = 1;
    });
    // los huesos puestos
    const lucen = this.fin ? Math.min(1, this.fin / 1.5) : 0;
    this.p.forEach(p => { if (p.puesto) { const s = SLOTS.find(s => s.k === p.k); dibujarHuesoGirado(IMG['c4_h_' + p.k], s.x, s.y, s.rot); } });
    if (this.fin) { dibujarMapaNido(14, 6, 292, 128, lucen); }
    // la bandeja
    ctx.fillStyle = 'rgba(60,40,24,0.92)'; ctx.fillRect(0, 136, W, 44); ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, 136, W, 1);
    this.p.forEach((p, i) => {
      if (p.puesto) return;
      const enMano = this.modo === 'mover' && i === this.sel;
      if (i === this.sel && this.modo === 'bandeja') { ctx.fillStyle = 'rgba(255,210,63,0.35)'; ctx.fillRect(p.bx - 15, 138, 30, 40); }
      if (!enMano) dibujarHuesoGirado(IMG['c4_h_' + p.k], p.bx, BANDEJA_Y + 1, p.rot, 0.8);
    });
    for (const c of this.caidas) {   // el hueso que no encajó, cayéndose
      const k = c.t / 0.7; dibujarHuesoGirado(IMG['c4_h_' + c.k], c.x + k * 10, c.y + k * k * 90, c.rot, 1, k * 2);
    }
    if (this.modo === 'mover') {
      const s = SLOTS[this.cur], pz = this.p[this.sel], b = Math.sin(this.t * 6) * 1.5;
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1; ctx.strokeRect(s.x - 20, s.y - 20 + b, 40, 40);
      ctx.globalAlpha = 0.9; dibujarHuesoGirado(IMG['c4_h_' + pz.k], s.x, s.y - 3 + b, pz.rot); ctx.globalAlpha = 1;
    }
    // ayuda
    if (!this.fin) {
      const txt = this.modo === 'bandeja' ? 'A: tomar  Y: girar  B: salir' : 'A: poner  Y: girar  B: soltar';
      drawTextCenter(txt, 160, 172, '#ffe6a0', 1, '#28180f');
    }
    if (this.msg) { const w = textWidth(this.msg.txt) + 12; panel(160 - w / 2, 58, w, 14, 'rgba(40,20,10,0.9)', '#e8463a'); drawTextCenter(this.msg.txt, 160, 61, '#fff'); }
    if (this.fin > 1.5) {
      panel(40, 140, 240, 34, 'rgba(40,20,10,0.94)', '#ffd23f');
      drawTextCenter('¡El Gran Abuelo está armado!', 160, 144, '#ffd23f');
      drawTextCenter('¡Los huesos forman un mapa!', 160, 156, '#fff');
      if (this.fin > 2.5 && Math.floor(this.t * 2) % 2) drawText('A', 268, 164, '#ffd23f');
    }
  }
};
function dibujarLosa(x, y, w, h) {
  panel(x, y, w, h, '#8f8a80', '#4a463f');
  ctx.fillStyle = '#a19b90'; for (let i = 0; i < 26; i++) ctx.fillRect(x + 6 + (i * 71) % (w - 20), y + 6 + (i * 43) % (h - 12), 8 + i % 6, 1);
  ctx.fillStyle = '#7a756c'; for (let i = 0; i < 18; i++) ctx.fillRect(x + 10 + (i * 97) % (w - 24), y + 10 + (i * 31) % (h - 16), 1, 3 + i % 3);
}
// el mapa al nido: volcán, camino, las 3 piedras seguras y la X del nido
function dibujarMapaNido(x, y, w, h, a = 1) {
  ctx.globalAlpha = a; const c = '#5a2a10';
  ctx.fillStyle = 'rgba(255,240,200,0.35)'; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  const vx = x + w * 0.66, vy = y + 26;
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.moveTo(vx - 40, y + h - 18); ctx.lineTo(vx - 9, vy); ctx.lineTo(vx + 9, vy); ctx.lineTo(vx + 40, y + h - 18); ctx.lineTo(vx + 36, y + h - 18); ctx.lineTo(vx + 7, vy + 3); ctx.lineTo(vx - 7, vy + 3); ctx.lineTo(vx - 36, y + h - 18); ctx.fill();
  ctx.fillRect(vx - 2, vy - 10, 2, 2); ctx.fillRect(vx + 1, vy - 15, 2, 2); ctx.fillRect(vx - 1, vy - 20, 3, 2);   // humito
  // el camino punteado
  ctx.setLineDash([3, 3]); ctx.strokeStyle = c; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 24, y + h - 14); ctx.bezierCurveTo(x + 90, y + h - 10, x + 120, y + 50, vx - 6, vy + 6); ctx.stroke();
  ctx.setLineDash([]); ctx.lineWidth = 1;
  // las tres piedras seguras, en orden
  const sx = [x + 96, x + 128, x + 160], sy = [y + 92, y + 70, y + 52];
  [1, 0, 2].forEach((f, i) => { ctx.fillStyle = '#fff5dc'; ctx.beginPath(); ctx.arc(sx[i], sy[i], 9, 0, 7); ctx.fill(); dibujarFormaMapa(f, sx[i], sy[i], c); drawText(String(i + 1), sx[i] - 2, sy[i] + 10, c); });
  drawText('X', vx - 4, vy - 2, '#c0392b', 2);
  if (IMG.c4_o_nido) ctx.drawImage(IMG.c4_o_nido, vx + 10, vy - 16, 16, 15);
  ctx.globalAlpha = 1;
}
function dibujarFormaMapa(f, x, y, c) {
  ctx.fillStyle = c;
  if (f === 0) { ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); }
  if (f === 1) { ctx.beginPath(); ctx.moveTo(x - 6, y + 4); ctx.lineTo(x + 6, y + 4); ctx.lineTo(x, y - 6); ctx.fill(); }
  if (f === 2) ctx.fillRect(x - 5, y - 5, 10, 10);
}
function MAPA_NIDO() {
  return { t: 0, init() { SFX.ok(); }, update(dt) { this.t += dt; return this.t > 0.6 && (inp.p.a || inp.p.b); },
    draw() {
      ctx.fillStyle = 'rgba(20,14,8,0.6)'; ctx.fillRect(0, 0, W, H);
      dibujarLosa(14, 18, 292, 128);
      ctx.globalAlpha = 0.45; SLOTS.forEach(s => dibujarHuesoGirado(IMG['c4_h_' + s.k], s.x, s.y + 12, s.rot)); ctx.globalAlpha = 1;
      dibujarMapaNido(14, 18, 292, 128, 1);
      drawTextCenter('El mapa del nido', 160, 6, '#ffd23f', 1, '#28180f');
      drawTextCenter('Las piedras seguras: 1, 2 y 3', 160, 152, '#fff', 1, '#28180f');
      if (Math.floor(this.t * 2) % 2) drawText('A', 296, 166, '#ffd23f');
    } };
}
function dibujarEsqueletoChico(cx, base) {   // el Gran Abuelo armado arriba de la losa del claro
  const k = 0.42;
  SLOTS.forEach(s => dibujarHuesoGirado(IMG['c4_h_' + s.k], cx + (s.x - 160) * k, base - 30 + (s.y - 70) * k, s.rot, k));
}

// ---------- LOS DESAFÍOS DE HUESITOS DEL TRICERÁTOPS SABIO ----------
// Como los acertijos de fósforos: moviendo UN solo huesito, la cuenta tiene que quedar bien.
const DIG7 = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
const DESAFIOS = [['1', '+', '1', '3'], ['1', '+', '3', '6'], ['1', '+', '5', '2']];
const SEGS = { a: [11, 0, 1], b: [20, 9, 0], c: [20, 27, 0], d: [11, 36, 1], e: [2, 27, 0], f: [2, 9, 0], g: [11, 18, 1] };   // x, y, horizontal
function palito(x, y, hor, col = '#f4e6c4', a = 1) {   // un huesito
  ctx.globalAlpha = a; ctx.fillStyle = '#6a5030';
  if (hor) { ctx.fillRect(x - 8, y - 2, 16, 4); } else { ctx.fillRect(x - 2, y - 8, 4, 16); }
  ctx.fillStyle = col;
  if (hor) { ctx.fillRect(x - 6, y - 1, 12, 2); ctx.fillRect(x - 8, y - 2, 3, 2); ctx.fillRect(x - 8, y, 3, 2); ctx.fillRect(x + 5, y - 2, 3, 2); ctx.fillRect(x + 5, y, 3, 2); }
  else { ctx.fillRect(x - 1, y - 6, 2, 12); ctx.fillRect(x - 2, y - 8, 2, 3); ctx.fillRect(x, y - 8, 2, 3); ctx.fillRect(x - 2, y + 5, 2, 3); ctx.fillRect(x, y + 5, 2, 3); }
  ctx.globalAlpha = 1;
}
SCENES.huesitos = {
  enter() { this.t = 0; this.cargar(); playSong('musical'); },
  cargar() {
    this.n = E.f.huesitos || 0; this.mano = null; this.cur = 0; this.msg = null; this.espera = 0; this.intentos = 0;
    if (this.n >= DESAFIOS.length) return;
    const [a, op, b, c] = DESAFIOS[this.n];
    this.g = [new Set(DIG7[a]), new Set(op === '+' ? 'hv' : 'h'), new Set(DIG7[b]), new Set(DIG7[c])];
    this.slots = [];
    const xs = [92, 134, 162, 236], y = 34;   // dígito, signo, dígito, (=), dígito
    [0, 2, 3].forEach(i => { for (const s in SEGS) this.slots.push({ g: i, s, x: xs[i] + SEGS[s][0], y: y + SEGS[s][1], hor: !!SEGS[s][2] }); });
    this.slots.push({ g: 1, s: 'h', x: xs[1] + 11, y: y + 18, hor: true }, { g: 1, s: 'v', x: xs[1] + 11, y: y + 18, hor: false });
    this.decir(['¿Cuánto da uno más uno? ¡Seguro no tres! Mové un solo huesito para que la cuenta quede bien.', '¡Muy bien! Ahora uno un poquito más difícil.', '¡Bravo! El último es el más pícaro...'][this.n]);
    this.cur = this.slots.findIndex(s => this.g[s.g].has(s.s));
  },
  decir(t) { this.msg = { txt: t, t: 0 }; },
  lleno(sl) { return this.g[sl.g].has(sl.s); },
  valida() {
    const dig = i => { const k = [...this.g[i]].sort().join(''); for (const d in DIG7) if ([...DIG7[d]].sort().join('') === k) return +d; return null; };
    const a = dig(0), b = dig(2), c = dig(3), op = this.g[1];
    if (a === null || b === null || c === null) return false;
    const o = op.size === 2 ? '+' : (op.size === 1 && op.has('h') ? '-' : null); if (!o) return false;
    return (o === '+' ? a + b : a - b) === c;
  },
  update(dt) {
    this.t += dt; if (this.msg) this.msg.t += dt;
    if (this.n >= DESAFIOS.length) { if (inp.p.a || inp.p.b) this.salir(true); return; }
    if (this.espera > 0) {
      this.espera -= dt;
      if (this.espera <= 0) {
        if (this.gano) { this.gano = false; E.f.huesitos = this.n + 1; guardarAv(); if (E.f.huesitos >= DESAFIOS.length) { this.n = DESAFIOS.length; this.decir('¡Resolviste los tres! Sos muy pícara. Vení que te doy la cadera.'); } else this.cargar(); }
        else { const n = this.intentos; this.cargar(); this.intentos = n; if (this.n === 2 && n >= 2) this.decir('Una pista: ¿y si lo que cambia no es un número?'); }
      }
      return;
    }
    // moverse entre los lugares de los huesitos
    for (const [d, vx, vy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) if (inp.p[d]) {
      const a = this.slots[this.cur]; let mejor = -1, md = 1e9;
      this.slots.forEach((s, j) => {
        if (j === this.cur) return;
        if (!this.mano && !this.lleno(s)) return;   // sin nada en la mano: solo huesitos que están
        if (this.mano && this.lleno(s)) return;     // con un huesito en la mano: solo lugares vacíos
        const dx = s.x - a.x, dy = s.y - a.y, adel = dx * vx + dy * vy; if (adel <= 1) return;
        const dd = adel + (Math.abs(dx * vy) + Math.abs(dy * vx)) * 2.5; if (dd < md) { md = dd; mejor = j; }
      });
      if (mejor >= 0) { this.cur = mejor; SFX.move(); }
    }
    // en el signo hay dos huesitos en el mismo lugar: al levantar, se agarra primero el parado
    if (!this.mano && this.slots[this.cur].g === 1 && this.g[1].has('v')) this.cur = this.slots.findIndex(s => s.g === 1 && s.s === 'v');
    const sl = this.slots[this.cur];
    if (inp.p.a) {
      if (!this.mano) {
        if (this.lleno(sl)) { this.g[sl.g].delete(sl.s); this.mano = sl; SFX.blip(); this.irAVacio(); }
      } else if (!this.lleno(sl)) {
        this.g[sl.g].add(sl.s); const de = this.mano; this.mano = null; SFX.bump();
        if (de === sl) return;
        if (this.valida()) { this.gano = true; this.espera = 1.6; SFX.victoria(); this.decir('¡Sí! ¡Ahora la cuenta da bien!'); }
        else { this.intentos++; this.espera = 1.6; SFX.back(); this.decir('Mmm... así no da. Vuelvo a dejarlo como estaba.'); }
      }
    }
    if (inp.p.b) {
      if (this.mano) { this.g[this.mano.g].add(this.mano.s); this.cur = this.slots.indexOf(this.mano); this.mano = null; SFX.back(); }
      else this.salir(false);
    }
  },
  irAVacio() {   // al levantar uno, el cursor salta al lugar vacío más cercano
    const a = this.slots[this.cur]; let mejor = this.cur, md = 1e9;
    this.slots.forEach((s, j) => { if (this.lleno(s) || s === this.mano) return; const d = Math.hypot(s.x - a.x, s.y - a.y); if (d < md) { md = d; mejor = j; } });
    this.cur = mejor;
  },
  salir(gano) {
    SFX.ok(); if (gano) setF('sabioGano');
    E.esc = 'dpradera'; E.x = 224; E.dir = 1; guardarAv(); go('aventura');
  },
  draw() {
    if (IMG.fondo_d_pradera) ctx.drawImage(IMG.fondo_d_pradera, 0, 0);
    ctx.fillStyle = 'rgba(20,14,8,0.5)'; ctx.fillRect(0, 0, W, H);
    dibujarLosa(60, 16, 220, 80);
    drawTextCenter('Desafío ' + Math.min(this.n + 1, 3) + ' de 3', 170, 19, '#28180f');
    if (this.n < DESAFIOS.length) {
      const y = 34;
      // el igual (fijo)
      palito(206 + 11, y + 13, true, '#d8c8a0'); palito(206 + 11, y + 23, true, '#d8c8a0');
      // los lugares vacíos, apenas marcados, y los huesitos
      this.slots.forEach((s, j) => {
        if (this.lleno(s)) palito(s.x, s.y, s.hor);
        else { ctx.fillStyle = 'rgba(40,30,20,0.18)'; if (s.hor) ctx.fillRect(s.x - 7, s.y - 1, 14, 2); else ctx.fillRect(s.x - 1, s.y - 7, 2, 14); }
      });
      const s = this.slots[this.cur], b = Math.round(Math.sin(this.t * 6));
      ctx.strokeStyle = this.mano ? '#9dffa0' : '#ffd23f'; ctx.strokeRect(s.x - (s.hor ? 10 : 5), s.y - (s.hor ? 5 : 10) + b, s.hor ? 20 : 10, s.hor ? 10 : 20);
      if (this.mano) palito(s.x, s.y - 4 + b, s.hor, '#fff8d8', 0.9);
      drawTextCenter(this.mano ? 'A: soltar  B: volver a ponerlo' : 'A: levantar un huesito  B: salir', 170, 100, '#ffe6a0', 1, '#28180f');
    }
    // el Sabio habla
    const cara = IMG.cara_sabio_contento;
    panel(4, 124, 226, 52, 'rgba(255,250,240,0.96)', '#28180f');
    if (cara) ctx.drawImage(cara, 0, 0, 96, 74, W - 92, H - 74, 96, 74);
    if (this.msg) { const n = Math.floor(this.msg.t * 45); let m = n; wrapLines(this.msg.txt, 27).slice(0, 4).forEach((l, i) => { drawText(l.slice(0, Math.max(0, m)), 10, 129 + i * 11, '#28180f'); m -= l.length + 1; }); }
    panel(10, 114, textWidth('Tricerátops Sabio') + 8, 12, '#28180f', '#ffd23f'); drawText('Tricerátops Sabio', 14, 116, '#ffd23f');
  }
};
