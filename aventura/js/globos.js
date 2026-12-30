'use strict';
/* =====================================================================
   CAPÍTULO 5 · CARRERAS DE GLOBOS (motor)
   Vista desde arriba sobre el cielo. Caro maneja el timón sola y Cata maneja el fuego:
   gatillo derecho (o A) = quemador, gatillo izquierdo (o B) = soltar aire.
   La línea de colores dice qué hacer: verde = fuego, amarillo = nada, rojo = frenar.
   R1 tira corazones y L1 tira burbujas (no hacen nada, son para jugar y probar los botones).
   ===================================================================== */
const GLOBO_HW = 34;              // medio ancho de la pista
const GLOBO_SOLTAR = 75;          // cuánto frena Bombo solo con soltar el fuego (px/s²)
const GLOBO_ZOOM = 0.72;          // se ve el mundo más chico: más pista por delante
const GVW = Math.round(W / GLOBO_ZOOM), GVH = Math.round(H / GLOBO_ZOOM);
const PROBADOR = false;           // muestra abajo qué botones se están apretando (para probar el joystick)

// Las pistas: puntos por donde pasa la curva (se cierra sola) y qué cosas asoman por los bordes
const PISTAS_GLOBO = {
  puerto: {
    titulo: 'Carrera 1: El puerto suspendido', rivales: ['sandia'], rivalNombre: 'las Mellizas Sandía', ganaA: 'las Mellizas', pres: 'pres_puerto', etapa: 1, clasifica: 1,
    puntos: [[260, 700], [240, 420], [380, 250], [660, 230], [900, 320], [1150, 270], [1340, 430], [1310, 690], [1080, 830], [760, 780], [480, 860]],
    bordes: [1, 2], aros: [0.06, 0.15, 0.24, 0.4, 0.52, 0.66, 0.78, 0.9], vientos: [0.3, 0.71], vueltas: 2,
  },
  jardines: {
    titulo: 'Carrera 2: Los jardines flotantes', rivales: ['pescado'], rivalNombre: 'Pescado Rabioso', ganaA: 'Pescado Rabioso', pres: 'pres_jardines', etapa: 2, clasifica: 1,
    puntos: [[250, 650], [220, 380], [400, 220], [600, 330], [780, 200], [1000, 240], [1080, 450], [900, 570], [1100, 700], [1330, 620], [1390, 850], [1100, 970], [760, 880], [520, 990], [300, 900]],
    bordes: [3, 4, 5], aros: [0.05, 0.13, 0.27, 0.36, 0.5, 0.61, 0.74, 0.86, 0.95], vientos: [0.2, 0.55, 0.8], vueltas: 2,
  },
  cometas: {
    titulo: 'Carrera 3: El barrio de las cometas', rivales: ['mamaiz'], rivalNombre: 'Mamá Iz', ganaA: 'Mamá Iz', pres: 'pres_cometas', etapa: 3, clasifica: 1,
    puntos: [[300, 800], [200, 520], [330, 280], [620, 200], [820, 380], [1000, 180], [1300, 260], [1350, 520], [1150, 640], [1350, 820], [1050, 980], [700, 860], [480, 960]],
    bordes: [6, 7], aros: [0.08, 0.22, 0.33, 0.45, 0.6, 0.72, 0.88], vientos: [0.4, 0.92], vueltas: 2,
    cruzados: [{ a: 0.14, largo: 150, lado: 1 }, { a: 0.5, largo: 150, lado: -1 }, { a: 0.78, largo: 130, lado: 1 }],
  },
  torre: {
    titulo: 'Carrera 4: La torre de los amarres', rivales: ['sandia', 'pescado', 'mamaiz'], rivalNombre: 'las tres juntas', ganaA: 'todas', pres: 'pres_torre', etapa: 4, clasifica: 2,
    puntos: [[300, 700], [250, 400], [450, 200], [700, 330], [950, 200], [1150, 380], [1000, 560], [1180, 760], [950, 920], [700, 780], [450, 920]],
    bordes: [8, 9], aros: [0.07, 0.18, 0.3, 0.42, 0.55, 0.66, 0.79, 0.9], vientos: [0.25, 0.6], vueltas: 2,
  },
  nubes: {
    titulo: 'Final: Entre las nubes', rivales: ['inflon'], rivalNombre: 'Inflón', ganaA: 'Inflón', pres: 'pres_nubes', etapa: 5, clasifica: 1, cielo: 'atardecer', rafagas: true,
    puntos: [[250, 750], [200, 450], [350, 200], [700, 150], [1000, 250], [1250, 180], [1450, 400], [1300, 650], [1500, 850], [1250, 1000], [900, 900], [600, 1000], [400, 950]],
    bordes: [10, 11, 12], aros: [0.05, 0.12, 0.2, 0.31, 0.43, 0.52, 0.63, 0.74, 0.85, 0.94], vientos: [0.27, 0.68], vueltas: 2,
  },
};
const ORDEN_GLOBO = ['puerto', 'jardines', 'cometas', 'torre', 'nubes'];
const RIVALES_GLOBO = {
  sandia:  { img: 'c5_r_sandia',  vmax: 165, hab: 0.84 },
  pescado: { img: 'c5_r_pescado', vmax: 175, hab: 0.90 },
  mamaiz:  { img: 'c5_r_mamaiz',  vmax: 185, hab: 0.92 },
  inflon:  { img: 'c5_r_inflon',  vmax: 200, hab: 0.9 },
};

// ---------- Dibujos que se hacen una sola vez ----------
const GLOBO_CACHE = {};
function globoCielo(tipo) {
  const k = 'cielo_' + (tipo || 'dia'); if (GLOBO_CACHE[k]) return GLOBO_CACHE[k];
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H);
  if (tipo === 'atardecer') { g.addColorStop(0, '#e98a5e'); g.addColorStop(0.55, '#f6b27a'); g.addColorStop(1, '#ffdcae'); }
  else { g.addColorStop(0, '#4fb4f5'); g.addColorStop(1, '#a6e0ff'); }
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  return (GLOBO_CACHE[k] = c);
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
    this.pistaId = arg.pista || 'puerto';
    this.historia = !!arg.historia;   // carrera de la aventura: al terminar se vuelve al puerto
    this.etapa = arg.etapa || this.def.etapa || 1;   // qué tan mejorado está Bombo (1 a 5)
    this.pista = armarPistaGlobo(this.def);
    // lo que puede Bombo según sus mejoras
    this.vmax = 175 + (this.etapa >= 3 ? 15 : 0) + (this.etapa >= 5 ? 10 : 0);
    this.acel = this.etapa >= 2 ? 150 : 115;
    this.agarre = this.etapa >= 4 ? 190 : 140;
    this.freno = this.etapa >= 5 ? 300 : 230;
    this.prepararLinea();
    this.decorar();
    this.prerender();
    { const [x, y] = this.pos(0, -11), t = this.pista.tan[0];
      this.yo = { s: 0, d: -11, i: 0, v: 0, x, y, vx: 0, vy: 0, a: Math.atan2(t[1], t[0]), vl: 0, vuelta: 0, alt: 0, fuego: 0 };
      this.camA = this.yo.a; }
    const lados = [12, -14, 3];
    this.rivs = this.def.rivales.map((id, k) => ({ id, R: RIVALES_GLOBO[id], s: -k * 14, d: lados[k], v: 0, vuelta: 0, bob: 1.7 + k }));
    this.rivs.forEach(r => { if (r.s < 0) { r.s += this.pista.L; r.vuelta = -1; } });
    this.rafaga = { t: 6, fase: 0, lado: 1 };
    this.fase = 'pres'; this.tf = 0; this.cuenta = 3;
    this.parts = []; this.cartel = null; this.turbo = 0; this.menu = null; this.repetir = 0;
    this.arosPasados = new Set(); this.cadena = 0; this.juntados = 0; this.sacudir = 0;
    this.brillos = []; for (let k = 0; k < 40; k++) this.brillos.push({ s: (k + 0.5) / 40 * this.pista.L, d: Math.sin(k * 1.7) * 18 });
    this.nubesBajas = []; this.nubesAltas = [];
    for (let i = 0; i < 40; i++) this.nubesBajas.push({ x: -200 + Math.random() * 1900, y: -200 + Math.random() * 1400, s: 6 + Math.random() * 7, sem: i + 1 });
    for (let i = 0; i < 16; i++) this.nubesAltas.push({ x: -200 + Math.random() * 1900, y: -200 + Math.random() * 1400, s: 12 + Math.random() * 8, sem: i + 60 });
    stopSong();   // en la carrera no hay música: suenan el quemador y el viento
    this.sonidoQuemador();
  },
  exit() { this.apagarSonido(); },
  // velocidad máxima segura en cada punto de la pista y color de la línea
  prepararLinea() {
    const p = this.pista, lim = [];
    for (let i = 0; i < p.N; i++) lim.push(Math.min(this.vmax, Math.sqrt(this.agarre / Math.max(1e-4, Math.abs(p.kap[i])))));
    // hacia atrás: hay que poder frenar a tiempo
    const ideal = lim.slice();
    for (let vuelta = 0; vuelta < 2; vuelta++) for (let i = p.N - 1; i >= 0; i--) { const nx = ideal[(i + 1) % p.N]; ideal[i] = Math.min(ideal[i], Math.sqrt(nx * nx + 2 * this.freno * 0.8 * 4)); }
    this.ideal = ideal;
    // lo mismo pero sin el tope de velocidad de Bombo (para el turbo): solo importan las curvas
    const curva = lim.map((v, i) => Math.min(400, Math.sqrt(this.agarre * 1.3 / Math.max(1e-4, Math.abs(p.kap[i])))));
    for (let vuelta = 0; vuelta < 2; vuelta++) for (let i = p.N - 1; i >= 0; i--) { const nx = curva[(i + 1) % p.N]; curva[i] = Math.min(curva[i], Math.sqrt(nx * nx + 2 * this.freno * 0.8 * 4)); }
    this.limCurva = curva;
    this.colorLinea = lim.map((v, i) => { let m = 999; for (let k = 0; k < 20; k++) m = Math.min(m, lim[(i + k) % p.N]); return m < this.vmax * 0.6 ? 2 : m < this.vmax * 0.97 ? 1 : 0; });
  },
  // color de la línea: cerca de Bombo depende de qué tan rápido va (si ya va lento, el rojo desaparece)
  colorEn(j) {   // qué hacer en ese punto con la velocidad que trae Bombo: verde fuego, amarillo soltar, rojo frenar
    const p = this.pista, yi = this.idx(this.yo.s), ad = (j - yi + p.N) % p.N;
    if (ad > 130) return this.colorLinea[j];
    const v2 = this.yo.v * this.yo.v, aC = GLOBO_SOLTAR;
    let col = 0;
    for (let k = 0; k < 70; k++) {
      const L = this.limCurva[(j + k) % p.N]; if (L >= 399) continue;
      const dist = k * 4, L2 = L * L;
      if (v2 > L2 + 2 * aC * dist + 60) return 2;   // soltando no alcanza: frenar
      if (v2 > L2 + 2 * aC * dist * 0.75) col = 1;         // hay que empezar a soltar
    }
    return col;
  },
  // la pista quieta (franja, banderines, línea lejana y cosas de la isla) se dibuja UNA vez en una imagen grande;
  // en cada cuadro solo se copia el pedacito que se ve (así anda fluido en la tele)
  prerender() {
    const p = this.pista; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const q of p.S) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    const M = GLOBO_HW + 200; x0 = Math.floor(x0 - M); y0 = Math.floor(y0 - M); x1 = Math.ceil(x1 + M); y1 = Math.ceil(y1 + M);
    const c = document.createElement('canvas'); c.width = x1 - x0; c.height = y1 - y0; const g = c.getContext('2d');
    this.capa = c; this.capaO = [x0, y0];
    for (const d of this.deco) { const im = IMG[d.img]; if (im) g.drawImage(im, Math.round(d.x - x0 - im.width / 2), Math.round(d.y - y0 - im.height / 2)); }
    const camino = (D) => { g.beginPath(); for (let i = 0; i <= p.N; i++) { const q = p.S[i % p.N], n = p.nor[i % p.N]; const x = q[0] + n[0] * D - x0, y = q[1] + n[1] * D - y0; if (i) g.lineTo(x, y); else g.moveTo(x, y); } };
    g.lineJoin = 'round'; g.lineCap = 'round';
    camino(0); g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = GLOBO_HW * 2; g.stroke();
    camino(0); g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = GLOBO_HW * 1.3; g.stroke();
    // línea de colores de base
    camino(0); g.strokeStyle = '#281e3c'; g.lineWidth = 5; g.stroke();
    const cols = ['#46d36a', '#ffd23f', '#ff4d4d'];
    for (let col = 0; col < 3; col++) { g.beginPath(); for (let i = 0; i < p.N; i++) if (this.colorLinea[i] === col) { const a = p.S[i], b = p.S[(i + 1) % p.N]; g.moveTo(a[0] - x0, a[1] - y0); g.lineTo(b[0] - x0, b[1] - y0); } g.strokeStyle = cols[col]; g.lineWidth = 3; g.stroke(); }
    // banderines
    for (const lado of [-1, 1]) {
      const D = lado * (GLOBO_HW + 5);
      camino(D); g.strokeStyle = '#6b4a2e'; g.lineWidth = 1; g.lineCap = 'butt'; g.stroke();
      for (let col = 0; col < 6; col++) {
        g.beginPath();
        for (let i = col * 4; i < p.N - 2; i += 24) {
          const a = p.S[i], n = p.nor[i], b = p.S[i + 2], nb = p.nor[i + 2];
          const ax = a[0] + n[0] * D - x0, ay = a[1] + n[1] * D - y0, bx = b[0] + nb[0] * D - x0, by = b[1] + nb[1] * D - y0;
          g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo((ax + bx) / 2 + n[0] * lado * 6, (ay + by) / 2 + n[1] * lado * 6); g.closePath();
        }
        g.fillStyle = COLORES_FIESTA[col]; g.fill(); g.strokeStyle = '#3c2a3a'; g.stroke();
      }
      for (let i = 0; i < p.N; i += 24) { const a = p.S[i], n = p.nor[i]; const x = Math.round(a[0] + n[0] * D - x0), y = Math.round(a[1] + n[1] * D - y0); g.fillStyle = '#8a5a34'; g.fillRect(x - 1, y - 6, 3, 8); g.fillStyle = '#ffd23f'; g.fillRect(x - 1, y - 8, 3, 2); }
    }
    // sombra y globitos de los aros, ya dibujados
    const so = document.createElement('canvas'); so.width = 22; so.height = 8; const sg = so.getContext('2d'); sg.fillStyle = 'rgba(30,60,120,0.3)'; sg.beginPath(); sg.ellipse(11, 4, 10, 3.5, 0, 0, 7); sg.fill(); this.sombra = so;
    this.globitos = COLORES_FIESTA.concat(['#ffffff']).map(col => { const b = document.createElement('canvas'); b.width = 8; b.height = 8; const bg = b.getContext('2d');
      bg.fillStyle = '#281e3c'; bg.beginPath(); bg.arc(4, 4, 3.6, 0, 7); bg.fill(); bg.fillStyle = col; bg.beginPath(); bg.arc(4, 4, 2.6, 0, 7); bg.fill(); bg.fillStyle = '#fff'; bg.fillRect(3, 2, 1, 1); return b; });
  },
  copiarCapa() {   // copia el pedazo de la pista que rodea a la cámara (ya estamos en coordenadas del mundo)
    const c = this.capa, r = Math.ceil(this.camR); let sx = Math.round(this.camL[0] - r - this.capaO[0]), sy = Math.round(this.camL[1] - r - this.capaO[1]), w = r * 2, h = r * 2;
    let dx = sx + this.capaO[0], dy = sy + this.capaO[1];
    if (sx < 0) { dx -= sx; w += sx; sx = 0; } if (sy < 0) { dy -= sy; h += sy; sy = 0; }
    w = Math.min(w, c.width - sx); h = Math.min(h, c.height - sy);
    if (w > 0 && h > 0) ctx.drawImage(c, sx, sy, w, h, dx, dy, w, h);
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
    this.medirFps();
    if (this.menu) { this.menuUpdate(); return; }
    if (this.fase === 'pres') { if (this.tf > 3.5 || (this.tf > 0.6 && inp.p.a)) { this.fase = 'cuenta'; this.tf = 0; } return; }
    if (inp.p.start) { this.menu = { op: 0, ops: ['Seguir', 'Empezar de nuevo', this.historia ? 'Volver al puerto' : 'Salir'] }; SFX.ok(); return; }
    this.chiches(dt);
    if (this.fase === 'cuenta') {
      const c = 3 - Math.floor(this.tf);
      if (c !== this.cuenta) { this.cuenta = c; if (c > 0) tone(523, now(), 0.15, 'square', 0.08); else tone(1047, now(), 0.3, 'square', 0.09); }
      if (this.tf >= 3.6) { this.fase = 'carrera'; this.tf = 0; this.cartel = { txt: '¡Fuego con el gatillo derecho!', t: 2.5 }; }
      this.actualizarNubes(dt); return;
    }
    if (this.fase === 'carrera') { this.mover(dt); this.moverRival(dt); this.revisarFin(); }
    if (this.fase === 'fin') { this.mover(dt, true); this.moverRival(dt);
      if (this.tf > 2.5 && (inp.p.a || inp.p.start)) { SFX.ok(); const sig = ORDEN_GLOBO[ORDEN_GLOBO.indexOf(this.pistaId) + 1]; this.menu = { op: 0, ops: this.historia ? (this.gano ? ['Volver al puerto'] : ['Intentar de nuevo', 'Volver al puerto']) : this.gano ? (sig ? ['Siguiente carrera', 'Correr otra vez', 'Salir'] : ['Correr otra vez', 'Salir']) : ['Intentar de nuevo', 'Salir'] }; } }
    this.actualizarNubes(dt);
    if (this.cartel && (this.cartel.t -= dt) <= 0) this.cartel = null;
  },
  medirFps() {   // cuadros por segundo: el de ahora y el peor desde que largó (para probar en la tele)
    const t = performance.now(); this.fpsN = (this.fpsN || 0) + 1;
    if (!this.fpsT) this.fpsT = t;
    if (t - this.fpsT >= 500) {
      this.fps = Math.round(this.fpsN * 1000 / (t - this.fpsT)); this.fpsN = 0; this.fpsT = t;
      if (this.fase === 'carrera' && this.tf > 2) { this.fpsMin = Math.min(this.fpsMin || 999, this.fps); this.fpsSum = (this.fpsSum || 0) + this.fps; this.fpsCant = (this.fpsCant || 0) + 1; }
    }
  },
  menuUpdate() {
    const m = this.menu;
    if (inp.p.up) { m.op = (m.op + m.ops.length - 1) % m.ops.length; SFX.move(); }
    if (inp.p.down) { m.op = (m.op + 1) % m.ops.length; SFX.move(); }
    if (inp.p.start && m.ops[0] === 'Seguir') { this.menu = null; return; }
    if (inp.p.a) {
      const o = m.ops[m.op]; SFX.ok(); this.menu = null;
      if (o === 'Seguir') return;
      if (o === 'Salir') { go('globosMenu'); return; }
      if (o === 'Volver al puerto') { volverAlPuerto(this.pistaId, this.fase === 'fin' && this.gano); return; }
      if (o === 'Siguiente carrera') { const sig = ORDEN_GLOBO[ORDEN_GLOBO.indexOf(this.pistaId) + 1]; go('globos', { pista: sig }); return; }
      this.enter({ pista: this.pistaId, etapa: this.etapa, historia: this.historia }); this.fase = 'cuenta'; this.tf = 0;
    }
  },
  gas() { return inp.gas || inp.a; },
  frenando() { return inp.freno || inp.b; },
  // Bombo se mueve libre con inercia, como el auto del Dustline: Caro apunta hacia la pista, pero el globo tarda en
  // girar; si entra rápido se abre de a poco y pierde algo de velocidad. Soltando el fuego se vuelve a cerrar.
  mover(dt, solo) {
    const yo = this.yo, p = this.pista;
    const g = !solo && this.gas(), f = !solo && this.frenando();
    yo.fuego += ((g ? 1 : 0) - yo.fuego) * Math.min(1, dt * 6);
    const vm = this.vmax + (this.turbo > 0 ? 55 : 0);
    const ca = Math.cos(yo.a), sa = Math.sin(yo.a);
    let vf = yo.vx * ca + yo.vy * sa, vl = -yo.vx * sa + yo.vy * ca;
    if (g) { const r = Math.max(0, vf) / vm; vf += this.acel * Math.max(0.12, 1.25 - r * r) * dt; }   // empuja fuerte al principio y se apaga cerca del máximo
    else vf -= (vf > 40 ? GLOBO_SOLTAR : 0) * dt;
    if (f) vf -= this.freno * dt;
    if (solo) vf += (90 - vf) * Math.min(1, dt);
    if (vf > vm) vf += (vm - vf) * Math.min(1, dt * 2);
    vf = Math.max(15, vf);
    // agarre: el aire saca de a poco el movimiento de costado; lo que no alcanza a sacar es el derrape
    const quita = this.agarre * dt; vl = Math.sign(vl) * Math.max(0, Math.abs(vl) - quita);
    vf -= Math.abs(vl) * 4 * dt;    // derrapar cuesta un poco de velocidad
    yo.vl = vl;
    yo.vx = ca * vf - sa * vl; yo.vy = sa * vf + ca * vl;
    if (this.turbo > 0) this.turbo -= dt;
    // Caro apunta a un punto más adelante en la pista
    const look = 26 + vf * 0.3, [tx, ty] = this.pos(yo.s + look, 0);
    const err = Math.atan2(ty - yo.y, tx - yo.x) - yo.a, e = Math.atan2(Math.sin(err), Math.cos(err));
    yo.a += Math.max(-2.6, Math.min(2.6, e * 4.5)) * dt;
    yo.x += yo.vx * dt; yo.y += yo.vy * dt;
    // dónde quedó respecto de la pista
    let best = 1e12, bi = yo.i;
    for (let k = -8; k <= 24; k++) { const i = (yo.i + k + p.N) % p.N, q = p.S[i], dd = (q[0] - yo.x) ** 2 + (q[1] - yo.y) ** 2; if (dd < best) { best = dd; bi = i; } }
    if (bi < yo.i - p.N / 2) { yo.vuelta++; if (!solo && yo.vuelta < this.def.vueltas) { this.cartel = { txt: '¡Última vuelta!', t: 2 }; SFX.control(); } this.arosPasados.clear(); this.brillos.forEach(b => b.tomado = false); }
    yo.i = bi; yo.s = bi * 4;
    const n = p.nor[bi], q = p.S[bi]; yo.d = (yo.x - q[0]) * n[0] + (yo.y - q[1]) * n[1];
    // los banderines rebotan suave: nunca se sale de la pista
    const lim = GLOBO_HW - 5;
    if (Math.abs(yo.d) > lim) {
      const sg = Math.sign(yo.d), ex = Math.abs(yo.d) - lim;
      yo.x -= n[0] * sg * ex; yo.y -= n[1] * sg * ex; yo.d = sg * lim;
      const vn = yo.vx * n[0] + yo.vy * n[1]; if (Math.sign(vn) === sg) { yo.vx -= n[0] * vn * 1.3; yo.vy -= n[1] * vn * 1.3; }
      yo.vx *= 1 - 1.2 * dt; yo.vy *= 1 - 1.2 * dt;
      if (!(yo.roce > 0)) { SFX.bump(); this.sacudir = 0.15; } yo.roce = 0.35;
    }
    if (yo.roce > 0) yo.roce -= dt;
    yo.v = Math.hypot(yo.vx, yo.vy);
    yo.alt = 5 + yo.fuego * 5 + Math.sin(T * 2.2) * 1.2;
    const bx = yo.x, by = yo.y;
    // aros de globitos: turbo, y si se encadenan se suma
    this.def.aros.forEach((a, k) => {
      const sa2 = a * p.L; if (this.arosPasados.has(k)) return;
      if (yo.s > sa2 && yo.s - sa2 < 24) { this.arosPasados.add(k);
        if (Math.abs(yo.d) < 18) {
          this.cadena = (this.turbo > 0 ? (this.cadena || 0) + 1 : 1); this.turbo = Math.min(4, Math.max(this.turbo, 0) + 1.4);
          SFX.pelota(); this.sacudir = 0.2;
          if (this.cadena >= 2) this.cartel = { txt: '¡Cadena x' + this.cadena + '!', t: 1 };
          for (let j = 0; j < 16; j++) this.parts.push({ tipo: 'brillo', x: bx, y: by, vx: (Math.random() - 0.5) * 140, vy: (Math.random() - 0.5) * 140, t: 0, vida: 0.7, c: COLORES_FIESTA[j % 6] });
        } else this.cadena = 0;
      }
    });
    // corrientes de viento: empujan un montón
    let enV = false;
    (this.def.vientos || []).forEach(a => { const ds = yo.s - a * p.L; if (ds > 0 && ds < 90) { enV = true; const t = p.tan[bi]; yo.vx += t[0] * 160 * dt; yo.vy += t[1] * 160 * dt; } });
    if (enV && !this.enViento) tone(300, now(), 0.5, 'sawtooth', 0.03, null, 900);
    // vientos cruzados (barrio de las cometas): empujan de costado; los banderines muestran para dónde
    yo.cruzado = 0;
    for (const c of this.def.cruzados || []) { const ds = yo.s - c.a * p.L; if (ds > 0 && ds < c.largo) { const n2 = p.nor[bi]; yo.vx += n2[0] * c.lado * 95 * dt; yo.vy += n2[1] * c.lado * 95 * dt; yo.cruzado = c.lado; } }
    // ráfagas de Inflón (final): avisa y después sopla de costado y para atrás
    if (this.def.rafagas && !solo && this.fase === 'carrera') {
      const rf = this.rafaga; rf.t -= dt;
      if (rf.fase === 0 && rf.t <= 0) { rf.fase = 1; rf.t = 1.1; rf.lado = Math.random() < 0.5 ? -1 : 1; this.cartel = { txt: '¡Cuidado! Inflón va a soplar', t: 1.1 }; tone(220, now(), 0.4, 'triangle', 0.05, null, 330); }
      else if (rf.fase === 1 && rf.t <= 0) { rf.fase = 2; rf.t = 1.3; noise(now(), 1.2, 0.08, 300); }
      else if (rf.fase === 2) { const n2 = p.nor[bi], t2 = p.tan[bi]; yo.vx += (n2[0] * rf.lado * 150 - t2[0] * 70) * dt; yo.vy += (n2[1] * rf.lado * 150 - t2[1] * 70) * dt; if (rf.t <= 0) { rf.fase = 0; rf.t = 5 + Math.random() * 3; } }
    }
    this.enViento = enV;
    // brillitos para juntar
    for (const b of this.brillos) { if (b.tomado) continue; const [x, y] = this.pos(b.s, b.d); if (Math.abs(x - bx) < 12 && Math.abs(y - by) < 12) { b.tomado = true; this.juntados++; tone(1568, now(), 0.05, 'square', 0.04); tone(2093, now() + 0.05, 0.08, 'square', 0.04); } }
    this.actualizarSonido();
  },
  // quemador y viento que suenan todo el tiempo, más fuerte cuanto más fuego y más velocidad
  sonidoQuemador() {
    this.apagarSonido();
    if (!AC) return;
    try {
      const buf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const mk = (tipo, f) => { const src = AC.createBufferSource(); src.buffer = buf; src.loop = true; const fi = AC.createBiquadFilter(); fi.type = tipo; fi.frequency.value = f; const ga = AC.createGain(); ga.gain.value = 0; src.connect(fi); fi.connect(ga); ga.connect(master); src.start(); return { src, fi, ga }; };
      this.snd = { fuego: mk('bandpass', 500), aire: mk('lowpass', 600) };
    } catch (e) { this.snd = null; }
  },
  actualizarSonido() {
    const s = this.snd; if (!s || !AC) return; const t = AC.currentTime, f = this.yo.fuego, r = Math.min(1.3, this.yo.v / this.vmax);
    s.fuego.ga.gain.setTargetAtTime(0.02 + f * 0.11, t, 0.05); s.fuego.fi.frequency.setTargetAtTime(350 + f * 500 + r * 200, t, 0.08);
    s.aire.ga.gain.setTargetAtTime(r * 0.06, t, 0.15); s.aire.fi.frequency.setTargetAtTime(300 + r * 900, t, 0.15);
  },
  apagarSonido() { const s = this.snd; if (s) { try { s.fuego.src.stop(); s.aire.src.stop(); } catch (e) {} } this.snd = null; },
  moverRival(dt) {
    const p = this.pista, meta = this.def.vueltas * p.L;
    for (const r of this.rivs) {
      const R = r.R; let obj = Math.min(R.vmax, this.ideal[this.idx(r.s)] * R.hab + 8);
      const dif = this.progreso(r) - this.progreso(this.yo), final = this.progreso(r) > meta * 0.8;
      if (this.fase === 'carrera') {
        if (dif > 90) obj *= final ? 0.9 : 0.75;            // muy adelante: afloja
        else if (dif < -160) obj *= final ? 1.04 : 1.18;   // muy atrás: se apura
      }
      r.v += Math.sign(obj - r.v) * Math.min(Math.abs(obj - r.v), (obj > r.v ? 55 : 130) * dt);
      r.s += r.v * dt; if (r.s >= p.L) { r.s -= p.L; r.vuelta++; }
    }
  },
  puesto() { const py = this.progreso(this.yo); return 1 + this.rivs.filter(r => this.progreso(r) > py).length; },
  progreso(o) { return o.vuelta * this.pista.L + o.s; },
  revisarFin() {
    const meta = this.def.vueltas * this.pista.L, llegados = this.rivs.filter(r => this.progreso(r) >= meta).length;
    const termine = this.progreso(this.yo) >= meta, perdido = llegados >= this.def.clasifica;
    if (termine || perdido) {
      this.lugar = termine ? llegados + 1 : this.rivs.length + 1;
      this.gano = termine && this.lugar <= this.def.clasifica;
      this.fase = 'fin'; this.tf = 0;
      if (this.fpsCant) { this.fpsProm = Math.round(this.fpsSum / this.fpsCant); try { localStorage.setItem('mc2_fps_globos', JSON.stringify({ prom: this.fpsProm, peor: this.fpsMin, cuando: new Date().toLocaleString() })); } catch (e) {} }
      if (this.gano) { SFX.victoria(); const x = this.yo.x, y = this.yo.y; for (let j = 0; j < 40; j++) this.parts.push({ tipo: 'brillo', x, y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160, t: 0, vida: 1.4, c: COLORES_FIESTA[j % 6] }); }
      else SFX.pierdeGorro();
    }
  },
  chiches(dt) {   // corazones (R1) y burbujas (L1)
    this.repetir -= dt;
    const yo = this.yo, t = [Math.cos(yo.a), Math.sin(yo.a)], x = yo.x, y = yo.y;
    if ((inp.p.r1 || (inp.r1 && this.repetir <= 0))) {
      this.repetir = 0.14; const c = COLORES_FIESTA[Math.floor(Math.random() * 6)];
      this.parts.push({ tipo: 'corazon', x, y, alto: yo.alt + 8, vx: t[0] * (yo.v + 110) + (Math.random() - 0.5) * 30, vy: t[1] * (yo.v + 110) - 20 + (Math.random() - 0.5) * 30, t: 0, vida: 1.3, c });
      tone(1200 + Math.random() * 600, now(), 0.06, 'triangle', 0.05, null, 1800);
    }
    if ((inp.p.l1 || (inp.l1 && this.repetir <= 0))) {
      this.repetir = 0.14;
      this.parts.push({ tipo: 'burbuja', x: x + (Math.random() - 0.5) * 10, y, alto: yo.alt + 4, vx: t[0] * (yo.v * 0.6) + (Math.random() - 0.5) * 40, vy: t[1] * (yo.v * 0.6), t: 0, vida: 1.6, r: 3 + Math.random() * 4 });
      tone(500 + Math.random() * 300, now(), 0.08, 'sine', 0.06, null, 900);
    }
    for (const q of this.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.tipo === 'burbuja') { q.alto += 18 * dt; q.vx *= 0.98; q.vy *= 0.98; } else { q.vx *= 0.985; q.vy *= 0.985; if (q.alto != null) q.alto += 10 * dt; } }
    this.parts = this.parts.filter(q => q.t < q.vida);
  },
  actualizarNubes(dt) { for (const n of this.nubesAltas) n.x += 8 * dt; for (const n of this.nubesBajas) n.x += 3 * dt; },
  // de mundo a pantalla, con la cámara girada para que la pista que viene quede siempre para arriba
  scr(x, y) { const dx = x - this.camL[0], dy = y - this.camL[1]; return [this.camO[0] + (dx * this.camC - dy * this.camS) * GLOBO_ZOOM, this.camO[1] + (dx * this.camS + dy * this.camC) * GLOBO_ZOOM]; },
  ve(x, y, m) { const dx = x - this.camL[0], dy = y - this.camL[1], r = this.camR + (m || 0); return dx * dx + dy * dy < r * r; },
  draw() {
    if (this.fase === 'pres') { this.dibujarPres(); return; }
    const yo = this.yo, p = this.pista;
    if (this.sacudir > 0) this.sacudir -= 1 / 60;
    const sh = this.sacudir > 0 ? (Math.random() - 0.5) * 3 : 0;
    // la cámara sigue hacia dónde va el camino que viene (no cada movimiento chico)
    let sx = 0, sy = 0; for (let j = 2; j <= 70; j += 4) { const t = p.tan[(yo.i + j) % p.N]; sx += t[0]; sy += t[1]; }
    const obj = Math.atan2(sy, sx); let d = obj - this.camA; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.camA += Math.max(-1.4 / 60, Math.min(1.4 / 60, d * 0.05));
    const th = -Math.PI / 2 - this.camA;
    this.camC = Math.cos(th); this.camS = Math.sin(th);
    this.camL = [yo.x + Math.cos(this.camA) * 40 + sh, yo.y + Math.sin(this.camA) * 40 + sh];
    this.camO = [W / 2, H * 0.5]; this.camR = Math.hypot(GVW, GVH) / 2 + 10;
    ctx.drawImage(globoCielo(this.def.cielo), 0, 0);
    // mundo girado
    ctx.save(); ctx.translate(this.camO[0], this.camO[1]); ctx.scale(GLOBO_ZOOM, GLOBO_ZOOM); ctx.rotate(th); ctx.translate(-this.camL[0], -this.camL[1]);
    ctx.imageSmoothingEnabled = true;
    for (const n of this.nubesBajas) { const img = globoNube(n.sem, Math.round(n.s), 0.75); if (this.ve(n.x, n.y, img.width)) ctx.drawImage(img, n.x - img.width / 2, n.y - img.height / 2); }
    this.copiarCapa();
    this.dibujarLinea(0, 0);
    this.dibujarVientos(0, 0);
    this.dibujarCruzados();
    this.dibujarBrillos(0, 0);
    ctx.restore(); ctx.imageSmoothingEnabled = false;
    // sombras, aros y globos, derechos en la pantalla
    this.dibujarAros(false);
    const cosas = [{ x: yo.x, y: yo.y, img: IMG['c5_bombo' + this.etapa + '_t'] || IMG['c5_bombo' + this.etapa], alt: yo.alt, yo: true }];
    for (const r of this.rivs) { const [rx, ry] = this.pos(r.s, r.d); if (this.ve(rx, ry, 30)) cosas.push({ x: rx, y: ry, img: IMG[r.R.img], alt: 8 + Math.sin(T * 2 + r.bob) * 1.5, inflon: r.id === 'inflon' }); }
    for (const c of cosas) { c.s = this.scr(c.x, c.y); ctx.drawImage(this.sombra, Math.round(c.s[0] + c.alt * 0.4 - 11), Math.round(c.s[1] + 4)); }
    cosas.sort((a, b) => a.s[1] - b.s[1]);
    for (const c of cosas) { if (!c.img) continue;
      const k = 0.85, w = c.img.width * k, h = c.img.height * k, x = c.s[0], y = c.s[1] + 4 - c.alt;
      // Bombo se inclina hacia afuera cuando derrapa
      const inc = c.yo ? Math.max(-0.4, Math.min(0.4, -this.yo.vl * 0.006)) + Math.sin(T * 3) * 0.03 : Math.sin(T * 2 + 1) * 0.04;
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(inc); ctx.drawImage(c.img, -w / 2, -h, w, h); ctx.restore();
      if (c.yo && this.yo.fuego > 0.3) { const fl = 2 + Math.floor(this.yo.fuego * 2 + Math.random() * 2); ctx.fillStyle = Math.floor(T * 20) % 2 ? '#ffd23f' : '#ff8c3f'; ctx.fillRect(Math.round(x - fl / 2 + Math.sin(inc) * h * 0.3), Math.round(y - h * 0.3 - fl), fl, fl); }
      if (c.yo && this.turbo > 0) for (let j = 0; j < 4; j++) { ctx.fillStyle = COLORES_FIESTA[(Math.floor(T * 12) + j) % 6]; ctx.fillRect(Math.round(x + (Math.random() - 0.5) * 8), Math.round(y + 6 + j * 5), 2, 2); }
    }
    this.dibujarAros(true);
    this.dibujarParts();
    // nubes altas: pasan por arriba de todo
    ctx.save(); ctx.translate(this.camO[0], this.camO[1]); ctx.scale(GLOBO_ZOOM * 1.25, GLOBO_ZOOM * 1.25); ctx.rotate(th); ctx.translate(-this.camL[0], -this.camL[1]);
    for (const n of this.nubesAltas) { const img = globoNube(n.sem, Math.round(n.s), 0.8); if (this.ve(n.x, n.y, img.width)) ctx.drawImage(img, n.x - img.width / 2, n.y - img.height / 2); }
    ctx.restore();
    this.dibujarVelocidad();
    if (this.rafaga && this.rafaga.fase === 2) { ctx.beginPath(); for (let k = 0; k < 14; k++) { const y = (k * 37 + T * 400) % H, x = ((k * 71 + T * 900 * this.rafaga.lado) % (W + 60) + W + 60) % (W + 60) - 30; ctx.moveTo(x, y); ctx.lineTo(x - 26 * this.rafaga.lado, y); } ctx.strokeStyle = 'rgba(220,240,255,0.85)'; ctx.lineWidth = 2; ctx.stroke(); }
    this.dibujarHUD();
  },
  dibujarVientos(cx, cy) {   // corriente de viento: flechitas blancas que se mueven
    const p = this.pista; ctx.beginPath();
    for (const a of this.def.vientos || []) {
      const s0 = a * p.L;
      for (let ds = 0; ds < 90; ds += 15) for (const off of [-14, 0, 14]) {
        const s = s0 + ds + (T * 120) % 15, i = this.idx(s), q = p.S[i], t = p.tan[i], n = p.nor[i];
        const x = q[0] + n[0] * off, y = q[1] + n[1] * off; if (!this.ve(x, y, 10)) continue;
        ctx.moveTo(x - t[0] * 5 + n[0] * 4, y - t[1] * 5 + n[1] * 4); ctx.lineTo(x, y); ctx.lineTo(x - t[0] * 5 - n[0] * 4, y - t[1] * 5 - n[1] * 4);
      }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  },
  dibujarCruzados() {   // flechitas que cruzan la pista: el viento empuja para ese lado
    const p = this.pista; if (!this.def.cruzados) return; ctx.beginPath();
    for (const c of this.def.cruzados) for (let ds = 10; ds < c.largo; ds += 30) {
      const i = this.idx(c.a * p.L + ds), q = p.S[i], n = p.nor[i], t = p.tan[i]; if (!this.ve(q[0], q[1], 40)) continue;
      const m = ((T * 50) % 40) - 20;
      for (const off of [-8, 8]) { const x = q[0] + n[0] * (c.lado * m) + t[0] * off, y = q[1] + n[1] * (c.lado * m) + t[1] * off;
        ctx.moveTo(x - n[0] * c.lado * 5 + t[0] * 4, y - n[1] * c.lado * 5 + t[1] * 4); ctx.lineTo(x, y); ctx.lineTo(x - n[0] * c.lado * 5 - t[0] * 4, y - n[1] * c.lado * 5 - t[1] * 4); }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.stroke();
  },
  dibujarBrillos(cx, cy) {
    for (const b of this.brillos) { if (b.tomado) continue; const [x, y] = this.pos(b.s, b.d); if (!this.ve(x, y, 6)) continue;
      const g = Math.floor(T * 8 + b.s) % 2; ctx.fillStyle = '#281e3c'; ctx.fillRect((x - 2) | 0, (y - 4) | 0, 5, 9); ctx.fillRect((x - 4) | 0, (y - 2) | 0, 9, 5);
      ctx.fillStyle = g ? '#fff6b0' : '#ffd23f'; ctx.fillRect((x - 1) | 0, (y - 3) | 0, 3, 7); ctx.fillRect((x - 3) | 0, (y - 1) | 0, 7, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(x | 0, y | 0, 1, 1); }
  },
  dibujarVelocidad() {   // rayitas de viento cuando va rápido
    const v = this.yo.v; if (v < 120 || this.fase !== 'carrera') return;
    const t = [0, -1], n = Math.floor((v - 110) / 10) + (this.turbo > 0 ? 6 : 0);
    if (!this.rayas) this.rayas = [];
    while (this.rayas.length < n) this.rayas.push({ x: Math.random() * W, y: Math.random() * H, l: 8 + Math.random() * 14 });
    this.rayas.length = Math.min(this.rayas.length, n);
    ctx.beginPath();
    for (const r of this.rayas) { r.x -= t[0] * v * 0.05 * 3; r.y -= t[1] * v * 0.05 * 3; if (r.x < -20 || r.x > W + 20 || r.y < -20 || r.y > H + 20) { r.x = Math.random() * W; r.y = Math.random() * H; }
      ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - t[0] * r.l, r.y - t[1] * r.l); }
    ctx.strokeStyle = this.turbo > 0 ? 'rgba(255,240,180,0.8)' : 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1; ctx.stroke();
  },
  dibujarLinea(cx, cy) {   // solo el tramo cerca de Bombo cambia de color según cómo viene
    const p = this.pista, cols = ['#46d36a', '#ffd23f', '#ff4d4d'], yi = this.idx(this.yo.s);
    const tr = [[], [], []];
    for (let k = -4; k < 130; k++) { const i = (yi + k + p.N) % p.N; tr[this.colorEn(i)].push(i); }
    ctx.lineCap = 'butt';
    for (let col = 0; col < 3; col++) { if (!tr[col].length) continue; ctx.beginPath();
      for (const i of tr[col]) { const a = p.S[i], b = p.S[(i + 1) % p.N]; ctx.moveTo(a[0] - cx, a[1] - cy); ctx.lineTo(b[0] - cx, b[1] - cy); }
      ctx.strokeStyle = cols[col]; ctx.lineWidth = 3; ctx.stroke(); }
  },
  dibujarAros(delante) {   // aro de globitos cruzando la pista, parado en el aire; mitad de atrás y mitad de adelante
    const p = this.pista;
    this.def.aros.forEach((a, n) => {
      const i = this.idx(a * p.L), q = p.S[i], nr = p.nor[i]; if (!this.ve(q[0], q[1], 30)) return;
      const usado = this.arosPasados.has(n);
      for (let k = 0; k < 14; k++) {
        const ang = k / 14 * Math.PI * 2, sen = Math.sin(ang), cos = Math.cos(ang);
        if ((sen > 0) !== delante) continue;
        const [x, y] = this.scr(q[0] + nr[0] * cos * 17, q[1] + nr[1] * cos * 17);
        ctx.drawImage(this.globitos[usado ? 6 : k % 6], Math.round(x - 4), Math.round(y - 4 - (sen * 7 + 9)));
      }
    });
  },
  dibujarParts() {
    for (const q of this.parts) {
      const [x, y0] = this.scr(q.x, q.y), y = y0 - (q.alto || 0), vida = 1 - q.t / q.vida;
      if (q.tipo === 'corazon') { ctx.globalAlpha = Math.min(1, vida * 2); corazonPix(x, y + Math.sin(q.t * 9) * 2, 2, q.c); ctx.globalAlpha = 1; }
      else if (q.tipo === 'burbuja') { ctx.globalAlpha = Math.min(1, vida * 2); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, q.r, 0, 7); ctx.stroke();
        ctx.fillStyle = 'rgba(200,240,255,0.35)'; ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect((x - q.r * 0.4) | 0, (y - q.r * 0.5) | 0, 1, 1); ctx.globalAlpha = 1; }
      else { ctx.fillStyle = q.c; ctx.fillRect(x | 0, y | 0, 2, 2); }
    }
  },
  dibujarHUD() {
    const yo = this.yo;
    const vuelta = Math.min(this.def.vueltas, yo.vuelta + 1);
    panel(4, 4, 86, 16, 'rgba(20,40,90,0.8)', '#ffd23f'); drawText('Vuelta ' + vuelta + '/' + this.def.vueltas, 9, 8, '#ffffff');
    const pu = this.puesto(), ok = pu <= this.def.clasifica, txtP = ['1ro', '2do', '3ro', '4to'][pu - 1];
    panel(W - 46, 4, 42, 16, 'rgba(20,40,90,0.8)', ok ? '#46d36a' : '#ff6b6b'); drawText(txtP, W - 37, 8, ok ? '#9dffb0' : '#ffb0b0');
    // barrita de progreso: Bombo y el rival
    const meta = this.def.vueltas * this.pista.L, bx = 96, bw = W - 46 - 8 - bx;
    ctx.fillStyle = 'rgba(20,40,90,0.7)'; ctx.fillRect(bx, 10, bw, 4);
    for (const r of this.rivs) { const pr = Math.max(0, Math.min(1, this.progreso(r) / meta)); ctx.fillStyle = '#ff6b6b'; ctx.fillRect((bx + pr * bw - 2) | 0, 8, 4, 8); }
    const py = Math.max(0, Math.min(1, this.progreso(yo) / meta));
    ctx.fillStyle = '#ffd23f'; ctx.fillRect((bx + py * bw - 2) | 0, 7, 4, 10);
    panel(4, 22, 40, 14, 'rgba(20,40,90,0.8)', '#ffd23f'); ctx.fillStyle = '#ffd23f'; ctx.fillRect(9, 26, 6, 6); drawText(String(this.juntados), 19, 25, '#ffffff');
    if (this.fase === 'cuenta') { const c = 3 - Math.floor(this.tf); drawTextCenter(c > 0 ? String(c) : '¡YA!', 160, 70, '#ffd23f', 3, '#281e3c'); }
    if (this.cartel) { const cw = textWidth(this.cartel.txt) + 14; panel(160 - cw / 2, H - 42, cw, 16, 'rgba(20,40,90,0.85)', '#ffd23f'); drawTextCenter(this.cartel.txt, 160, H - 38, '#ffffff'); }
    if (this.fase === 'fin') {
      panel(34, 50, 252, 50, 'rgba(20,40,90,0.9)', '#ffd23f');
      drawTextCenter(this.gano ? '¡Ganaron!' : '¡Casi!', 160, 58, this.gano ? '#ffd23f' : '#ffb0b0', 2, '#281e3c');
      drawTextCenter(this.gano ? (this.def.clasifica > 1 ? '¡Llegaron ' + ['1ras', '2das'][this.lugar - 1] + ', a la final!' : (this.def.ganaA.startsWith('las ') ? '¡Les ganaron a ' : '¡Le ganaron a ') + this.def.ganaA + '!') : 'Probá de nuevo, sin apuro', 160, 80, '#ffffff');
      if (PROBADOR && this.fpsProm) { panel(40, 102, 240, 14, 'rgba(20,40,90,0.9)', '#46d36a'); drawTextCenter('Cuadros: promedio ' + this.fpsProm + ', peor ' + this.fpsMin, 160, 105, '#ffffff'); }
      if (this.tf > 2.5 && Math.floor(T * 2) % 2) drawTextCenter('A: seguir', 160, 122, '#ffd23f', 1, '#281e3c');
    }
    if (PROBADOR && this.fps) { const txt = this.fps + '/' + (this.fpsMin || '-'); panel(W - textWidth(txt) - 8, H - 15, textWidth(txt) + 6, 13, 'rgba(20,40,90,0.8)', (this.fpsMin || 60) < 30 ? '#ff6b6b' : '#46d36a'); drawText(txt, W - textWidth(txt) - 5, H - 12, '#ffffff'); }
    if (PROBADOR) {
      const b = [['GAS', inp.gas], ['FRENO', inp.freno], ['A', inp.a], ['B', inp.b], ['R1', inp.r1], ['L1', inp.l1]];
      let x = 4; for (const [t, on] of b) { const w = t.length * 8 + 6; ctx.fillStyle = on ? '#46d36a' : 'rgba(20,40,90,0.55)'; ctx.fillRect(x, H - 13, w, 10); drawText(t, x + 3, H - 12, on ? '#ffffff' : '#9fb4d8'); x += w + 3; }
    }
    if (this.menu) {
      const m = this.menu; panel(74, 60, 172, 14 + m.ops.length * 13, 'rgba(20,40,90,0.95)', '#ffd23f');
      m.ops.forEach((o, i) => drawTextCenter((i === m.op ? '> ' : '  ') + o + (i === m.op ? ' <' : '  '), 160, 67 + i * 13, i === m.op ? '#ffd23f' : '#ffffff'));
    }
  },
  dibujarPres() {
    const im = IMG['c5_' + this.def.pres]; if (im) ctx.drawImage(im, 0, 0, W, H);
    const extra = this.def.clasifica > 1 ? 'Hay que llegar entre las 2 primeras' : this.def.rafagas ? 'Cuidado con sus soplidos' : this.def.cruzados ? 'Ojo con el viento de costado' : '';
    panel(14, extra ? 108 : 118, 292, extra ? 62 : 50, 'rgba(20,40,90,0.88)', '#ffd23f');
    let y = extra ? 116 : 126;
    drawTextCenter(this.def.titulo, 160, y, '#ffd23f', 1, '#281e3c'); y += 14;
    drawTextCenter('Contra ' + this.def.rivalNombre, 160, y, '#ffffff'); y += 12;
    if (extra) { drawTextCenter(extra, 160, y, '#ffe9a8'); y += 12; }
    if (Math.floor(T * 2) % 2) drawTextCenter('A: largar', 160, y + 2, '#9fe0ff');
  },
};

// Carrera de la aventura (capítulo 5): se anota el resultado y se vuelve al puerto, donde sigue la historia
function volverAlPuerto(pista, gano) {
  if (E) {
    const i = ORDEN_GLOBO.indexOf(pista);
    if (gano && (E.f.ganadas || 0) === i) E.f.ganadas = i + 1;
    E.f.vuelta = { pista, gano }; E.esc = 'gpuerto'; E.x = 120; E.dir = 1; guardarAv();
  }
  go('aventura');
}

// Menú de prueba de las carreras de globos (se entra con L1 + R1 en el título)
SCENES.globosMenu = {
  enter() { this.op = this.op || 0; this.t = 0; stopSong(); },
  update(dt) {
    this.t += dt;
    if (inp.p.up) { this.op = (this.op + ORDEN_GLOBO.length) % (ORDEN_GLOBO.length + 1); SFX.move(); }
    if (inp.p.down) { this.op = (this.op + 1) % (ORDEN_GLOBO.length + 1); SFX.move(); }
    if (inp.p.a && this.t > 0.3) { SFX.ok(); if (this.op === ORDEN_GLOBO.length) go('avTitulo'); else go('globos', { pista: ORDEN_GLOBO[this.op] }); }
    if (inp.p.b && this.t > 0.3) go('avTitulo');
  },
  draw() {
    ctx.drawImage(globoCielo(), 0, 0);
    drawTextCenter('Carreras de globos (prueba)', 160, 12, '#ffd23f', 1, '#281e3c');
      try { const f = JSON.parse(localStorage.getItem('mc2_fps_globos') || 'null'); if (f) drawTextCenter('Cuadros: promedio ' + f.prom + ', peor ' + f.peor, 160, 168, '#ffffff', 1, '#281e3c'); } catch (e) {}   // lo medido en la última carrera
    const ops = ORDEN_GLOBO.map(k => PISTAS_GLOBO[k].titulo).concat(['Volver']);
    panel(8, 28, 304, 14 + ops.length * 16, 'rgba(20,40,90,0.88)', '#ffd23f');
    ops.forEach((o, i) => drawText((i === this.op ? '> ' : '  ') + o, 14, 36 + i * 16, i === this.op ? '#ffd23f' : '#ffffff'));
    const im = IMG['c5_bombo' + (this.op < ORDEN_GLOBO.length ? PISTAS_GLOBO[ORDEN_GLOBO[this.op]].etapa : 1)]; if (im) ctx.drawImage(im, 150, 172 - im.height);
  },
};
