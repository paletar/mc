'use strict';
// ---------- Capítulo 3: el laberinto del bosque de los tonos, visto desde arriba ----------
// Cata busca a los 5 de la tripulación. Cada uno está en una burbuja gris y se libera con el color de su ropa.
// Y: la caracola "pregunta" y el más cercano contesta (más fuerte cuanto más cerca). A: liberar al que está al lado.
// Laberinto grande (4 pantallas): se arma siempre igual con una semilla fija.
const LAB = (() => {
  const CW = 19, CH = 10, Wt = CW * 2 + 1, Ht = CH * 2 + 1;
  const g = Array.from({ length: Ht }, () => Array(Wt).fill('#'));
  let sem = 20261212; const rnd = () => (sem = (sem * 1103515245 + 12345) % 2147483648) / 2147483648;
  const vis = new Set(), pila = [[0, 0]]; vis.add('0,0'); g[1][1] = '.';
  while (pila.length) {
    const [cx, cy] = pila[pila.length - 1];
    const vec = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [cx + dx, cy + dy, dx, dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < CW && y < CH && !vis.has(x + ',' + y));
    if (!vec.length) { pila.pop(); continue; }
    const [nx, ny, dx, dy] = vec[Math.floor(rnd() * vec.length)];
    g[cy * 2 + 1 + dy][cx * 2 + 1 + dx] = '.'; g[ny * 2 + 1][nx * 2 + 1] = '.'; vis.add(nx + ',' + ny); pila.push([nx, ny]);
  }
  for (let k = 0; k < 14; k++) {   // algunos atajos para que no sea un solo camino
    const x = 2 + Math.floor(rnd() * (Wt - 4)), y = 1 + Math.floor(rnd() * (Ht - 2));
    if (g[y][x] === '#' && ((g[y][x - 1] === '.' && g[y][x + 1] === '.') || (g[y - 1][x] === '.' && g[y + 1][x] === '.'))) g[y][x] = '.';
  }
  g[1][1] = 'C'; g[Ht - 2][Wt - 1] = 'X'; g[Ht - 2][Wt - 2] = '.';
  // los 5 amigos en callejones sin salida, lejos de Cata y entre ellos
  const sin = [];
  for (let y = 1; y < Ht - 1; y++) for (let x = 1; x < Wt - 1; x++) if (g[y][x] === '.') {
    const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => g[y + dy][x + dx] !== '#').length;
    if (n === 1 && x + y > 20) sin.push([x, y]);
  }
  const puestos = [];
  for (const zona of [[0, 0.5, 0, 0.5], [0.5, 1, 0, 0.5], [0, 0.5, 0.5, 1], [0.5, 1, 0.5, 1], [0.3, 0.7, 0.25, 0.75]]) {
    const c = sin.filter(([x, y]) => x >= zona[0] * Wt && x < zona[1] * Wt && y >= zona[2] * Ht && y < zona[3] * Ht && !puestos.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 10));
    if (c.length) puestos.push(c[Math.floor(rnd() * c.length)]);
  }
  while (puestos.length < 5) { const c = sin.filter(([x, y]) => !puestos.some(([a, b]) => a === x && b === y)); puestos.push(c[Math.floor(rnd() * c.length)]); }
  puestos.forEach(([x, y], i) => { g[y][x] = String(i + 1); });
  return g.map(r => r.join(''));
})();
const AMIGOS = { 1: { id: 'mia', color: 'verde', pista: 'Mia siempre se viste del color de las hojas.' },
  2: { id: 'nico', color: 'rojo', pista: 'Nico tiene el delantal con rayas rojas.' },
  3: { id: 'chip', color: 'azul', pista: 'Mr. Chip tiene la remera de rayas azules, como el mar.' },
  4: { id: 'caro', color: 'violeta', pista: 'Caro tiene la remera violeta.' },
  5: { id: 'iony', color: 'amarillo', pista: 'Iony siempre anda de amarillo, como el sol.' } };
const TL = 16, OY = 0;
const celda = (x, y) => (LAB[y] || '')[x] || '#';
const esPared = (x, y) => celda(x, y) === '#';
SCENES.laberinto = {
  enter() {
    this.t = 0; this.msg = null; this.eco = null; this.fin = 0; this.ok = false;
    for (let y = 0; y < LAB.length; y++) for (let x = 0; x < LAB[y].length; x++) if (LAB[y][x] === 'C') { this.cx = x; this.cy = y; }
    this.px = this.cx * TL + 8; this.py = this.cy * TL + 8; this.dir = 1; this.paso = 0;
    if (!E.f.rescatados) E.f.rescatados = [];
    this.amigos = [];
    for (let y = 0; y < LAB.length; y++) for (let x = 0; x < LAB[y].length; x++) { const c = LAB[y][x]; if (AMIGOS[c]) this.amigos.push(Object.assign({ x, y, n: c }, AMIGOS[c])); }
    car = null; playSong('arcoiris');
    this.decir('Coco: ¡Cra! Tocá la caracola (Y) y escuchá: el más cercano te contesta.', 4);
  },
  decir(txt, s = 3) { this.msg = { txt, t: s }; },
  libres() { return E.f.rescatados.length; },
  update(dt) {
    this.t += dt;
    if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
    if (this.eco && (this.eco.t -= dt) <= 0) this.eco = null;
    if (this.fin) { this.fin -= dt; if (this.fin <= 0) { setF('laberinto'); setF('laberintoRecien'); E.esc = 'atorre'; E.x = 30; E.dir = 1; guardarAv(); go('aventura'); } return; }
    // caracola de colores para liberar a alguien
    if (car) {
      if (car.fin && car.fin - dt <= 0) { const c = car.mezcla, am = car.color; car = null; subirMusica(); this.liberar(am, c); return; }
      updateCaracolaColor(dt); if (!modo || modo !== 'caracola') { /* cerrada con B */ }
      if (car && (inp.p.b || inp.p.y) && !car.fin) { car = null; subirMusica(); }
      return;
    }
    // caminar en 4 direcciones, de a celdas (suave)
    const v = 58 * dt, tx = this.cx * TL + 8, ty = this.cy * TL + 8;
    if (Math.abs(this.px - tx) < 0.5 && Math.abs(this.py - ty) < 0.5) {
      this.px = tx; this.py = ty;
      let dx = 0, dy = 0;
      if (inp.left) dx = -1; else if (inp.right) dx = 1; else if (inp.up) dy = -1; else if (inp.down) dy = 1;
      if (dx) this.dir = dx;
      const nx = this.cx + dx, ny = this.cy + dy;
      if ((dx || dy) && !esPared(nx, ny) && !this.amigos.some(a => a.x === nx && a.y === ny && !E.f.rescatados.includes(a.id))) {
        this.cx = nx; this.cy = ny;
        if (celda(nx, ny) === 'X') {
          if (this.libres() >= 5) { this.fin = 1.2; SFX.ok(); }
          else { this.cx -= dx; this.cy -= dy; this.decir(`Coco: ¡Cra! ¡Faltan ${5 - this.libres()}! No nos vamos sin ellos.`); SFX.back(); }
        }
      }
    } else {
      this.px += Math.sign(tx - this.px) * Math.min(v, Math.abs(tx - this.px));
      this.py += Math.sign(ty - this.py) * Math.min(v, Math.abs(ty - this.py)); this.paso += dt;
    }
    // ¿hay alguien al lado?
    const al = this.amigos.find(a => !E.f.rescatados.includes(a.id) && Math.abs(a.x - this.cx) + Math.abs(a.y - this.cy) === 1);
    if (al && al !== this.ultAl) { this.decir(`¡${NOMBRES[al.id]} está en una burbuja gris! A: tocarle un color. (${al.pista})`, 5); }
    this.ultAl = al;
    if (inp.p.a && al) { car = { notas: [], t: 0, fin: 0, color: al, pausa: 0 }; bajarMusica(); return; }
    if (inp.p.y) this.preguntar();
    if (inp.p.start) { guardarAv(); go('avMapa'); }
  },
  preguntar() {
    const falta = this.amigos.filter(a => !E.f.rescatados.includes(a.id));
    tocarNota('g'); tocarNota('c', now() + 0.25);
    if (!falta.length) { this.decir('¡Están todos! La salida está abajo, a la derecha de todo.'); return; }
    const dist = {}, cola = [[this.cx, this.cy]]; dist[this.cx + ',' + this.cy] = 0;
    while (cola.length) { const [x, y] = cola.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + dx) + ',' + (y + dy); if (!esPared(x + dx, y + dy) && dist[k] === undefined) { dist[k] = dist[x + ',' + y] + 1; cola.push([x + dx, y + dy]); } } }
    let m = falta[0], dm = 999;
    for (const a of falta) { const d = dist[a.x + ',' + a.y] ?? 999; if (d < dm) { dm = d; m = a; } }
    const vol = Math.max(0.025, 0.16 - dm * 0.004);
    tone(VOZ[m.id] || 700, now() + 0.6, 0.12, 'square', vol); tone((VOZ[m.id] || 700) * 1.25, now() + 0.75, 0.14, 'square', vol);
    this.eco = { a: m, t: 1.8, d: dm };
    this.decir(dm <= 6 ? `¡${NOMBRES[m.id]} contesta fuerte! Está cerquita.` : dm <= 18 ? `${NOMBRES[m.id]} contesta... no muy lejos.` : `Se oye a ${NOMBRES[m.id]} muy lejitos...`);
  },
  liberar(am, color) {
    if (color !== am.color) {
      tone(200, now(), 0.2, 'square', 0.05);
      this.decir(`¡Salió ${nombreColor(color)}! No es el color de ${NOMBRES[am.id]}. (${am.pista})`, 5); return;
    }
    E.f.rescatados.push(am.id); guardarAv();
    [0, 4, 7, 12].forEach((st, i) => tone(NOTE('C5') * Math.pow(2, st / 12), now() + i * 0.08, 0.2, 'triangle', 0.07));
    this.decir(this.libres() >= 5 ? `¡${NOMBRES[am.id]}! ¡Están todos! El bosque tiene sus colores. ¡A la salida!` : `¡${NOMBRES[am.id]}! ¡Te encontré! (faltan ${5 - this.libres()})`, 4);
  },
  draw() {
    const lib = this.libres(), tl = IMG.c3_tiles;
    // la cámara sigue a Cata
    const mw = LAB[0].length * TL, mh = LAB.length * TL;
    const camX = Math.round(Math.max(0, Math.min(mw - W, this.px - W / 2))), camY = Math.round(Math.max(0, Math.min(mh - H, this.py - H / 2)));
    ctx.save(); ctx.translate(-camX, -camY);
    const x0 = Math.floor(camX / TL), y0 = Math.floor(camY / TL);
    for (let y = y0; y < Math.min(LAB.length, y0 + 13); y++) for (let x = x0; x < Math.min(LAB[0].length, x0 + 22); x++) {
      const pared = esPared(x, y), col = ((x * 7 + y * 13) % 5) < lib || F('laberinto');
      const X = x * TL, Y = y * TL + OY;
      if (tl) {
        const tw = tl.width / 5, th = tl.height / 2, fila = col ? 1 : 0;
        ctx.drawImage(tl, (celda(x, y) === 'X' ? 3 : 2) * tw, fila * th, tw, th, X, Y, TL, TL);   // camino / pasto
        if (!pared && !col) { ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(X, Y, TL, TL); }   // el camino gris, más clarito
        if (pared) ctx.drawImage(tl, ((x + y) % 3 === 0 ? 1 : 0) * tw, fila * th, tw, th, X, Y, TL, TL);   // árbol o arbusto
      } else {
        ctx.fillStyle = col ? '#c8a878' : '#a8a8a8'; ctx.fillRect(X, Y, TL, TL);
        if (pared) { ctx.fillStyle = col ? '#3f8a3a' : '#5e5e62'; ctx.beginPath(); ctx.arc(X + 8, Y + 8, 8, 0, 7); ctx.fill(); ctx.fillStyle = col ? '#5cb04f' : '#7a7a7e'; ctx.beginPath(); ctx.arc(X + 6, Y + 6, 4, 0, 7); ctx.fill(); }
      }
      if (celda(x, y) === 'X') { ctx.fillStyle = lib >= 5 ? '#ffd23f' : '#888'; ctx.fillRect(X + 12, Y + 2, 3, 12); }
    }
    // amigos en burbujas
    for (const a of this.amigos) {
      const X = a.x * TL + 8, Y = a.y * TL + OY + 8, libre = E.f.rescatados.includes(a.id), S = SPR[a.id];
      if (S && IMG[S.img]) { const arr = a.id === 'chip' ? 13 : 0, al = S.fh - arr, k = 14 / al; ctx.drawImage(IMG[S.img], 0, arr, S.fw, al, Math.round(X - S.fw * k / 2), Math.round(Y - 7), Math.round(S.fw * k), 14); }
      if (!libre) {
        ctx.fillStyle = 'rgba(150,150,160,0.55)'; ctx.beginPath(); ctx.arc(X, Y, 8, 0, 7); ctx.fill();
        ctx.strokeStyle = '#e8e8f0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X, Y, 8, 0, 7); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(X - 4, Y - 5, 2, 2);
      }
    }
    // eco de la caracola: un brillito que sale del que contestó
    if (this.eco) {
      const a = this.eco.a, X = a.x * TL + 8, Y = a.y * TL + OY + 8, r = (1.8 - this.eco.t) * 30;
      ctx.strokeStyle = `rgba(255,210,63,${this.eco.t / 1.8})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.stroke();
    }
    // Cata (chiquita) y Coco
    const im = cataCuerpo(), fr = this.paso > 0 && Math.floor(this.t * 8) % 2 ? 1 : 0;
    ctx.save(); const cx = Math.round(this.px), cy = Math.round(this.py) + OY;
    if (this.dir < 0) { ctx.translate(cx * 2, 0); ctx.scale(-1, 1); }
    ctx.drawImage(im, fr * 16, 0, 16, 24, cx - 6, cy - 11, 12, 18); ctx.restore();
    if (IMG.coco) ctx.drawImage(IMG.coco, 0, 0, 11, 14, Math.round(this.px) + 3, Math.round(this.py) + OY - 16 + Math.round(Math.sin(this.t * 4)), 11, 14);
    ctx.restore();
    // la niebla gris de Monocromo: solo se ve cerquita de Cata (se va yendo cuando encuentra amigos)
    if (!F('laberinto')) {
      const fx = this.px - camX, fy = this.py - camY, r0 = 34 + lib * 8, r1 = 78 + lib * 12;
      const gr = ctx.createRadialGradient(fx, fy, r0, fx, fy, r1);
      gr.addColorStop(0, 'rgba(120,120,130,0)'); gr.addColorStop(1, `rgba(120,120,130,${0.96 - lib * 0.08})`);
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    }
    // cartelito y contador
    panel(W - 96, 0, 96, 12, 'rgba(40,24,15,0.85)', '#ffd23f'); drawText(`Juntos: ${this.libres()}/5`, W - 92, 2, '#fff');
    if (this.msg) { const L = wrapLines(this.msg.txt, 38); panel(4, H - 6 - L.length * 10, W - 8, L.length * 10 + 4, 'rgba(40,24,15,0.92)', '#ffd23f'); L.forEach((l, i) => drawText(l, 8, H - 4 - L.length * 10 + i * 10, '#fff')); }
    if (car) dibujarCaracola();
    if (this.fin) { ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - this.fin)})`; ctx.fillRect(0, 0, W, H); }
  }
};
