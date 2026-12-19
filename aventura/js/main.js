'use strict';
// Carga de imágenes y arranque
(function () {
  const A = 'assets/';
  const fondos = ['cubierta', 'isla', 'selva', 'cueva', 'lago', 'corazon', 'puerta1', 'puerta_rio', 'puerta_dique', 'camarote', 'fabrica',
    'helado', 'heladeria', 'lago_licuado', 'cucuruchos', 'molinos3_sin', 'guerra', 'molino'];
  const caras = ['caro_contento', 'caro_riendo', 'caro_triste', 'cata_contento', 'cata_enojado', 'cata_riendo', 'cata_sorprendido', 'cata_triste',
    'chip_contento', 'chip_enojado', 'chip_riendo', 'chip_sorprendido', 'chip_triste', 'coco_riendo', 'doncacao_contento', 'doncacao_enojado',
    'iony_contento', 'iony_riendo', 'iony_triste', 'mia_contento', 'mia_riendo', 'nico_contento', 'nico_riendo', 'nico_triste',
    'papa_contento', 'papa_riendo', 'papa_triste',
    'pinwi_contento', 'pinwi_riendo', 'pinwi_triste', 'monocromo_enojado', 'monocromo_contento', 'monocromo_riendo', 'vecina_contento', 'panadero_contento', 'tilo_contento', 'roco_enojado', 'roco_contento', 'sabio_contento', 'glaciar_contento', 'glaciar_enojado', 'glaciar_riendo', 'glaciar_sorprendido'];
  const accs = ['anteojos', 'collar', 'estrellita', 'gorrito', 'mono', 'bufanda', 'orejeras', 'pompon', 'escarcha', 'boina', 'arcoiris', 'pintura', 'corazones', 'estrellas', 'sombrero'];
  const spr = ['pinwi', 'glaciar', 'pinguinito', 'aspas_amarilla', 'aspas_violeta', 'tempano', 'papa', 'doncacao', 'chip', 'nico', 'caro', 'mia', 'iony', 'coco', 'sapo', 'hierbas', 'bloque', 'bombon', 'destello', 'estrellita'];
  const L = [['fuente', A + 'fuente.png'], ['fondo_titulo', A + 'fondo_titulo.png'], ['cata', A + 'spr/cata_chica.png'],
             ['iconos', A + 'ui/iconos.png'], ['notas', A + 'ui/notas.png'], ['mapa_helado', A + 'ui/mapa_helado.png'], ['mapa_oceano', A + 'ui/mapa_oceano.png'], ['barquito', A + 'ui/barquito.png'], ['candado', A + 'ui/candado.png'], ['acc_s_mitones', A + 'spr/acc_mitones.png']];
  fondos.forEach(n => L.push(['fondo_' + n, A + 'fondos/' + n + '.png']));
  caras.forEach(n => L.push(['cara_' + n, A + 'caras/' + n + '.png']));
  accs.forEach(n => { L.push(['acc_b_' + n, A + 'caras/acc_' + n + '.png']); L.push(['acc_s_' + n, A + 'spr/acc_' + n + '.png']); });
  spr.forEach(n => L.push([n, A + 'spr/' + n + '.png']));
  // capítulo 3: fondos y hojas (carpeta c3)
  ['pueblo_gris', 'rio_gris', 'torre', 'torre_adentro', 'terraza'].forEach(n => L.push(['fondo_' + n, A + 'c3/' + n + '.png']));
  ['pueblo', 'rio', 'mapa', 'tiles', 'globo', 'monocromo', 'camaleon', 'chip_empuja', 'p_cielo', 'p_sol', 'p_pasto', 'p_panaderia', 'p_casaAmarilla', 'p_casaVerde',
   'p_casaCrema', 'p_casaLila', 'p_casaDurazno', 'p_arcoiris', 'p_aljibe'].forEach(n => L.push(['c3_' + n, A + 'c3/' + n + '.png']));
  // capítulo 4: fondos y hojas (carpeta c4)
  ['playa', 'claro', 'selva', 'lago', 'acantilado', 'cueva_oscura', 'cueva_negra', 'cueva_helada', 'cueva_eco', 'bosque_hojas', 'bosque_sinhojas', 'pradera', 'volcan'].forEach(n => L.push(['fondo_d_' + n, A + 'c4/' + n + '.png']));
  ['mapa', 'ladera', 'tilo', 'roco', 'sabio_gloton', 'rupestres', 'p_cata', 'p_roco', 'p_roca', 'p_lava',
   'o_nido', 'o_nido_roto', 'o_tortuga1', 'o_tortuga2', 'o_tortuga3', 'o_tortuga4', 'o_ojota', 'o_cangrejo', 'o_pina', 'o_bife', 'o_hielo_hueso', 'o_catapulta', 'o_pajaro',
   'h_craneo', 'h_costillas', 'h_pata_del', 'h_pata_del2', 'h_pata_tras', 'h_pata_tras2', 'h_cola1', 'h_cola2', 'h_cuello', 'h_cadera'].forEach(n => L.push(['c4_' + n, A + 'c4/' + n + '.png']));
  // capítulo 5: carreras de globos (carpeta c5)
  ['bombo1', 'bombo2', 'bombo3', 'bombo4', 'bombo5', 'r_sandia', 'r_pescado', 'r_mamaiz', 'r_inflon', 'pres_puerto', 'pres_jardines', 'pres_cometas', 'pres_torre', 'pres_nubes']
    .concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(k => 'borde' + k)).forEach(n => L.push(['c5_' + n, A + 'c5/' + n + '.png']));
  loadAll(L).then(() => { goNow(location.hash === '#titulo' ? 'avTitulo' : location.hash === '#globos' ? 'globos' : 'presentacion'); requestAnimationFrame(frame); });
})();
