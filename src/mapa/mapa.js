import Map from 'ol/Map.js';
import View from 'ol/View.js';
import { fromLonLat, toLonLat } from 'ol/proj.js';
import ScaleLine from 'ol/control/ScaleLine.js';
import MousePosition from 'ol/control/MousePosition.js';
import FullScreen from 'ol/control/FullScreen.js';
import { formatoGeografico, aUtm } from './coordenadas.js';
import { defaults as defaultControls } from 'ol/control/defaults.js';

import { getDefinicionCapa } from '../catalogo/catalogo.js';
import { suscribir, getEstado } from '../estado/store.js';
import { crearCapaOL } from './fabrica-capas.js';
import { iniciarCortinilla, aplicarCortinilla } from './cortinilla.js';
import { iniciarVistaDoble, sincronizarVistaDoble } from './vista-doble.js';

/** uid de capa activa → capa OpenLayers */
const capasOL = new globalThis.Map();
let mapa;

export function crearMapa(target) {
  mapa = new Map({
    target,
    layers: [],
    controls: defaultControls({ attributionOptions: { collapsible: true, collapsed: false } })
      .extend([
        new ScaleLine(),
        new FullScreen({ tipLabel: '⛶' }),
        new MousePosition({
          projection: 'EPSG:4326',
          className: 'posicion-raton',
          placeholder: '',
          coordinateFormat: (c) => {
            const u = aUtm(c);
            return `${formatoGeografico(c)}  ·  UTM ${u.huso}${u.hemisferio} ${u.x} ${u.y}`;
          },
        }),
      ]),
    view: new View({
      center: fromLonLat([-3.7, 40.3]),
      zoom: 6,
      maxZoom: 20,
    }),
  });

  iniciarCortinilla(mapa, document.getElementById(target));
  iniciarVistaDoble(mapa, document.getElementById(target));
  suscribir(sincronizar);
  sincronizar(getEstado());
  return mapa;
}

/**
 * Refleja el estado en el mapa:
 * - crea las capas nuevas y elimina las quitadas,
 * - aplica visibilidad, opacidad y orden (zIndex).
 * Una capa oculta no se dibuja y no hace peticiones.
 */
function sincronizar(estado) {
  const vivos = new Set();

  estado.capas.forEach((c, indice) => {
    vivos.add(c.uid);
    let capa = capasOL.get(c.uid);
    const clave = `${c.servicio}\u0000${c.capa}`;
    if (capa && capa.get('clave') !== clave) {
      // La entrada ha cambiado de capa (línea de tiempo): se sustituye
      mapa.removeLayer(capa);
      capa.getSource()?.dispose?.();
      capasOL.delete(c.uid);
      capa = null;
    }
    if (!capa) {
      const def = getDefinicionCapa(c.servicio, c.capa);
      if (!def) return;
      try {
        capa = crearCapaOL(def.servicio, def.capa);
      } catch (err) {
        console.error(err);
        return;
      }
      capa.set('clave', clave);
      capasOL.set(c.uid, capa);
      mapa.addLayer(capa);
    }
    capa.setVisible(c.visible);
    capa.setOpacity(c.opacidad);
    capa.setZIndex(indice);
  });

  for (const [uid, capa] of capasOL) {
    if (!vivos.has(uid)) {
      mapa.removeLayer(capa);
      capa.getSource()?.dispose?.();
      capasOL.delete(uid);
    }
  }

  const doble = Boolean(estado.cortinilla) && estado.modoComparar === 'doble';
  aplicarCortinilla(estado.cortinilla && !doble ? capasOL.get(estado.cortinilla) ?? null : null, Boolean(estado.cortinilla));
  sincronizarVistaDoble(estado, capasOL, doble);
}

/** Vista actual en coordenadas geográficas: { centro: [lon, lat], zoom } */
export function getVista() {
  const v = mapa.getView();
  const [lon, lat] = toLonLat(v.getCenter());
  return { centro: [redondear(lon, 5), redondear(lat, 5)], zoom: redondear(v.getZoom(), 2) };
}

export function setVista(vista) {
  if (!vista || !Array.isArray(vista.centro)) return;
  const [lon, lat] = vista.centro.map(Number);
  const zoom = Number(vista.zoom);
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || !Number.isFinite(zoom)) return;
  const v = mapa.getView();
  v.setCenter(fromLonLat([lon, lat]));
  v.setZoom(Math.max(0, Math.min(zoom, 20)));
}

/** Avisa cuando el usuario termina de mover o hacer zoom. */
export function alMoverMapa(fn) {
  mapa.on('moveend', fn);
}

function redondear(n, d) {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}

export function getMapa() {
  return mapa;
}

/** Capa de OpenLayers asociada a una capa activa del estado. */
export function getCapaOL(uid) {
  return capasOL.get(uid);
}
