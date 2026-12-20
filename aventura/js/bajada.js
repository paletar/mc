'use strict';
// ---------- Capítulo 4: la bajada del volcán, montada en Tilo, con Roco atrás ----------
// Vista desde arriba (como el trineo): Cata baja, las cosas suben. Palanca a los costados para esquivar
// lava y piedras. En los momentos grandes aparece un botón de color con un círculo que se cierra.
// Choques: 1 y 2 = el huevo se tambalea, 3 = Roco se acerca muchísimo, 4 = cabezazo y se repite el tramo.
const BAJ_TRAMOS = [
  { dur: 25, vel: 66, cada: 1.6, ventana: 2.3, qte: [4, 8.5, 13, 17.5, 22], txt: '¡Esquivá la lava con la palanca!' },
  { dur: 25, vel: 88, cada: 1.15, ventana: 1.75, qte: [3.5, 8, 12.5, 17, 21.5], txt: '¡Más rápido! ¡Roco no se cansa!' },
  { dur: 25, vel: 110, cada: 0.85, ventana: 1.3, qte: [3, 7.5, 12, 16.5, 21], txt: '¡Último tramo! ¡Agarrá el huevo!' },
];
const BAJ_I = 70, BAJ_D = 250, BAJ_Y = 104;
const BOTONES = [
  { k: 'verde', btn: 'a', letra: 'A', c: '#3cb44b' }, { k: 'rojo', btn: 'bRojo', letra: 'B', c: '#e8463a' },
  { k: 'azul', btn: 'x', letra: 'X', c: '#3f6fe0' }, { k: 'amarillo', btn: 'y', letra: 'Y', c: '#ffd23f' },
];
const QTE_TIPOS = {
  grieta: '¡Una grieta! ¡Saltá!', arbol: '¡Un árbol caído! ¡Agachate!', tunel: '¡Un túnel oscuro! ¡Tocá la caracola!',
};
const QTE_ORDEN = [['grieta', 'arbol', 'grieta', 'tunel', 'arbol'], ['arbol', 'grieta', 'tunel', 'grieta', 'arbol'], ['grieta', 'tunel', 'arbol', 'grieta', 'grieta']];
SCENES.bajada = {
  enter() {
    this.tramo = 0; this.ultimos = []; this.fase = 'intro'; this.tf = 0; this.scroll = 0; this.x = 160; this.vx = 0;
    this.rocoY = 14; this.rocoX = 160; this.reiniciarTramo(); playSong('jefe');
  },
  reiniciarTramo() {
    this.tt = 0; this.choques = 0; this.inv = 0; this.cosas = []; this.prox = 1.2; this.qi = 0; this.qte = null; this.accion = null; this.cartel = null; this.tambalea = 0;
  },
  colorNuevo() {   // nunca 3 veces seguidas el mismo
    let c; do { c = Math.floor(Math.random() * 4); } while (this.ultimos.length >= 2 && this.ultimos.slice(-2).every(u => u === c));
    this.ultimos.push(c); if (this.ultimos.length > 4) this.ultimos.shift(); return c;
  },
  choque(motivo) {
    if (this.inv > 0) return;
    this.choques++; this.inv = 1.3; this.vx = (Math.random() < 0.5 ? -1 : 1) * 90;
    noise(now(), 0.25, 0.14, 500); SFX.bump();
    if (this.choques <= 2) { this.tambalea = 1.2; this.cartel = { txt: motivo + ' ¡El huevo se tambalea!', t: 1.8 }; }
    if (this.choques === 3) { this.cartel = { txt: motivo + ' ¡Roco está cerquísima!', t: 2 }; tone(140, now(), 0.5, 'sawtooth', 0.08, null, 90); }
    if (this.choques >= 4) { this.fase = 'cabezazo'; this.tf = 0; this.qte = null; tone(110, now(), 0.6, 'sawtooth', 0.1, null, 60); }
  },
  update(dt) {
    const tr = BAJ_TRAMOS[this.tramo];
    if (this.fase === 'intro') { this.tf += dt; if (this.tf > 3.2 || (this.tf > 0.8 && inp.p.a)) { this.fase = 'juego'; this.cartel = { txt: tr.txt, t: 2.4 }; } return; }
    if (this.fase === 'cabezazo') {
      this.tf += dt; this.rocoY = Math.min(BAJ_Y - 30, this.rocoY + dt * 160);
      if (this.tf > 2.6) { this.fase = 'juego'; this.rocoY = 14; this.reiniciarTramo(); this.cartel = { txt: 'Otra vez este tramo. ¡Vos podés!', t: 2.2 }; }
      return;
    }
    if (this.fase === 'entreTramos') { this.tf += dt; this.scroll += 50 * dt; if (this.tf > 2.2) { this.fase = 'juego'; this.cartel = { txt: BAJ_TRAMOS[this.tramo].txt, t: 2.4 }; } return; }
    if (this.fase === 'fin') {
      this.tf += dt; this.rocoY += (40 - this.rocoY) * Math.min(1, dt * 2);
      if (this.tf > 3 || (this.tf > 1 && inp.p.a)) { setF('acorralados'); E.esc = 'dcrater'; E.x = 110; E.dir = 1; guardarAv(); go('aventura'); }
      return;
    }
    // ---- jugando ----
    this.tt += dt;
    const v = tr.vel * (this.inv > 0.9 ? 0.6 : 1); this.scroll += v * dt;
    if (this.cartel && (this.cartel.t -= dt) <= 0) this.cartel = null;
    if (this.inv > 0) this.inv -= dt;
    if (this.tambalea > 0) this.tambalea -= dt;
    if (this.accion && (this.accion.t -= dt) <= 0) this.accion = null;
    const quiere = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    this.vx += (quiere * 110 - this.vx) * Math.min(1, dt * 8);
    this.x = Math.max(BAJ_I + 10, Math.min(BAJ_D - 10, this.x + this.vx * dt));
    // Roco: arriba, se acerca con 3 choques
    const ry = this.choques >= 3 ? 46 : 14; this.rocoY += (ry - this.rocoY) * Math.min(1, dt * 2.5);
    this.rocoX += (this.x - this.rocoX) * Math.min(1, dt * 1.2);
    // los botones de colores
    if (!this.qte && this.qi < tr.qte.length && this.tt >= tr.qte[this.qi]) {
      const tipo = QTE_ORDEN[this.tramo][this.qi];
      this.qte = { tipo, b: this.colorNuevo(), t: tr.ventana, dur: tr.ventana }; this.qi++;
      tone(1200, now(), 0.08, 'square', 0.06); tone(1600, now() + 0.09, 0.08, 'square', 0.06);
    }
    if (this.qte) {
      const q = this.qte; q.t -= dt;
      const apretado = BOTONES.findIndex(b => inp.p[b.btn]);
      if (apretado >= 0) {
        if (apretado === q.b) {
          this.accion = { tipo: q.tipo, t: 0.7 }; this.qte = null;
          [0, 4, 7, 12].forEach((st, i) => tone(NOTE('C5') * Math.pow(2, st / 12), now() + i * 0.05, 0.12, 'triangle', 0.08));
          if (q.tipo === 'tunel') { tocarNota('b'); tocarNota('d', now() + 0.2); }
        } else { this.qte = null; this.choque('¡Ese no era el botón!'); }
      } else if (q.t <= 0) { this.qte = null; this.choque({ grieta: '¡Tropezaron en la grieta!', arbol: '¡Se chocaron el árbol!', tunel: '¡Se chocaron en la oscuridad!' }[q.tipo]); }
    }
    // la lava y las piedras que ruedan
    if (!this.qte && this.tt < tr.dur - 2 && (this.prox -= dt) <= 0) {
      this.prox = tr.cada * (0.75 + Math.random() * 0.5);
      const x = BAJ_I + 16 + Math.random() * (BAJ_D - BAJ_I - 32);
      if (Math.random() < 0.55) this.cosas.push({ k: 'lava', x, y: H + 18 });
      else this.cosas.push({ k: 'roca', x, y: H + 12, vx: (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 18 + this.tramo * 6), giro: 0 });
    }
    for (const c of this.cosas) {
      c.y -= v * dt * (c.k === 'roca' ? 1.15 : 1);
      if (c.k === 'roca') { c.x += c.vx * dt; c.giro += dt * 6; if (c.x < BAJ_I + 10 || c.x > BAJ_D - 10) c.vx *= -1; }
      if (!c.fuera && this.inv <= 0 && Math.abs(c.x - this.x) < (c.k === 'lava' ? 17 : 12) && Math.abs(c.y - BAJ_Y) < 12) { c.fuera = true; this.choque(c.k === 'lava' ? '¡Pisaron la lava!' : '¡Les pegó una piedra!'); }
    }
    this.cosas = this.cosas.filter(c => c.y > -30);
    if (this.fase !== 'juego') return;
    // fin del tramo
    if (this.tt >= tr.dur && !this.qte) {
      if (this.tramo < BAJ_TRAMOS.length - 1) { this.tramo++; this.fase = 'entreTramos'; this.tf = 0; this.reiniciarTramo(); this.cartel = null; SFX.ok(); }
      else { this.fase = 'fin'; this.tf = 0; this.cartel = null; SFX.boom(); }
    }
  },
  draw() {
    // la ladera del volcán (se repite hacia arriba)
    const ld = IMG.c4_ladera, off = Math.floor(this.scroll) % 640;
    if (ld) { ctx.drawImage(ld, BAJ_I, -off); ctx.drawImage(ld, BAJ_I, 640 - off); } else { ctx.fillStyle = '#6a5a4a'; ctx.fillRect(BAJ_I, 0, BAJ_D - BAJ_I, H); }
    for (let lado = 0; lado < 2; lado++) {   // bordes de roca oscura con grietas de lava
      const x0 = lado ? BAJ_D : 0, w = lado ? W - BAJ_D : BAJ_I;
      ctx.fillStyle = '#2a201c'; ctx.fillRect(x0, 0, w, H);
      for (let i = 0; i < 7; i++) {
        const y = ((i * 47 - this.scroll) % 330 + 330) % 330 - 30, cx = x0 + 10 + (i * 23) % (w - 20);
        ctx.fillStyle = '#3e302a'; ctx.fillRect(cx - 8, y, 18, 10);
        ctx.fillStyle = i % 2 ? '#e85a1a' : '#f0a030'; ctx.fillRect(cx - 4, y + 12, 9, 1); ctx.fillRect(cx + 4, y + 13, 1, 4);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(lado ? BAJ_D : BAJ_I - 4, 0, 4, H);
    }
    // el obstáculo del botón, que viene subiendo
    if (this.qte) {
      const q = this.qte, y = Math.round(BAJ_Y + 10 + (H + 30 - BAJ_Y) * (q.t / q.dur));
      if (q.tipo === 'grieta') { ctx.fillStyle = '#1a0e0a'; for (let x = BAJ_I; x < BAJ_D; x += 6) ctx.fillRect(x, y - 3 + ((x / 6) % 2) * 2, 7, 5); ctx.fillStyle = '#e85a1a'; ctx.fillRect(BAJ_I, y, BAJ_D - BAJ_I, 1); }
      if (q.tipo === 'arbol') { ctx.fillStyle = '#5a3418'; ctx.fillRect(BAJ_I - 6, y - 5, BAJ_D - BAJ_I + 12, 10); ctx.fillStyle = '#8a5a2a'; ctx.fillRect(BAJ_I - 6, y - 5, BAJ_D - BAJ_I + 12, 3); ctx.fillStyle = '#3a7a2a'; for (let x = BAJ_I; x < BAJ_D; x += 20) ctx.fillRect(x, y - 9, 6, 4); }
      if (q.tipo === 'tunel') { ctx.fillStyle = 'rgba(10,6,4,0.85)'; ctx.fillRect(BAJ_I, y - 8, BAJ_D - BAJ_I, H - y + 8); ctx.fillStyle = '#4a3a30'; ctx.fillRect(BAJ_I, y - 10, BAJ_D - BAJ_I, 4); }
    }
    // lava y piedras
    for (const c of this.cosas) {
      if (c.fuera && c.k === 'roca') continue;
      if (c.k === 'lava' && IMG.c4_p_lava) { const im = IMG.c4_p_lava; ctx.drawImage(im, Math.round(c.x - im.width / 2), Math.round(c.y - im.height / 2)); }
      if (c.k === 'roca' && IMG.c4_p_roca) { ctx.save(); ctx.translate(Math.round(c.x), Math.round(c.y)); ctx.rotate(c.giro); ctx.drawImage(IMG.c4_p_roca, -8, -8); ctx.restore(); }
    }
    // Roco persiguiendo (arriba)
    const ro = IMG.c4_p_roco, cab = this.fase === 'cabezazo';
    if (ro) ctx.drawImage(ro, Math.round((cab ? this.x : this.rocoX) - ro.width / 2), Math.round(this.rocoY - ro.height / 2 + Math.sin(T * 14) * 1.5));
    // Cata en Tilo
    const im = IMG.c4_p_cata;
    if (im) {
      let k = 1, alt = 0;
      if (this.accion && this.accion.tipo === 'grieta') alt = Math.sin((0.7 - this.accion.t) / 0.7 * Math.PI) * 10;
      if (this.accion && this.accion.tipo === 'arbol') k = 0.8;
      const cx = Math.round(this.x), cy = Math.round(BAJ_Y - alt);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(cx, BAJ_Y + 16, 8, 3, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(cx, cy);
      if (this.inv > 0 && Math.floor(this.inv * 12) % 2) ctx.globalAlpha = 0.5;
      ctx.rotate(Math.sin(T * 16) * 0.04 + (this.tambalea > 0 ? Math.sin(this.tambalea * 20) * 0.15 : 0)); ctx.scale(k, k);
      ctx.drawImage(im, -im.width / 2, -im.height / 2); ctx.restore(); ctx.globalAlpha = 1;
      // el huevo en brazos
      ctx.fillStyle = '#f4ecd8'; ctx.beginPath(); ctx.ellipse(cx + 7 + (this.tambalea > 0 ? Math.sin(this.tambalea * 30) * 2 : 0), cy + 2, 3, 4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#c8a070'; ctx.fillRect(cx + 6, cy + 1, 1, 1); ctx.fillRect(cx + 8, cy + 3, 1, 1);
      if (this.accion && this.accion.tipo === 'tunel') { ctx.fillStyle = `rgba(255,250,200,${this.accion.t * 0.4})`; ctx.fillRect(0, 0, W, H); }
    }
    // el botón de color, grande en el centro, con el círculo que se cierra
    if (this.qte) {
      const q = this.qte, b = BOTONES[q.b], cx = 160, cy = 58, r = 20, k = Math.max(0, q.t / q.dur);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r + 4 + k * 30, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = '#28180f'; ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, 7); ctx.fill();
      ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(cx - 6, cy - 7, 7, 0, 7); ctx.fill();
      drawTextCenter(b.letra, cx, cy - 7, '#fff', 2, '#28180f');
      panel(60, 86, 200, 14, 'rgba(40,20,10,0.85)', b.c); drawTextCenter(QTE_TIPOS[q.tipo], 160, 89, '#fff');
    }
    // HUD: choques y camino
    panel(4, 4, 62, 16, 'rgba(40,20,10,0.8)', '#ffd23f');
    drawText('Choques', 7, 8, '#fff');
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i < this.choques ? '#e8463a' : '#5a4a3a'; ctx.fillRect(4 + 62 + 3 + i * 6, 6, 5, 12); }
    panel(W - 84, 4, 80, 16, 'rgba(40,20,10,0.8)', '#ffd23f');
    const prog = (this.tramo + Math.min(1, this.tt / BAJ_TRAMOS[this.tramo].dur)) / BAJ_TRAMOS.length;
    ctx.fillStyle = '#8a7a6a'; ctx.fillRect(W - 78, 11, 66, 2); ctx.fillStyle = '#e85a1a'; ctx.fillRect(W - 14, 9, 6, 6);
    ctx.fillStyle = '#3cb44b'; ctx.fillRect(W - 78 + Math.round(prog * 62), 9, 4, 6);
    if (this.cartel) { const L = wrapLines(this.cartel.txt, 34); panel(16, 168 - L.length * 11 - 6, 288, L.length * 11 + 6, 'rgba(40,20,10,0.88)', '#ffd23f'); L.forEach((l, i) => drawTextCenter(l, 160, 168 - L.length * 11 - 2 + i * 11, '#ffd23f')); }
    if (this.fase === 'intro') {
      panel(30, 30, 260, 112, 'rgba(40,20,10,0.94)', '#ffd23f');
      drawTextCenter('¡A escapar de Roco!', 160, 36, '#ffd23f');
      drawTextCenter('Palanca a los costados: esquivar', 160, 52, '#fff');
      drawTextCenter('la lava y las piedras.', 160, 63, '#fff');
      drawTextCenter('Cuando aparezca un botón de color,', 160, 79, '#fff');
      drawTextCenter('¡apretalo rápido!', 160, 90, '#fff');
      BOTONES.forEach((b, i) => { const x = 100 + i * 40; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(x, 116, 9, 0, 7); ctx.fill(); drawTextCenter(b.letra, x, 113, '#fff', 1, '#28180f'); });
    }
    if (this.fase === 'entreTramos') { panel(80, 60, 160, 30, 'rgba(40,20,10,0.92)', '#ffd23f'); drawTextCenter('¡Muy bien!', 160, 66, '#9dffa0'); drawTextCenter('Tramo ' + (this.tramo + 1) + ' de 3', 160, 78, '#fff'); }
    if (this.fase === 'cabezazo') { ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 0.6 - this.tf)})`; ctx.fillRect(0, 0, W, H); panel(10, 60, 300, 30, 'rgba(40,20,10,0.92)', '#e8463a'); drawTextCenter('¡PUM! Roco los alcanzó de un cabezazo.', 160, 66, '#fff'); drawTextCenter('Vuelven al principio del tramo.', 160, 78, '#ffd23f'); }
    if (this.fase === 'fin') { panel(40, 60, 240, 30, 'rgba(40,20,10,0.92)', '#e8463a'); drawTextCenter('¡El borde del cráter!', 160, 66, '#ffd23f'); drawTextCenter('No hay para dónde escapar...', 160, 78, '#fff'); }
  }
};
