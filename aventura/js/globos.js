'use strict';
/* =====================================================================
   CAPÍTULO 5 · CARRERAS DE GLOBOS (motor)
   Vista desde arriba sobre el cielo. Caro maneja el timón sola y Cata maneja el fuego:
   gatillo derecho (o A) = quemador, gatillo izquierdo (o B) = soltar aire.
   La línea de colores dice qué hacer: verde = fuego, amarillo = nada, rojo = frenar.
   R1 tira corazones y L1 tira burbujas (no hacen nada, son para jugar y probar los botones).
   ===================================================================== */
const GLOBO_HW = 34;              // medio ancho de la pista
const PROBADOR = true;            // muestra abajo qué botones se están apretando (para probar el joystick)

// Las pistas: puntos por donde pasa la curva (se cierra sola) y qué cosas asoman por los bordes
const PISTAS_GLOBO = {
  puerto: {
    titulo: 'Carrera 1: El puerto suspendido', rival: 'sandia', rivalNombre: 'las Mellizas Sandía', pres: 'pres_puerto',
    puntos: [[220, 720], [200, 380], [330, 200], [600, 210], [720, 420], [900, 470], [1060, 260], [1270, 300], [1320, 620], [1110, 800], [820, 720], [560, 840], [360, 840]],
    bordes: [1, 2], aros: [0.12, 0.36, 0.58, 0.83], vueltas: 2,
  },
};
const RIVALES_GLOBO = {
  sandia:  { img: 'c5_r_sandia',  vmax: 88,  hab: 0.76 },
  pescado: { img: 'c5_r_pescado', vmax: 103, hab: 0.90 },
  mamaiz:  { img: 'c5_r_mamaiz',  vmax: 108, hab: 0.92 },
  inflon:  { img: 'c5_r_inflon',  vmax: 118, hab: 0.95 },
};

// ---------- Dibujos que se hacen una sola vez ----------
const GLOBO_CACHE = {};
function globoCielo() {
  if (GLOBO_CACHE.cielo) return GLOBO_CACHE.cielo;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4fb4f5'); g.addColorStop(1, '#a6e0ff');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  return (GLOBO_CACHE.cielo = c);
}
function globoNube(semilla, s, alfa) {   // una nube redonda de pixeles, con sombra celeste abajo
  const key = semilla + '_' + s + '_' + alfa;
  if (GLOBO_CACHE[key]) return GLOBO_CACHE[key];
  let r = semilla * 9301 + 49297; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const c = document.createElement('canvas'); c.width = s * 4; c.height = s * 2.4; const x = c.getContext('2d');
  const bolas = []; for (let i = 0; i < 7; i++) bolas.push([s * 2 + (rnd() - 0.5) * s * 2.6, s * 1.2 + (rnd() - 0.5) * s * 0.5, s * (0.45 + rnd() * 0.4)]);
  x.globalAlpha = alfa;
  x.fillStyle = '#9ccbef'; for (const [bx, by, br] of bolas) { x.beginPath(); x.arc(bx, by + s * 0.18, br, 0, 7); x.fill(); }
  x.fillStyle = '#ffffff'; for (const [bx, by, br] of bolas) { x.beginPath(); x.arc(bx, by, br, 0, 7); x.fill(); }
  x.fillStyle = '#f4fbff'; for (const [bx, by, br] of bolas) { x.beginPath(); x.arc(bx - br * 0.25, by - br * 0.35, br * 0.45, 0, 7); x.fill(); }
  return (GLOBO_CACHE[key] = c);
}
const COLORES_FIESTA = ['#ff4d6d', '#ffd23f', '#4cc96b', '#3fa2ff', '#c86bff', '#ff8c3f'];
function corazonPix(x, y, k, color) {   // corazón de 7x6 pixeles
  const M = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  ctx.fillStyle = '#281e3c';
  for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) if (M[j][i] === 'X') ctx.fillRect(x + (i - 3.5) * k - 1, y + (j - 3) * k - 1, k + 2, k + 2);
  ctx.fillStyle = color;
  for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) if (M[j][i] === 'X') ctx.fillRect(x + (i - 3.5) * k, y + (j - 3) * k, k, k);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2.5 * k, y - 2 * k, k, k);
}

// ---------- La pista: curva cerrada, muestreada cada 4 px ----------
function armarPistaGlobo(def) {
  const P = def.puntos, n = P.length, pts = [];
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    for (let k = 0; k < 40; k++) {
      const t = k / 40, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      pts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  // remuestrear a pasos parejos
  const S = []; let acc = 0; S.push(pts[0]);
  for (let i = 1; i <= pts.length; i++) {
    const a = pts[i - 1], b = pts[i % pts.length]; let seg = Math.hypot(b[0] - a[0], b[1] - a[1]), u = 0;
    while (acc + (seg - u) >= 4) { u += 4 - acc; acc = 0; const t = u / seg; S.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    acc += seg - u;
  }
  S.pop();
  const N = S.length, tan = [], nor = [], kap = [];
  for (let i = 0; i < N; i++) {
    const a = S[(i - 1 + N) % N], b = S[(i + 1) % N]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    tan.push([tx, ty]); nor.push([-ty, tx]);
  }
  for (let i = 0; i < N; i++) {   // curvatura suavizada, con signo
    let k = 0; for (let j = -3; j <= 3; j++) { const a = tan[(i + j - 1 + N) % N], b = tan[(i + j + 1 + N) % N]; k += (a[0] * b[1] - a[1] * b[0]) / 8; }
    kap.push(k / 7);
  }
  return { S, tan, nor, kap, N, L: N * 4 };
}

SCENES.globos = {
  enter(arg) {
    arg = arg || {};
    this.def = PISTAS_GLOBO[arg.pista || 'puerto'];
    this.etapa = arg.etapa || 1;           // qué tan mejorado está Bombo (1 a 5)
    this.pista = armarPistaGlobo(this.def);
    const R = RIVALES_GLOBO[this.def.rival];
    this.rivalDef = R;
    // lo que puede Bombo según sus mejoras
    this.vmax = 100 + (this.etapa >= 3 ? 10 : 0) + (this.etapa >= 5 ? 6 : 0);
    this.acel = this.etapa >= 2 ? 72 : 52;
    this.agarre = this.etapa >= 4 ? 62 : 45;
    this.freno = this.etapa >= 5 ? 170 : 120;
    this.prepararLinea();
    this.decorar();
    this.yo = { s: 0, d: -11, v: 0, vuelta: 0, alt: 0, fuego: 0, fuera: 0, tamb: 0, dirTamb: 0 };
    this.riv = { s: 0, d: 12, v: 0, vuelta: 0, bob: 1.7 };
    this.fase = 'pres'; this.tf = 0; this.cuenta = 3;
    this.parts = []; this.cartel = null; this.turbo = 0; this.menu = null; this.repetir = 0;
    this.arosPasados = new Set();
    this.nubesBajas = []; this.nubesAltas = [];
    for (let i = 0; i < 14; i++) this.nubesBajas.push({ x: Math.random() * 1700, y: Math.random() * 1100, s: 6 + Math.random() * 6, sem: i + 1 });
    for (let i = 0; i < 6; i++) this.nubesAltas.push({ x: Math.random() * 2100, y: Math.random() * 1400, s: 14 + Math.random() * 8, sem: i + 30 });
    playSong('globos');
  },
  // velocidad máxima segura en cada punto de la pista y color de la línea
  prepararLinea() {
    const p = this.pista, lim = [];
    for (let i = 0; i < p.N; i++) lim.push(Math.min(this.vmax, Math.sqrt(this.agarre / Math.max(1e-4, Math.abs(p.kap[i])))));
    // hacia atrás: hay que poder frenar a tiempo
    const ideal = lim.slice();
    for (let vuelta = 0; vuelta < 2; vuelta++) for (let i = p.N - 1; i >= 0; i--) { const nx = ideal[(i + 1) % p.N]; ideal[i] = Math.min(ideal[i], Math.sqrt(nx * nx + 2 * this.freno * 0.8 * 4)); }
    this.ideal = ideal;
    this.colorLinea = ideal.map((v, i) => {
      if (ideal[(i + 4) % p.N] < v - 1.5) return 2;                          // rojo: antes de la curva, frenar
      if (v < this.vmax * 0.96 || ideal[(i + 16) % p.N] < this.vmax * 0.9) return 1;   // amarillo: en la curva, sin fuego
      return 0;                                                              // verde: fuego
    });
  },
  // color de la línea: cerca de Bombo depende de qué tan rápido va (si ya va lento, el rojo desaparece)
  colorEn(j) {
    const p = this.pista, yi = this.idx(this.yo.s), ad = (j - yi + p.N) % p.N;
    if (ad > 80) return this.colorLinea[j];
    const v = this.yo.v, lim = this.ideal[j];
    let minAd = lim; for (let k = 0; k < 18; k++) minAd = Math.min(minAd, this.ideal[(j + k) % p.N]);
    if (v > minAd + 1) return 2;
    if (v > minAd - 4) return 1;
    return 0;
  },
  decorar() {   // cosas de la isla asomando por fuera de los banderines
    const p = this.pista; this.deco = [];
    let r = 7; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    for (let y = -200; y < 1300; y += 70) for (let x = -200; x < 1700; x += 70) {
      const px = x + (rnd() - 0.5) * 50, py = y + (rnd() - 0.5) * 50;
      let dmin = 1e9; for (let i = 0; i < p.N; i += 3) { const q = p.S[i]; const dd = (q[0] - px) ** 2 + (q[1] - py) ** 2; if (dd < dmin) dmin = dd; }
      dmin = Math.sqrt(dmin);
      if (dmin > GLOBO_HW + 46 && dmin < GLOBO_HW + 170 && rnd() < 0.35) this.deco.push({ x: px, y: py, img: 'c5_borde' + this.def.bordes[Math.floor(rnd() * this.def.bordes.length)] });
    }
  },
  pos(s, d) { const p = this.pista, i = ((Math.floor(s / 4) % p.N) + p.N) % p.N, q = p.S[i], n = p.nor[i]; return [q[0] + n[0] * d, q[1] + n[1] * d]; },
  idx(s) { const p = this.pista; return ((Math.floor(s / 4) % p.N) + p.N) % p.N; },
  update(dt) {
    this.tf += dt;
    if (this.menu) { this.menuUpdate(); return; }
    if (this.fase === 'pres') { if (this.tf > 3.5 || (this.tf > 0.6 && inp.p.a)) { this.fase = 'cuenta'; this.tf = 0; } return; }
    if (inp.p.start) { this.menu = { op: 0, ops: ['Seguir', 'Empezar de nuevo', 'Salir'] }; SFX.ok(); return; }
    this.chiches(dt);
    if (this.fase === 'cuenta') {
      const c = 3 - Math.floor(this.tf);
      if (c !== this.cuenta) { this.cuenta = c; if (c > 0) tone(523, now(), 0.15, 'square', 0.08); else tone(1047, now(), 0.3, 'square', 0.09); }
      if (this.tf >= 3.6) { this.fase = 'carrera'; this.tf = 0; this.cartel = { txt: '¡Fuego con el gatillo derecho!', t: 2.5 }; }
      this.actualizarNubes(dt); return;
    }
    if (this.fase === 'carrera') { this.mover(dt); this.moverRival(dt); this.revisarFin(); }
    if (this.fase === 'fin') { this.mover(dt, true); this.moverRival(dt);
      if (this.tf > 2.5 && (inp.p.a || inp.p.start)) { SFX.ok(); this.menu = { op: 0, ops: this.gano ? ['Correr otra vez', 'Salir'] : ['Intentar de nuevo', 'Salir'] }; } }
    this.actualizarNubes(dt);
    if (this.cartel && (this.cartel.t -= dt) <= 0) this.cartel = null;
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
      this.enter({ pista: Object.keys(PISTAS_GLOBO).find(k => PISTAS_GLOBO[k] === this.def), etapa: this.etapa }); this.fase = 'cuenta'; this.tf = 0;
    }
  },
  gas() { return inp.gas || inp.a; },
  frenando() { return inp.freno || inp.b; },
  mover(dt, solo) {
    const yo = this.yo, p = this.pista;
    const g = !solo && this.gas(), f = !solo && this.frenando();
    yo.fuego += ((g ? 1 : 0) - yo.fuego) * Math.min(1, dt * 6);
    let vm = this.vmax + (this.turbo > 0 ? 34 : 0);
    if (g && !(yo.tamb > 0)) yo.v += this.acel * dt; else yo.v -= 8 * dt;
    if (f) yo.v -= this.freno * dt;
    if (solo) yo.v += (55 - yo.v) * Math.min(1, dt);
    if (yo.v > vm) yo.v += (vm - yo.v) * Math.min(1, dt * 3);
    yo.v = Math.max(g ? 0 : 18, yo.v);
    if (this.turbo > 0) this.turbo -= dt;
    // la curva: si entra muy rápido, se abre y Caro dobla peor
    const i = this.idx(yo.s), k = p.kap[i], lat = yo.v * yo.v * Math.abs(k);
    if (yo.tamb > 0) {   // se tambaleó: se abre hacia afuera y el fuego no sirve por un ratito
      yo.tamb -= dt; yo.d -= yo.dirTamb * 45 * dt; yo.v -= yo.v * 0.6 * dt;
    } else if (lat > this.agarre * 1.18 && !solo) {
      yo.tamb = 0.9; yo.dirTamb = Math.sign(k); yo.v *= 0.7; SFX.bump(); this.cartel = { txt: '¡Muy rápido! Bombo se tambalea', t: 1.6 };
    } else {
      yo.d += Math.sign(-yo.d) * Math.min(Math.abs(yo.d), 22 * dt);   // Caro vuelve al centro
    }
    // fuera de la pista
    if (Math.abs(yo.d) > GLOBO_HW) {
      yo.fuera += dt; yo.v += (20 - yo.v) * Math.min(1, dt * 3);
      if (yo.fuera > 0.3 && !this.cartel) this.cartel = { txt: 'Fuera de la pista · Y: volver al camino', t: 2 };
      if (inp.p.y || yo.fuera > 2.5) { yo.d = 0; yo.fuera = 0; yo.v = Math.min(yo.v, 40); SFX.sale(); }
    } else yo.fuera = 0;
    yo.s += yo.v * dt;
    if (yo.s >= p.L) { yo.s -= p.L; yo.vuelta++; if (!solo && yo.vuelta < this.def.vueltas) { this.cartel = { txt: '¡Última vuelta!', t: 2 }; SFX.control(); } this.arosPasados.clear(); }
    yo.alt = 5 + yo.fuego * 5 + Math.sin(T * 2.2) * 1.2;
    // aros de globitos: turbo
    this.def.aros.forEach((a, n) => {
      const sa = a * p.L; if (this.arosPasados.has(n)) return;
      if (yo.s > sa && yo.s - sa < 12) { this.arosPasados.add(n);
        if (Math.abs(yo.d) < 16) { this.turbo = 1.6; SFX.pelota(); const [x, y] = this.pos(yo.s, yo.d); for (let j = 0; j < 14; j++) this.parts.push({ tipo: 'brillo', x, y, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90, t: 0, vida: 0.7, c: COLORES_FIESTA[j % 6] }); }
      }
    });
    if (g && Math.random() < dt * 8) tone(90 + Math.random() * 30, now(), 0.06, 'sawtooth', 0.015);
  },
  moverRival(dt) {
    const r = this.riv, R = this.rivalDef, p = this.pista;
    const obj = Math.min(R.vmax, this.ideal[this.idx(r.s)] * R.hab + 6) * (this.fase === 'fin' && !this.gano ? 1 : 1);
    r.v += Math.sign(obj - r.v) * Math.min(Math.abs(obj - r.v), (obj > r.v ? 55 : 130) * dt);
    r.s += r.v * dt; if (r.s >= p.L) { r.s -= p.L; r.vuelta++; }
  },
  progreso(o) { return o.vuelta * this.pista.L + o.s; },
  revisarFin() {
    const meta = this.def.vueltas * this.pista.L;
    if (this.progreso(this.yo) >= meta || this.progreso(this.riv) >= meta) {
      this.gano = this.progreso(this.yo) >= this.progreso(this.riv);
      this.fase = 'fin'; this.tf = 0;
      if (this.gano) { SFX.victoria(); const [x, y] = this.pos(this.yo.s, this.yo.d); for (let j = 0; j < 40; j++) this.parts.push({ tipo: 'brillo', x, y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, t: 0, vida: 1.4, c: COLORES_FIESTA[j % 6] }); }
      else SFX.pierdeGorro();
    }
  },
  chiches(dt) {   // corazones (R1) y burbujas (L1)
    this.repetir -= dt;
    const yo = this.yo, i = this.idx(yo.s), t = this.pista.tan[i], [x, y] = this.pos(yo.s, yo.d);
    if ((inp.p.r1 || (inp.r1 && this.repetir <= 0))) {
      this.repetir = 0.14; const c = COLORES_FIESTA[Math.floor(Math.random() * 6)];
      this.parts.push({ tipo: 'corazon', x, y: y - yo.alt - 8, vx: t[0] * (yo.v + 110) + (Math.random() - 0.5) * 30, vy: t[1] * (yo.v + 110) - 20 + (Math.random() - 0.5) * 30, t: 0, vida: 1.3, c });
      tone(1200 + Math.random() * 600, now(), 0.06, 'triangle', 0.05, null, 1800);
    }
    if ((inp.p.l1 || (inp.l1 && this.repetir <= 0))) {
      this.repetir = 0.14;
      this.parts.push({ tipo: 'burbuja', x: x + (Math.random() - 0.5) * 10, y: y - yo.alt - 4, vx: t[0] * (yo.v * 0.6) + (Math.random() - 0.5) * 40, vy: t[1] * (yo.v * 0.6) - 25, t: 0, vida: 1.6, r: 3 + Math.random() * 4 });
      tone(500 + Math.random() * 300, now(), 0.08, 'sine', 0.06, null, 900);
    }
    for (const q of this.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.tipo === 'burbuja') { q.vy -= 18 * dt; q.vx *= 0.98; } else { q.vx *= 0.985; q.vy *= 0.985; } }
    this.parts = this.parts.filter(q => q.t < q.vida);
  },
  actualizarNubes(dt) { for (const n of this.nubesAltas) n.x += 6 * dt; for (const n of this.nubesBajas) n.x += 2 * dt; },
  draw() {
    if (this.fase === 'pres') { this.dibujarPres(); return; }
    const yo = this.yo, p = this.pista, i = this.idx(yo.s), [bx, by] = this.pos(yo.s, yo.d);
    const cx = bx + p.tan[i][0] * 40 - W / 2, cy = by + p.tan[i][1] * 30 - H / 2;
    this.cam = [cx, cy];
    ctx.drawImage(globoCielo(), 0, 0);
    // nubes de abajo (lejanas, se mueven más lento)
    for (const n of this.nubesBajas) { const img = globoNube(n.sem, Math.round(n.s), 0.75); const x = ((n.x - cx * 0.55) % 1700 + 1700) % 1700 - 300, y = ((n.y - cy * 0.55) % 1100 + 1100) % 1100 - 200; if (x > -img.width && x < W && y > -img.height && y < H) ctx.drawImage(img, x | 0, y | 0); }
    // cosas de la isla
    for (const d of this.deco) { const im = IMG[d.img]; if (!im) continue; const x = d.x - cx - im.width / 2, y = d.y - cy - im.height / 2; if (x > -im.width && x < W && y > -im.height && y < H) ctx.drawImage(im, x | 0, y | 0); }
    // franja suave de la pista
    this.dibujarFranja(cx, cy);
    this.dibujarLinea(cx, cy);
    this.dibujarBanderines(cx, cy);
    this.dibujarAros(cx, cy, false);
    // sombras y globos (de atrás para adelante)
    const cosas = [];
    const r = this.riv, [rx, ry] = this.pos(r.s, r.d);
    cosas.push({ x: rx, y: ry, img: IMG[this.rivalDef.img], alt: 8 + Math.sin(T * 2 + r.bob) * 1.5 });
    cosas.push({ x: bx, y: by, img: IMG['c5_bombo' + this.etapa], alt: yo.alt, yo: true });
    for (const c of cosas) { const sx = c.x - cx + c.alt * 0.5, sy = c.y - cy + 10; ctx.fillStyle = 'rgba(30,60,120,0.28)'; ctx.beginPath(); ctx.ellipse(sx, sy, 10 - c.alt * 0.25, 3.5 - c.alt * 0.08, 0, 0, 7); ctx.fill(); }
    cosas.sort((a, b) => a.y - b.y);
    for (const c of cosas) { if (!c.img) continue; const x = c.x - cx - c.img.width / 2, y = c.y - cy - c.img.height + 6 - c.alt;
      ctx.drawImage(c.img, x | 0, y | 0);
      if (c.yo && this.yo.fuego > 0.4) { ctx.fillStyle = Math.floor(T * 20) % 2 ? '#ffd23f' : '#ff8c3f'; ctx.fillRect((c.x - cx - 1) | 0, (y + c.img.height * 0.56) | 0, 3, 3); }
      if (c.yo && this.turbo > 0) { for (let j = 0; j < 3; j++) { ctx.fillStyle = COLORES_FIESTA[(Math.floor(T * 12) + j) % 6]; ctx.fillRect((c.x - cx - p.tan[i][0] * (14 + j * 6) + (Math.random() - 0.5) * 6) | 0, (c.y - cy - c.alt - p.tan[i][1] * (14 + j * 6)) | 0, 2, 2); } }
    }
    this.dibujarAros(cx, cy, true);
    this.dibujarParts(cx, cy);
    // nubes altas: pasan por arriba de todo, más rápido
    for (const n of this.nubesAltas) { const img = globoNube(n.sem, Math.round(n.s), 0.8); const x = ((n.x - cx * 1.3) % 2100 + 2100) % 2100 - 400, y = ((n.y - cy * 1.3) % 1400 + 1400) % 1400 - 300; if (x > -img.width && x < W && y > -img.height && y < H) ctx.drawImage(img, x | 0, y | 0); }
    this.dibujarHUD();
  },
  dibujarFranja(cx, cy) {
    const p = this.pista; ctx.fillStyle = 'rgba(255,255,255,0.10)';
    for (let i = 0; i < p.N; i += 2) { const q = p.S[i]; const x = q[0] - cx, y = q[1] - cy; if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue; ctx.beginPath(); ctx.arc(x, y, GLOBO_HW, 0, 7); ctx.fill(); }
  },
  dibujarLinea(cx, cy) {
    const p = this.pista, cols = ['#46d36a', '#ffd23f', '#ff4d4d'];
    for (const pasada of [0, 1]) for (let i = 0; i < p.N; i++) {
      const a = p.S[i], b = p.S[(i + 1) % p.N]; const x = a[0] - cx, y = a[1] - cy; if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
      ctx.strokeStyle = pasada ? cols[this.colorEn(i)] : '#281e3c'; ctx.lineWidth = pasada ? 3 : 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(b[0] - cx, b[1] - cy); ctx.stroke();
    }
  },
  dibujarBanderines(cx, cy) {
    const p = this.pista;
    for (const lado of [-1, 1]) {
      const D = lado * (GLOBO_HW + 5);
      ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 1;
      for (let i = 0; i < p.N; i += 2) {
        const a = p.S[i], n = p.nor[i], b = p.S[(i + 2) % p.N], nb = p.nor[(i + 2) % p.N];
        const x1 = a[0] + n[0] * D - cx, y1 = a[1] + n[1] * D - cy, x2 = b[0] + nb[0] * D - cx, y2 = b[1] + nb[1] * D - cy;
        if (x1 < -12 || x1 > W + 12 || y1 < -12 || y1 > H + 12) continue;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        if (i % 4 === 0) {
          const out = lado * 6, tx = (x1 + x2) / 2 + n[0] * out, ty = (y1 + y2) / 2 + n[1] * out;
          ctx.fillStyle = COLORES_FIESTA[(i / 4) % 6];
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(tx, ty); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#3c2a3a'; ctx.stroke(); ctx.strokeStyle = '#6b4a2e';
        }
        if (i % 24 === 0) { ctx.fillStyle = '#8a5a34'; ctx.fillRect((x1 - 1) | 0, (y1 - 6) | 0, 3, 8); ctx.fillStyle = '#ffd23f'; ctx.fillRect((x1 - 1) | 0, (y1 - 8) | 0, 3, 2); }
      }
    }
  },
  dibujarAros(cx, cy, delante) {   // aro de globitos cruzando la pista; mitad de atrás y mitad de adelante
    const p = this.pista;
    this.def.aros.forEach((a, n) => {
      const i = this.idx(a * p.L), q = p.S[i], nr = p.nor[i]; const x = q[0] - cx, y = q[1] - cy; if (x < -30 || x > W + 30 || y < -30 || y > H + 30) return;
      const usado = this.arosPasados.has(n);
      for (let k = 0; k < 14; k++) {
        const ang = k / 14 * Math.PI * 2, sen = Math.sin(ang), cos = Math.cos(ang);
        if ((sen > 0) !== delante) continue;
        const ox = nr[0] * cos * 15, oy = nr[1] * cos * 15 - sen * 7 - 8;
        ctx.fillStyle = '#281e3c'; ctx.beginPath(); ctx.arc(x + ox, y + oy, 3.4, 0, 7); ctx.fill();
        ctx.fillStyle = usado ? '#ffffff' : COLORES_FIESTA[k % 6]; ctx.beginPath(); ctx.arc(x + ox, y + oy, 2.5, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.fillRect((x + ox - 1) | 0, (y + oy - 2) | 0, 1, 1);
      }
    });
  },
  dibujarParts(cx, cy) {
    for (const q of this.parts) {
      const x = q.x - cx, y = q.y - cy, vida = 1 - q.t / q.vida;
      if (q.tipo === 'corazon') { ctx.globalAlpha = Math.min(1, vida * 2); corazonPix(x, y + Math.sin(q.t * 9) * 2, 2, q.c); ctx.globalAlpha = 1; }
      else if (q.tipo === 'burbuja') { ctx.globalAlpha = Math.min(1, vida * 2); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, q.r, 0, 7); ctx.stroke();
        ctx.fillStyle = 'rgba(200,240,255,0.35)'; ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect((x - q.r * 0.4) | 0, (y - q.r * 0.5) | 0, 1, 1); ctx.globalAlpha = 1; }
      else { ctx.fillStyle = q.c; ctx.fillRect(x | 0, y | 0, 2, 2); }
    }
  },
  dibujarHUD() {
    const yo = this.yo, r = this.riv;
    const vuelta = Math.min(this.def.vueltas, yo.vuelta + 1);
    panel(4, 4, 86, 16, 'rgba(20,40,90,0.8)', '#ffd23f'); drawText('Vuelta ' + vuelta + '/' + this.def.vueltas, 9, 8, '#ffffff');
    const pri = this.progreso(yo) >= this.progreso(r);
    panel(W - 46, 4, 42, 16, 'rgba(20,40,90,0.8)', pri ? '#46d36a' : '#ff6b6b'); drawText(pri ? '1ro' : '2do', W - 37, 8, pri ? '#9dffb0' : '#ffb0b0');
    // barrita de progreso: Bombo y el rival
    const meta = this.def.vueltas * this.pista.L, bx = 96, bw = W - 46 - 8 - bx;
    ctx.fillStyle = 'rgba(20,40,90,0.7)'; ctx.fillRect(bx, 10, bw, 4);
    const pr = Math.min(1, this.progreso(r) / meta), py = Math.min(1, this.progreso(yo) / meta);
    ctx.fillStyle = '#ff6b6b'; ctx.fillRect((bx + pr * bw - 2) | 0, 8, 4, 8);
    ctx.fillStyle = '#ffd23f'; ctx.fillRect((bx + py * bw - 2) | 0, 7, 4, 10);
    if (this.fase === 'cuenta') { const c = 3 - Math.floor(this.tf); drawTextCenter(c > 0 ? String(c) : '¡YA!', 160, 70, '#ffd23f', 3, '#281e3c'); }
    if (this.cartel) { panel(40, H - 42, 240, 16, 'rgba(20,40,90,0.85)', '#ffd23f'); drawTextCenter(this.cartel.txt, 160, H - 38, '#ffffff'); }
    if (this.fase === 'fin') {
      panel(70, 50, 180, 50, 'rgba(20,40,90,0.9)', '#ffd23f');
      drawTextCenter(this.gano ? '¡Ganaron!' : '¡Casi!', 160, 58, this.gano ? '#ffd23f' : '#ffb0b0', 2, '#281e3c');
      drawTextCenter(this.gano ? '¡Le ganaron a ' + this.def.rivalNombre.split(' ').slice(-1)[0] + '!' : 'Probá de nuevo, sin apuro', 160, 80, '#ffffff');
      if (this.tf > 2.5 && Math.floor(T * 2) % 2) drawTextCenter('A: seguir', 160, 106, '#ffd23f', 1, '#281e3c');
    }
    if (PROBADOR) {
      const b = [['GAS', inp.gas], ['FRENO', inp.freno], ['A', inp.a], ['B', inp.b], ['R1', inp.r1], ['L1', inp.l1]];
      let x = 4; for (const [t, on] of b) { const w = t.length * 8 + 6; ctx.fillStyle = on ? '#46d36a' : 'rgba(20,40,90,0.55)'; ctx.fillRect(x, H - 13, w, 10); drawText(t, x + 3, H - 12, on ? '#ffffff' : '#9fb4d8'); x += w + 3; }
    }
    if (this.menu) {
      const m = this.menu; panel(100, 60, 120, 14 + m.ops.length * 13, 'rgba(20,40,90,0.95)', '#ffd23f');
      m.ops.forEach((o, i) => drawTextCenter((i === m.op ? '> ' : '  ') + o + (i === m.op ? ' <' : '  '), 160, 67 + i * 13, i === m.op ? '#ffd23f' : '#ffffff'));
    }
  },
  dibujarPres() {
    const im = IMG['c5_' + this.def.pres]; if (im) ctx.drawImage(im, 0, 0, W, H);
    panel(20, 118, 280, 50, 'rgba(20,40,90,0.88)', '#ffd23f');
    drawTextCenter(this.def.titulo, 160, 126, '#ffd23f', 1, '#281e3c');
    drawTextCenter('Contra ' + this.def.rivalNombre, 160, 140, '#ffffff');
    if (Math.floor(T * 2) % 2) drawTextCenter('A: largar', 160, 154, '#9fe0ff');
  },
};
