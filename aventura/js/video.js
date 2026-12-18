'use strict';
// ---------- Videos: presentación y escenas de la historia (se saltean con A) ----------
const VID = document.getElementById('vid'), VID_AYUDA = document.getElementById('vidAyuda');
let videoOn = null;
function empezarVideo(nombre) {
  videoOn = { t: 0, listo: false, nombre };
  VID.muted = false; VID.src = 'assets/video/' + nombre + '.mp4' + (IMG_VER ? '?v=' + IMG_VER : '');
  // el video queda invisible hasta que arranca de verdad: así no se ve la pantalla de "cine" mientras carga
  VID.style.opacity = '0'; VID.style.display = 'block'; VID_AYUDA.style.display = 'none';
  VID_AYUDA.style.opacity = '1';
  VID.onplaying = () => { VID.style.opacity = '1'; VID_AYUDA.style.display = 'block'; };
  if (musicGain) musicGain.gain.value = 0;
  VID.onended = () => { if (videoOn) videoOn.listo = true; };
  VID.onerror = () => { if (videoOn) videoOn.listo = true; };
  const p = VID.play();
  // si el navegador no deja arrancar con sonido, va sin sonido (en la app de la tele sí suena)
  if (p && p.catch) p.catch(() => { VID.muted = true; VID.play().catch(() => { if (videoOn) videoOn.listo = true; }); });
}
function terminarVideo() {
  try { VID.pause(); } catch (e) {}
  VID.removeAttribute('src'); try { VID.load(); } catch (e) {}
  VID.style.display = 'none'; VID.style.opacity = '0'; VID_AYUDA.style.display = 'none'; VID.onplaying = null;
  videoOn = null; if (musicGain) musicGain.gain.value = 0.5;
}
function updateVideo(dt) {
  if (!videoOn) return true;
  videoOn.t += dt;
  if (videoOn.t > 1.2) VID_AYUDA.style.opacity = '0.45';
  if ((inp.p.a || inp.p.start) && videoOn.t > 0.4) videoOn.listo = true;
  if (videoOn.t > 60) videoOn.listo = true;   // por las dudas, nunca queda trabado
  return videoOn.listo;
}
// comando para los guiones: yield VIDEO('pared_chocolate')
function VIDEO(nombre) {
  return { init() { empezarVideo(nombre); }, update(dt) { if (updateVideo(dt)) { terminarVideo(); return true; } return false; } };
}
SCENES.presentacion = {
  enter() { this.t = 0; empezarVideo('presentacion'); },
  update(dt) { if (updateVideo(dt)) { terminarVideo(); goNow('avTitulo'); } },
  draw() {}
};
