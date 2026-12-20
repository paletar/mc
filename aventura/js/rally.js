'use strict';
/* =====================================================================
   CAPÍTULO 6 · RALLY DE LAS ESTRELLAS (motor)
   Vista desde arriba, de noche, con la cámara que gira como en los globos.
   Caro maneja el volante sola; Cata maneja los pedales y los disparos:
   gatillo derecho (o A) = acelerar, gatillo izquierdo (o B) = frenar,
   L1 = láser (infinito, rompe cajas, barriles y Apagones), R1 = cohete (pocos, rompe todo).
   La puntería es automática: apunta a lo que viene adelante.
   Cada etapa termina en una estrella caída que vuelve al cielo. La última es la persecución del jefe.
   ===================================================================== */
const RALLY_HW = 30;
const RALLY_ZOOM = 0.72;
const RVW = Math.round(W / RALLY_ZOOM), RVH = Math.round(H / RALLY_ZOOM);
const ETAPAS_RALLY = [null,
  { titulo: 'Etapa 1: La playa', puntos: PISTAS_GLOBO.puerto.puntos, suelo: '#2a3b30', arena: true,
    cosas: [[0.10, 'cajas'], [0.22, 'est'], [0.30, 'cajas'], [0.42, 'est'], [0.52, 'barriles'], [0.62, 'est'], [0.72, 'cajas'], [0.84, 'est']] },
  { titulo: 'Etapa 2: El bosque de palmeras', puntos: PISTAS_GLOBO.jardines.puntos, suelo: '#1f3326',
    cosas: [[0.06, 'est'], [0.12, 'cajas'], [0.2, 'est'], [0.27, 'rocas'], [0.36, 'dron'], [0.44, 'est'], [0.5, 'barriles'], [0.6, 'est'], [0.66, 'rocas'], [0.76, 'dron'], [0.84, 'cajas'], [0.9, 'est']] },
  { titulo: 'Etapa 3: El acantilado', puntos: PISTAS_GLOBO.cometas.puntos, suelo: '#2c2a36',
    cosas: [[0.05, 'est'], [0.1, 'dron'], [0.17, 'barriles'], [0.24, 'est'], [0.3, 'reja'], [0.38, 'dron'], [0.45, 'est'], [0.52, 'cajas'], [0.6, 'rocas'], [0.68, 'est'], [0.74, 'dron'], [0.82, 'reja'], [0.9, 'est']] },
  { titulo: 'Etapa 4: La cumbre del observatorio', puntos: PISTAS_GLOBO.torre.puntos, suelo: '#262c3e',
    cosas: [[0.05, 'est'], [0.1, 'dron'], [0.15, 'cajas'], [0.22, 'est'], [0.28, 'rocas'], [0.34, 'dron'], [0.4, 'barriles'], [0.47, 'est'], [0.53, 'reja'], [0.6, 'dron'], [0.66, 'est'], [0.72, 'cajas'], [0.78, 'rocas'], [0.86, 'dron'], [0.92, 'est']] },
  { titulo: 'La persecución del jefe', puntos: PISTAS_GLOBO.nubes.puntos, suelo: '#221f33', jefe: true,
    cosas: [[0.08, 'est'], [0.25, 'est'], [0.42, 'est'], [0.6, 'est'], [0.78, 'est'], [0.94, 'est']] },
];
// qué rompe cada cosa
const BARRERA = {
  cajas:    { img: 'c6_it_caja', laser: true, n: 'cajas' },
  barriles: { img: 'c6_it_barril', laser: true, n: 'barriles' },
  rocas:    { img: 'c6_it_rocas', laser: false, n: 'rocas' },
  reja:     { img: 'c6_it_reja', laser: false, n: 'reja' },
};
const OBJ_JEFE = [
  ['atras', '¡Alcanzalo y chocalo de atrás!'],
  ['izq', '¡Ahora chocalo de un costado!'],
  ['der', '¡Ahora del otro costado!'],
  ['laser', '¡Rompele el escudo con el láser (L1)!'],
  ['cohete', '¡Un cohete a la aspiradora (R1)!'],
];
let RALLY_CACHE = {};

SCENES.rally = {
  enter(arg) {
    arg = arg || {};
    this.n = arg.etapa || 1; this.def = ETAPAS_RALLY[this.n]; this.historia = !!arg.historia;
    this.lvl = Math.max(1, Math.min(5, arg.auto || this.n));   // qué tan mejorado está el buggy
    this.pista = armarPistaGlobo(this.def);
    const p = this.pista;
    this.vmax = 165 + this.lvl * 9; this.acel = 140 + this.lvl * 6; this.agarre = 175; this.freno = 270;
    const t = p.tan[0], q = p.S[0];
    this.yo = { s: 0, i: 0, d: 0, x: q[0], y: q[1], vx: 0, vy: 0, a: Math.atan2(t[1], t[0]), vl: 0, v: 0, vuelta: 0 };
    this.camA = this.yo.a;
    this.cosas = []; this.parts = []; this.tiros = [];
    for (const [a, tipo] of this.def.cosas) {
      const s = a * p.L;
      if (tipo === 'est') for (let k = 0; k < 4; k++) this.cosas.push({ tipo: 'est', s: s + k * 22, d: Math.sin(k * 1.7) * 6, vivo: true });
      else if (tipo === 'dron') this.cosas.push({ tipo: 'dron', s, s0: s, d: 0, vivo: true, ph: Math.random() * 6 });
      else this.cosas.push({ tipo: 'barrera', b: tipo, s, d: 0, vivo: true });
    }
    this.cohetes = 3; this.coolL = 0; this.repR = 0; this.cartel = null; this.cartelT = 0; this.sacudir = 0; this.bloqueo = 0; this.golpe = 0;
    this.fase = 'pres'; this.tf = 0; this.menu = null; this.brillaAlfa = 0;
    if (this.def.jefe) this.jefe = { s: 140, d: 0, v: 0, vuelta: 0, obj: 0, huye: 0, escudo: false, golpeT: 0 };
    else this.jefe = null;
    this.prerender();
    stopSong(); this.motorSonido(true);
  },
  exit() { this.motorSonido(false); },
  idx(s) { const p = this.pista; return ((Math.round(s / 4) % p.N) + p.N) % p.N; },
  pos(s, d) { const p = this.pista, i = this.idx(s), q = p.S[i], n = p.nor[i]; return [q[0] + n[0] * d, q[1] + n[1] * d]; },
  prog(o) { return o.vuelta * this.pista.L + o.s; },
  decir(txt, t = 2.2) { this.cartel = txt; this.cartelT = t; },

  // ---------- sonido del motor: un zumbido que sube con la velocidad ----------
  motorSonido(on) {
    if (!on) { if (this.mot) { try { this.mot.o.stop(); } catch (e) {} this.mot = null; } return; }
    if (!AC || this.mot) return;
    const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
    o.type = 'sawtooth'; o.frequency.value = 50; f.type = 'lowpass'; f.frequency.value = 400; g.gain.value = 0;
    o.connect(f); f.connect(g); g.connect(master); o.start(); this.mot = { o, f, g };
  },

  // ---------- la pista dibujada una sola vez ----------
  prerender() {
    const p = this.pista; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p.S) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const M = RALLY_HW + 220; x0 = Math.floor(x0 - M); y0 = Math.floor(y0 - M); x1 = Math.ceil(x1 + M); y1 = Math.ceil(y1 + M);
    const c = document.createElement('canvas'); c.width = x1 - x0; c.height = y1 - y0; const g = c.getContext('2d');
    this.capa = c; this.capaO = [x0, y0];
    g.fillStyle = this.def.suelo; g.fillRect(0, 0, c.width, c.height);
    let r = 11 + this.n; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    // pasto y piedritas de noche
    for (let k = 0; k < c.width * c.height / 500; k++) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)'; g.fillRect(Math.floor(rnd() * c.width), Math.floor(rnd() * c.height), 2, 2); }
    // matas y palmeritas vistas desde arriba
    for (let k = 0; k < 160; k++) {
      const x = rnd() * c.width, y = rnd() * c.height; let lejos = true;
      for (let i = 0; i < p.N; i += 6) { const q = p.S[i]; if ((q[0] - x0 - x) ** 2 + (q[1] - y0 - y) ** 2 < (RALLY_HW + 26) ** 2) { lejos = false; break; } }
      if (!lejos) continue;
      if (rnd() < 0.55) { g.fillStyle = '#183224'; for (let j = 0; j < 5; j++) { const a = j / 5 * 6.28; g.beginPath(); g.ellipse(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 8, 3, a, 0, 7); g.fill(); } g.fillStyle = '#4a3a28'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
      else { g.fillStyle = '#3a3a44'; g.beginPath(); g.ellipse(x, y, 6 + rnd() * 6, 4 + rnd() * 3, rnd() * 3, 0, 7); g.fill(); g.fillStyle = '#4c4c58'; g.beginPath(); g.ellipse(x - 1, y - 1, 3, 2, 0, 0, 7); g.fill(); }
    }
    const camino = (D) => { g.beginPath(); for (let i = 0; i <= p.N; i++) { const q = p.S[i % p.N], n = p.nor[i % p.N]; const x = q[0] + n[0] * D - x0, y = q[1] + n[1] * D - y0; if (i) g.lineTo(x, y); else g.moveTo(x, y); } };
    g.lineJoin = 'round'; g.lineCap = 'round';
    camino(0); g.strokeStyle = '#2a2018'; g.lineWidth = RALLY_HW * 2 + 6; g.stroke();
    camino(0); g.strokeStyle = this.def.arena ? '#8a7656' : '#6e5c46'; g.lineWidth = RALLY_HW * 2; g.stroke();
    for (const D of [-12, 12]) { camino(D); g.strokeStyle = 'rgba(40,28,18,0.35)'; g.lineWidth = 4; g.stroke(); }   // huellas de ruedas
    // línea de largada
    { const q = p.S[0], n = p.nor[0]; for (let k = -6; k < 6; k++) { g.fillStyle = (k % 2 + 2) % 2 ? '#fff' : '#222'; g.fillRect(q[0] + n[0] * k * 5 - x0 - 2, q[1] + n[1] * k * 5 - y0 - 2, 5, 5); } }
    this.postes = [];
    for (const lado of [-1, 1]) for (let i = 0; i < p.N; i += 18) { const q = p.S[i], n = p.nor[i]; this.postes.push([q[0] + n[0] * (RALLY_HW + 6) * lado, q[1] + n[1] * (RALLY_HW + 6) * lado, i]); }
    for (const [x, y] of this.postes) { g.fillStyle = '#5a4430'; g.fillRect(Math.round(x - x0) - 1, Math.round(y - y0) - 1, 3, 3); }
  },
  copiarCapa() {
    const c = this.capa, rr = Math.ceil(this.camR); let sx = Math.round(this.camL[0] - rr - this.capaO[0]), sy = Math.round(this.camL[1] - rr - this.capaO[1]), w = rr * 2, h = rr * 2;
    let dx = sx + this.capaO[0], dy = sy + this.capaO[1];
    if (sx < 0) { dx -= sx; w += sx; sx = 0; } if (sy < 0) { dy -= sy; h += sy; sy = 0; }
    w = Math.min(w, c.width - sx); h = Math.min(h, c.height - sy);
    if (w > 0 && h > 0) ctx.drawImage(c, sx, sy, w, h, dx, dy, w, h);
  },
  scr(x, y) { const dx = x - this.camL[0], dy = y - this.camL[1]; return [this.camO[0] + (dx * this.camC - dy * this.camS) * RALLY_ZOOM, this.camO[1] + (dx * this.camS + dy * this.camC) * RALLY_ZOOM]; },
  ve(x, y, m) { const [a, b] = this.scr(x, y); return a > -m && a < W + m && b > -m && b < H + m; },

  // ---------- update ----------
  update(dt) {
    this.tf += dt; this.coolL -= dt; this.repR -= dt;
    if (this.cartelT > 0) this.cartelT -= dt;
    if (this.mot) { const v = this.yo.v || 0; this.mot.o.frequency.value = 45 + v * 0.55; this.mot.g.gain.value = this.fase === 'carrera' ? 0.025 + Math.min(0.03, v / 6000) : 0.012; }
    if (this.menu) { this.menuUpdate(); return; }
    if (this.fase === 'pres') { if (this.tf > 0.6 && (inp.p.a || inp.p.start)) { SFX.ok(); this.fase = 'cuenta'; this.tf = 0; this.cuenta = 4; audioInit(); this.motorSonido(true); } return; }
    if (inp.p.start && this.fase === 'carrera') { this.menu = { op: 0, ops: ['Seguir', 'Empezar de nuevo', this.historia ? 'Volver a la playa' : 'Salir'] }; SFX.ok(); return; }
    if (this.fase === 'cuenta') {
      const c = 3 - Math.floor(this.tf);
      if (c !== this.cuenta) { this.cuenta = c; if (c > 0) tone(523, now(), 0.15, 'square', 0.08); else tone(1047, now(), 0.3, 'square', 0.09); }
      if (this.tf >= 3.6) { this.fase = 'carrera'; this.tf = 0; this.decir(this.jefe ? OBJ_JEFE[0][1] : '¡Gatillo derecho para acelerar!', 2.6); }
      return;
    }
    if (this.fase === 'carrera') { this.mover(dt); this.disparos(); this.moverCosas(dt); if (this.jefe) this.moverJefe(dt); this.revisarFin(); }
    if (this.fase === 'fin') {
      this.mover(dt, true);
      if (this.tf > 2.8 && (inp.p.a || inp.p.start)) { SFX.ok(); this.menu = { op: 0, ops: this.historia ? ['Volver a la playa'] : ['Correr otra vez', 'Salir'] }; }
    }
    this.moverTiros(dt); this.moverParts(dt);
    if (this.brillaAlfa > 0) this.brillaAlfa -= dt;
  },
  menuUpdate() {
    const m = this.menu;
    if (inp.p.up) { m.op = (m.op + m.ops.length - 1) % m.ops.length; SFX.move(); }
    if (inp.p.down) { m.op = (m.op + 1) % m.ops.length; SFX.move(); }
    if (inp.p.start && m.ops[0] === 'Seguir') { this.menu = null; return; }
    if (inp.p.a) {
      const o = m.ops[m.op]; SFX.ok(); this.menu = null;
      if (o === 'Seguir') return;
      if (o === 'Salir') { go('avTitulo'); return; }
      if (o === 'Volver a la playa') { volverALaPlaya(this.n, this.fase === 'fin'); return; }
      this.enter({ etapa: this.n, auto: this.lvl, historia: this.historia }); this.fase = 'cuenta'; this.tf = 0;
    }
  },
  gas() { return inp.gas || inp.a; },
  frenando() { return inp.freno || inp.b; },
  mover(dt, solo) {
    const yo = this.yo, p = this.pista;
    const g = !solo && this.gas(), f = !solo && this.frenando();
    const vm = this.vmax;
    const ca = Math.cos(yo.a), sa = Math.sin(yo.a);
    let vf = yo.vx * ca + yo.vy * sa, vl = -yo.vx * sa + yo.vy * ca;
    if (g) { const r = Math.max(0, vf) / vm; vf += this.acel * Math.max(0.12, 1.3 - r * r) * dt; }
    else vf -= (vf > 20 ? 60 : 0) * dt;
    if (f) vf -= this.freno * dt;
    if (solo) vf += (70 - vf) * Math.min(1, dt);
    if (vf > vm) vf += (vm - vf) * Math.min(1, dt * 2);
    vf = Math.max(solo ? 20 : 0, vf);
    const quita = this.agarre * dt; vl = Math.sign(vl) * Math.max(0, Math.abs(vl) - quita);
    vf = Math.max(0, vf - Math.abs(vl) * 4 * dt);
    yo.vl = vl; yo.vx = ca * vf - sa * vl; yo.vy = sa * vf + ca * vl;
    // Caro apunta a un punto más adelante (en la persecución, al costado que haga falta)
    const look = 26 + vf * 0.3, [tx, ty] = this.pos(yo.s + look, this.dObj || 0);
    const err = Math.atan2(ty - yo.y, tx - yo.x) - yo.a, e = Math.atan2(Math.sin(err), Math.cos(err));
    if (vf > 2) yo.a += Math.max(-2.8, Math.min(2.8, e * 4.5)) * dt;
    yo.x += yo.vx * dt; yo.y += yo.vy * dt;
    let best = 1e12, bi = yo.i;
    for (let k = -8; k <= 24; k++) { const i = (yo.i + k + p.N) % p.N, q = p.S[i], dd = (q[0] - yo.x) ** 2 + (q[1] - yo.y) ** 2; if (dd < best) { best = dd; bi = i; } }
    if (bi < yo.i - p.N / 2) { yo.vuelta++; this.cosas.forEach(c => { c.vivo = true; }); if (!this.jefe && yo.vuelta === 1) { this.decir('¡Última vuelta! ¡La estrella está al final!', 2.4); SFX.control(); } }
    yo.i = bi; yo.s = bi * 4;
    const n = p.nor[bi], q = p.S[bi]; yo.d = (yo.x - q[0]) * n[0] + (yo.y - q[1]) * n[1];
    const lim = RALLY_HW - 6;
    if (Math.abs(yo.d) > lim) {
      const sg = Math.sign(yo.d), ex = Math.abs(yo.d) - lim;
      yo.x -= n[0] * sg * ex; yo.y -= n[1] * sg * ex; yo.d = sg * lim;
      const vn = yo.vx * n[0] + yo.vy * n[1]; if (Math.sign(vn) === sg) { yo.vx -= n[0] * vn * 1.3; yo.vy -= n[1] * vn * 1.3; }
      yo.vx *= 1 - 1.5 * dt; yo.vy *= 1 - 1.5 * dt;
      if (!(yo.roce > 0)) { SFX.bump(); this.sacudir = 0.12; } yo.roce = 0.35;
    }
    if (yo.roce > 0) yo.roce -= dt;
    yo.v = Math.hypot(yo.vx, yo.vy);
    if (yo.v > 60 && Math.random() < dt * 30) this.parts.push({ tipo: 'polvo', x: yo.x - Math.cos(yo.a) * 10, y: yo.y - Math.sin(yo.a) * 10, vx: 0, vy: 0, t: 0, vida: 0.5 });
  },
  frenarEn(sObj) {   // choca contra algo: vuelve un poquito y se queda quieto
    const yo = this.yo, [x, y] = this.pos(sObj, yo.d);
    yo.x = x; yo.y = y; yo.vx *= -0.15; yo.vy *= -0.15; this.sacudir = 0.3;
  },
  objetivo() {   // lo primero que viene adelante, para la puntería automática
    const yo = this.yo, py = this.prog(yo); let mejor = null, md = 1e9;
    for (const c of this.cosas) {
      if (!c.vivo || c.tipo === 'est') continue;
      let ds = c.s - yo.s; if (ds < -this.pista.L / 2) ds += this.pista.L;
      if (ds > -6 && ds < 230 && ds < md) { md = ds; mejor = c; }
    }
    if (this.jefe) { const ds = this.prog(this.jefe) - py; if (ds > -10 && ds < 240 && ds < md) { md = ds; mejor = this.jefe; } }
    return mejor;
  },
  disparos() {
    const yo = this.yo;
    if (inp.p.l1 || (inp.l1 && this.coolL <= 0)) {
      if (this.coolL <= 0) { this.coolL = 0.28; this.tiros.push({ tipo: 'laser', x: yo.x, y: yo.y, obj: this.objetivo(), t: 0 }); tone(1400, now(), 0.12, 'square', 0.05, null, 500); }
    }
    if (inp.p.r1) {
      if (this.cohetes > 0) { this.cohetes--; this.tiros.push({ tipo: 'cohete', x: yo.x, y: yo.y, obj: this.objetivo(), t: 0 }); noise(now(), 0.35, 0.06, 900); tone(200, now(), 0.4, 'sawtooth', 0.05, null, 700); }
      else { this.decir('¡No quedan cohetes! Juntá estrellitas.'); SFX.back(); }
    }
  },
  moverTiros(dt) {
    for (const t of this.tiros) {
      t.t += dt;
      let tx, ty;
      if (t.obj && (t.obj.vivo || t.obj === this.jefe)) { [tx, ty] = this.pos(t.obj.s, t.obj.d); }
      else { const a = this.yo.a; tx = t.x + Math.cos(a) * 50; ty = t.y + Math.sin(a) * 50; }
      const vel = t.tipo === 'laser' ? 620 : 360, dx = tx - t.x, dy = ty - t.y, d = Math.hypot(dx, dy) || 1;
      t.a = Math.atan2(dy, dx);
      if (d < vel * dt + 4) { t.x = tx; t.y = ty; t.fin = true; this.impacto(t); }
      else { t.x += dx / d * vel * dt; t.y += dy / d * vel * dt; }
      if (t.tipo === 'cohete' && Math.random() < 0.6) this.parts.push({ tipo: 'chispa', x: t.x, y: t.y, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, t: 0, vida: 0.35, c: '#ffb03f' });
      if (t.t > 1.6) t.fin = true;
    }
    this.tiros = this.tiros.filter(t => !t.fin);
  },
  explotar(x, y, n = 18, cols = ['#ffd23f', '#ff8c3f', '#ffffff']) {
    for (let j = 0; j < n; j++) this.parts.push({ tipo: 'chispa', x, y, vx: (Math.random() - 0.5) * 220, vy: (Math.random() - 0.5) * 220, t: 0, vida: 0.7, c: cols[j % cols.length] });
    this.parts.push({ tipo: 'boom', x, y, t: 0, vida: 0.45 });
  },
  impacto(t) {
    const o = t.obj; if (!o) return;
    const [x, y] = this.pos(o.s, o.d);
    if (o === this.jefe) { this.golpeJefe(t.tipo); return; }
    if (!o.vivo) return;
    if (o.tipo === 'dron' || t.tipo === 'cohete' || BARRERA[o.b].laser) {
      o.vivo = false; this.explotar(x, y, t.tipo === 'cohete' ? 30 : 18); SFX.bump(); noise(now(), 0.3, 0.09, 300);
      if (o.tipo === 'dron') { this.decir(['¡Apagón desarmado!', '¡Chispas y estrellitas!', '¡Uno menos!'][Math.floor(Math.random() * 3)], 1.4); this.cosas.push({ tipo: 'est', s: o.s + 20, d: 0, vivo: true }); }
    } else {
      this.explotar(x, y, 6, ['#9fe0ff', '#ffffff']); tone(300, now(), 0.15, 'square', 0.05);
      this.decir(o.b === 'reja' ? '¡La reja es muy dura! ¡Con un cohete (R1)!' : '¡El láser no rompe las rocas! ¡Cohete (R1)!');
    }
  },
  moverCosas(dt) {
    const yo = this.yo;
    for (const c of this.cosas) {
      if (!c.vivo) continue;
      let ds = c.s - yo.s; if (ds < -this.pista.L / 2) ds += this.pista.L; if (ds > this.pista.L / 2) ds -= this.pista.L;
      if (c.tipo === 'est') {
        if (Math.abs(ds) < 12 && Math.abs(c.d - yo.d) < 16) { c.vivo = false; this.cohetes = Math.min(5, this.cohetes + 1); this.brillaAlfa = 0.8; tone(1568, now(), 0.08, 'triangle', 0.07); tone(2093, now() + 0.06, 0.12, 'triangle', 0.07); if (this.cohetes === 5) this.decir('¡Cohetes llenos!', 1.2); }
        continue;
      }
      if (c.tipo === 'dron') {
        c.ph += dt; c.d = Math.sin(c.ph * 1.6) * 16; c.s = c.s0 + Math.sin(c.ph * 0.7) * 30;
        if (Math.abs(ds) < 12 && Math.abs(c.d - yo.d) < 14 && this.golpe <= 0) { yo.vx *= 0.35; yo.vy *= 0.35; this.golpe = 1; this.sacudir = 0.3; SFX.bump(); this.decir('¡Un Apagón! ¡Láser (L1)!'); }
        continue;
      }
      // barrera: no se pasa hasta romperla
      if (ds < 12 && ds > -4) {
        this.frenarEn(c.s - 14);
        if (this.bloqueo <= 0) {
          this.bloqueo = 1.6; SFX.bump();
          const B = BARRERA[c.b];
          if (!B.laser && this.cohetes === 0) { this.cohetes = 1; this.brillaAlfa = 1.2; this.decir('Alfa: ¡Te presto mi luz! Ahí tenés un cohete (R1).', 3); }
          else this.decir(B.laser ? '¡Bloqueado! ¡Láser (L1)!' : '¡Rocas! ¡Cohete (R1)!', 2.2);
        }
      }
    }
    if (this.golpe > 0) this.golpe -= dt;
    if (this.bloqueo > 0) this.bloqueo -= dt;
  },
  // ---------- el jefe de los Apagones ----------
  moverJefe(dt) {
    const j = this.jefe, yo = this.yo, p = this.pista;
    const obj = OBJ_JEFE[j.obj] ? OBJ_JEFE[j.obj][0] : null;
    const vBase = obj === 'laser' || obj === 'cohete' ? 115 : 150;
    const vObj = j.huye > 0 ? 250 : vBase;
    j.v += (vObj - j.v) * Math.min(1, dt * 2);
    j.s += j.v * dt; if (j.s >= p.L) { j.s -= p.L; j.vuelta++; }
    j.d = Math.sin(T * 0.9) * 10 + (j.empuje || 0); j.empuje = (j.empuje || 0) * (1 - dt * 2);
    if (j.huye > 0) j.huye -= dt;
    if (j.golpeT > 0) j.golpeT -= dt;
    const dP = this.prog(j) - this.prog(yo);
    // Caro sabe adónde apuntar
    this.dObj = obj === 'izq' && dP < 60 ? j.d - 22 : obj === 'der' && dP < 60 ? j.d + 22 : (dP < 90 ? j.d : 0);
    if (dP < -30 && j.huye <= 0) { j.s = yo.s + 120; j.vuelta = yo.vuelta; if (j.s >= p.L) { j.s -= p.L; j.vuelta++; } }   // nunca queda atrás
    if (j.golpeT > 0) return;
    const dd = yo.d - j.d;
    if (obj === 'atras' && dP > 0 && dP < 24 && Math.abs(dd) < 14) this.golpeJefe('atras');
    if (obj === 'izq' && dP > -8 && dP < 18 && dd < -10 && dd > -32) this.golpeJefe('izq');
    if (obj === 'der' && dP > -8 && dP < 18 && dd > 10 && dd < 32) this.golpeJefe('der');
    if ((obj === 'izq' || obj === 'der') && dP > 0 && dP < 16 && Math.abs(dd) < 9) { yo.vx *= 0.6; yo.vy *= 0.6; j.golpeT = 0.4; SFX.bump(); this.decir('¡De costado! ¡Caro, por al lado!', 1.4); }
  },
  golpeJefe(tipo) {
    if (this.fase !== 'carrera') return;
    const j = this.jefe, obj = OBJ_JEFE[j.obj] && OBJ_JEFE[j.obj][0];
    const [x, y] = this.pos(j.s, j.d);
    if (tipo === 'laser' && obj !== 'laser') { this.explotar(x, y, 5, ['#9fe0ff']); if (obj === 'cohete') this.decir('¡Ya no tiene escudo! ¡El cohete (R1)!'); return; }
    if (tipo === 'cohete' && obj !== 'cohete') { this.explotar(x, y, 10); this.decir(obj === 'laser' ? '¡Primero el escudo, con el láser (L1)!' : '¡Primero hay que chocarlo!'); return; }
    if (tipo !== obj) return;
    j.obj++; j.golpeT = 1; this.sacudir = 0.45; this.explotar(x, y, 26);
    noise(now(), 0.4, 0.12, 200); SFX.bump();
    const yo = this.yo;
    if (tipo === 'atras' || tipo === 'izq' || tipo === 'der') { yo.vx *= 0.5; yo.vy *= 0.5; j.huye = 2.2; j.empuje = tipo === 'izq' ? 12 : tipo === 'der' ? -12 : 0; }
    if (j.obj === 3) j.escudo = true;
    if (tipo === 'laser') j.escudo = false;
    const msgs = { atras: '¡PUM! ¡Se escapa! ¡Seguilo!', izq: '¡CRASH! ¡Otra vez se escapa!', der: '¡Se le trabó la aspiradora! ¡Tiene un escudo!', laser: '¡Escudo roto!', cohete: '¡BOOOM! ¡La aspiradora explotó!' };
    if (tipo === 'cohete') { this.fase = 'fin'; this.tf = 0; this.gano = true; this.final = 0.01; SFX.victoria(); this.explotar(x, y, 60, ['#ffd23f', '#ffffff', '#9fe0ff', '#ff8c3f']); this.decir(msgs.cohete, 3); return; }
    this.decir(msgs[tipo] + (OBJ_JEFE[j.obj] ? ' ' + OBJ_JEFE[j.obj][1] : ''), 3);
    if (j.obj === 4 && this.cohetes === 0) { this.cohetes = 1; this.brillaAlfa = 1.2; }
  },
  revisarFin() {
    if (this.jefe) return;
    if (this.tf > 5 && this.prog(this.yo) >= this.pista.L * 2 - 30) { this.fase = 'fin'; this.tf = 0; this.gano = true; SFX.victoria(); const [x, y] = this.pos(this.pista.L - 10, 22); this.explotar(x, y, 40, ['#ffd23f', '#ffffff']); }
  },
  moverParts(dt) {
    for (const q of this.parts) { q.t += dt; q.x += (q.vx || 0) * dt; q.y += (q.vy || 0) * dt; }
    this.parts = this.parts.filter(q => q.t < q.vida);
  },

  // ---------- dibujo ----------
  draw() {
    if (this.fase === 'pres') { this.dibujarPres(); return; }
    const yo = this.yo, p = this.pista;
    if (this.sacudir > 0) this.sacudir -= 1 / 60;
    const sh = this.sacudir > 0 ? (Math.random() - 0.5) * 4 : 0;
    let sx = 0, sy = 0; for (let j = 2; j <= 70; j += 4) { const t = p.tan[(yo.i + j) % p.N]; sx += t[0]; sy += t[1]; }
    const objA = Math.atan2(sy, sx); let d = objA - this.camA; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.camA += Math.max(-1.4 / 60, Math.min(1.4 / 60, d * 0.05));
    const th = -Math.PI / 2 - this.camA;
    this.camC = Math.cos(th); this.camS = Math.sin(th);
    this.camL = [yo.x + Math.cos(this.camA) * 40 + sh, yo.y + Math.sin(this.camA) * 40 + sh];
    this.camO = [W / 2, H * 0.52]; this.camR = Math.hypot(RVW, RVH) / 2 + 10;
    ctx.fillStyle = '#141a28'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(this.camO[0], this.camO[1]); ctx.scale(RALLY_ZOOM, RALLY_ZOOM); ctx.rotate(th); ctx.translate(-this.camL[0], -this.camL[1]);
    this.copiarCapa();
    // luces de los postes (titilan)
    for (const [x, y, i] of this.postes) { if (!this.ve(x, y, 8)) continue; ctx.fillStyle = (i / 18 + Math.floor(T * 3)) % 3 ? '#ffd56a' : '#fff4c0'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); }
    // tiros (en el mundo)
    for (const t of this.tiros) {
      if (t.tipo === 'laser') { ctx.strokeStyle = '#7ff0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(t.x - Math.cos(t.a) * 16, t.y - Math.sin(t.a) * 16); ctx.lineTo(t.x, t.y); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke(); }
    }
    ctx.restore();
    // cosas derechas en la pantalla, de atrás para adelante
    const lista = [];
    for (const c of this.cosas) {
      if (!c.vivo) continue; const [x, y] = this.pos(c.s, c.d); if (!this.ve(x, y, 40)) continue;
      lista.push({ x, y, c });
    }
    if (this.jefe) { const [x, y] = this.pos(this.jefe.s, this.jefe.d); if (this.ve(x, y, 60)) lista.push({ x, y, jefe: true }); }
    lista.push({ x: yo.x, y: yo.y, yo: true });
    for (const o of lista) o.sc = this.scr(o.x, o.y);
    lista.sort((a, b) => a.sc[1] - b.sc[1]);
    for (const o of lista) this.dibujarCosa(o);
    // cohetes (derechos, con su fuego)
    for (const t of this.tiros) if (t.tipo === 'cohete') { const [x, y] = this.scr(t.x, t.y); const im = IMG.c6_it_cohete; if (im) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(t.a + th); ctx.drawImage(im, -im.width / 2, -im.height / 2); ctx.restore(); } }
    this.dibujarParts();
    // la estrella de la meta
    if (!this.jefe && this.yo.vuelta >= 1) { const [x, y] = this.pos(this.pista.L - 10, 22); if (this.ve(x, y, 40)) { const [a, b] = this.scr(x, y); const im = IMG.c6_it_estrella; const sube = this.fase === 'fin' ? Math.min(160, this.tf * 90) : 0; if (im) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffe680'; ctx.beginPath(); ctx.arc(a, b - 16 - sube, 22 + Math.sin(T * 4) * 3, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.drawImage(im, Math.round(a - im.width / 2), Math.round(b - im.height - sube)); } } }
    // un poco de oscuridad en los bordes de la pantalla (es de noche)
    if (!RALLY_CACHE.vin) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const gr = g.createRadialGradient(W / 2, H * 0.55, 60, W / 2, H * 0.55, 220); gr.addColorStop(0, 'rgba(10,14,30,0)'); gr.addColorStop(1, 'rgba(10,14,30,0.65)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); RALLY_CACHE.vin = c; }
    ctx.drawImage(RALLY_CACHE.vin, 0, 0);
    if (this.final) this.dibujarFinalJefe();
    this.dibujarHUD();
  },
  dibujarCosa(o) {
    const [x, y] = o.sc;
    if (o.yo) {
      const im = IMG.c6_buggy_atras; if (!im) return; const fw = im.width / 5, f = this.lvl - 1;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y + 2), 14, 4, 0, 0, 7); ctx.fill();
      // faros
      ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.moveTo(x - 8, y - 20); ctx.lineTo(x - 26, y - 90); ctx.lineTo(x + 26, y - 90); ctx.lineTo(x + 8, y - 20); ctx.fill(); ctx.globalAlpha = 1;
      const inc = Math.max(-0.25, Math.min(0.25, -this.yo.vl * 0.004)), bote = (this.yo.v > 30 && Math.floor(T * 14) % 2) ? 1 : 0;
      ctx.save(); ctx.translate(Math.round(x), Math.round(y + 3 - bote)); ctx.rotate(inc); ctx.drawImage(im, f * fw, 0, fw, im.height, -fw / 2, -im.height, fw, im.height); ctx.restore();
      // Alfa colgada del espejito: brilla cuando junta estrellitas
      const al = IMG.c6_alfa; if (al) { const aw = al.width / 5, pose = this.brillaAlfa > 0 ? 3 : 0; ctx.save(); ctx.translate(Math.round(x + 12), Math.round(y - im.height - 2 + Math.sin(T * 5) * 1.5)); ctx.scale(0.6, 0.6); ctx.drawImage(al, pose * aw, 0, aw, al.height, -aw / 2, -al.height, aw, al.height); ctx.restore(); }
      return;
    }
    if (o.jefe) {
      const j = this.jefe, im = IMG.c6_jefe; if (!im) return; const fw = im.width / 2, f = j.huye > 0 || j.obj >= 3 ? 1 : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y + 2), 18, 5, 0, 0, 7); ctx.fill();
      const temb = j.golpeT > 0 ? (Math.random() - 0.5) * 4 : 0;
      ctx.drawImage(im, f * fw, 0, fw, im.height, Math.round(x - fw / 2 + temb), Math.round(y - im.height + 2), fw, im.height);
      if (j.escudo) { ctx.strokeStyle = `rgba(127,240,255,${0.6 + Math.sin(T * 8) * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 22, 30, 0, 7); ctx.stroke(); }
      // mira sobre el jefe cuando hay que dispararle
      const obj = OBJ_JEFE[j.obj] && OBJ_JEFE[j.obj][0];
      if ((obj === 'laser' || obj === 'cohete') && IMG.c6_it_mira) ctx.drawImage(IMG.c6_it_mira, Math.round(x - 11), Math.round(y - 34 + Math.sin(T * 6) * 2));
      return;
    }
    const c = o.c;
    if (c.tipo === 'est') { const im = IMG.c6_it_estrellita; if (im) { ctx.globalAlpha = 0.4; ctx.fillStyle = '#fff2a0'; ctx.beginPath(); ctx.arc(x, y - 8, 7 + Math.sin(T * 6 + c.s) * 1.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height - 2 + Math.sin(T * 4 + c.s) * 2)); } return; }
    if (c.tipo === 'dron') { const im = IMG.c6_apagones; if (im) { const fw = im.width / 4; ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y + 2), 9, 3, 0, 0, 7); ctx.fill(); ctx.drawImage(im, (Math.floor(T * 4 + c.s0) % 2 ? 2 : 0) * fw, 0, fw, im.height, Math.round(x - fw / 2), Math.round(y - im.height - 8 + Math.sin(T * 5 + c.ph) * 2), fw, im.height); } return; }
    // barrera: de borde a borde del camino
    const B = BARRERA[c.b], im = IMG[B.img]; if (!im) return;
    const p = this.pista, i = this.idx(c.s), n = p.nor[i], q = p.S[i];
    const pasos = c.b === 'reja' ? 2 : c.b === 'rocas' ? 2 : 3;
    for (let k = 0; k < pasos; k++) {
      const off = (k - (pasos - 1) / 2) * (RALLY_HW * 2 / pasos);
      const [a, b] = this.scr(q[0] + n[0] * off, q[1] + n[1] * off);
      ctx.drawImage(im, Math.round(a - im.width / 2), Math.round(b - im.height + 2));
    }
    // mira de la puntería
    if (this.objetivo() === c && IMG.c6_it_mira && Math.floor(T * 4) % 2) ctx.drawImage(IMG.c6_it_mira, Math.round(x - 11), Math.round(y - 30));
  },
  dibujarParts() {
    for (const q of this.parts) {
      const [x, y] = this.scr(q.x, q.y), k = q.t / q.vida;
      if (q.tipo === 'polvo') { ctx.fillStyle = `rgba(200,180,150,${0.35 * (1 - k)})`; ctx.beginPath(); ctx.arc(x, y, 2 + k * 5, 0, 7); ctx.fill(); }
      else if (q.tipo === 'chispa') { ctx.fillStyle = q.c; ctx.fillRect(Math.round(x), Math.round(y - 10), 2, 2); }
      else if (q.tipo === 'boom') { const im = IMG.c6_it_explosion; if (im) { const s = 0.6 + k * 0.8; ctx.globalAlpha = 1 - k; ctx.drawImage(im, x - im.width * s / 2, y - 12 - im.height * s / 2, im.width * s, im.height * s); ctx.globalAlpha = 1; } }
    }
  },
  dibujarFinalJefe() {   // al romper la aspiradora, sale toda la luz y el cielo se llena de estrellas
    this.final += 1 / 60; const k = Math.min(1, this.final / 1.5);
    ctx.fillStyle = `rgba(255,250,220,${Math.max(0, 0.9 - this.final * 0.6)})`; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 60 * k; i++) { const x = (i * 97) % W, y = (i * 53) % (H - 40); ctx.fillStyle = (i + Math.floor(T * 4)) % 3 ? '#fff6c0' : '#ffffff'; ctx.fillRect(x, y, 2, 2); }
  },
  dibujarHUD() {
    // cohetes
    panel(4, 4, 92, 18, 'rgba(10,14,40,0.8)', '#ffd23f');
    for (let k = 0; k < 5; k++) { const im = IMG.c6_it_cohete; if (im) { ctx.globalAlpha = k < this.cohetes ? 1 : 0.25; ctx.drawImage(im, 0, 0, im.width, im.height, 8 + k * 17, 6, 15, 15 * im.height / im.width); ctx.globalAlpha = 1; } }
    // progreso o lo que hay que hacer con el jefe
    if (!this.jefe) {
      const pr = Math.max(0, Math.min(1, this.prog(this.yo) / (this.pista.L * 2 - 30)));
      panel(W - 92, 4, 88, 18, 'rgba(10,14,40,0.8)', '#ffd23f'); ctx.fillStyle = '#3a3050'; ctx.fillRect(W - 86, 11, 64, 4); ctx.fillStyle = '#ffd23f'; ctx.fillRect(W - 86, 11, Math.round(64 * pr), 4);
      const im = IMG.c6_it_estrellita; if (im) ctx.drawImage(im, W - 20, 7);
    } else {
      const j = this.jefe; panel(W - 92, 4, 88, 18, 'rgba(10,14,40,0.8)', '#ffd23f');
      for (let k = 0; k < 5; k++) { ctx.fillStyle = k < j.obj ? '#ffd23f' : '#3a3050'; ctx.fillRect(W - 86 + k * 16, 9, 12, 8); }
      if (OBJ_JEFE[j.obj] && this.fase === 'carrera' && this.cartelT <= 0) { const t = OBJ_JEFE[j.obj][1]; const w = textWidth(t) + 10; panel(160 - w / 2, H - 22, w, 16, 'rgba(10,14,40,0.85)', '#ff8c3f'); drawTextCenter(t, 160, H - 18, '#ffffff'); }
    }
    if (this.fase === 'cuenta') { const c = 3 - Math.floor(this.tf); drawTextCenter(c > 0 ? String(c) : '¡YA!', 160, 70, '#ffd23f', 3, '#141a28'); }
    if (this.cartelT > 0 && this.cartel) { const L = wrapLines(this.cartel, 42), w = Math.min(312, Math.max(...L.map(l => textWidth(l))) + 12), y = H - 28 - L.length * 11; panel(160 - w / 2, y, w, L.length * 11 + 6, 'rgba(10,14,40,0.88)', '#ffd23f'); L.forEach((l, i) => drawTextCenter(l, 160, y + 4 + i * 11, '#ffffff')); }
    if (this.fase === 'fin' && this.tf > 1) {
      panel(50, 46, 220, 48, 'rgba(10,14,40,0.9)', '#ffd23f');
      drawTextCenter(this.jefe ? '¡Le ganaron al jefe!' : '¡Llegaron a la estrella!', 160, 54, '#ffd23f', 1, '#141a28');
      drawTextCenter(this.jefe ? '¡Volvió la luz a la isla!' : 'La estrella vuelve al cielo', 160, 68, '#ffffff');
      if (this.tf > 2.8 && Math.floor(T * 2) % 2) drawTextCenter('A: seguir', 160, 82, '#9fe0ff');
    }
    if (this.fase === 'carrera' && this.tf < 6) drawTextCenter('L1: láser    R1: cohete', 160, H - 10, '#c8d0ff', 1, '#141a28');
    if (this.menu) {
      const m = this.menu; panel(80, 56, 160, 16 + m.ops.length * 13, 'rgba(10,14,40,0.94)', '#ffd23f');
      m.ops.forEach((o, i) => drawTextCenter((i === m.op ? '> ' : '  ') + o + (i === m.op ? ' <' : '  '), 160, 64 + i * 13, i === m.op ? '#ffd23f' : '#ffffff'));
    }
  },
  dibujarPres() {
    const im = IMG.fondo_e_playa; if (im) ctx.drawImage(im, 0, 0, W, H); ctx.fillStyle = 'rgba(10,14,40,0.45)'; ctx.fillRect(0, 0, W, H);
    const b = IMG.c6_buggy_lado; if (b) { const fw = b.width / 5; ctx.drawImage(b, (this.lvl - 1) * fw, 0, fw, b.height, 135, 50, fw, b.height); }
    panel(14, 104, 292, 66, 'rgba(10,14,40,0.9)', '#ffd23f');
    drawTextCenter(this.def.titulo, 160, 112, '#ffd23f', 1, '#141a28');
    drawTextCenter(this.jefe ? 'Chocalo 3 veces, después láser y cohete' : 'Dos vueltas hasta la estrella caída', 160, 126, '#ffffff');
    drawTextCenter('L1: láser (cajas, barriles, robots)', 160, 138, '#9fe0ff');
    drawTextCenter('R1: cohete (rocas y rejas)', 160, 149, '#ffb080');
    if (Math.floor(T * 2) % 2) drawTextCenter('A: largar', 160, 160, '#ffd23f');
  },
};
// Al terminar una etapa de la aventura se vuelve a la playa, donde sigue la historia
function volverALaPlaya(n, gano) {
  if (E) {
    if (gano && (E.f.etapas || 0) === n - 1) E.f.etapas = n;
    E.f.vuelta6 = { n, gano }; E.esc = 'eplaya'; E.x = 150; E.dir = 1; guardarAv();
  }
  go('aventura');
}
