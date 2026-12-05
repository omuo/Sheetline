import Map from 'ol/Map.js';
import View from 'ol/View.js';
import { fromLonLat } from 'ol/proj.js';
import ScaleLine from 'ol/control/ScaleLine.js';
import { defaults as defaultControls } from 'ol/control/defaults.js';

import { getDefinicionCapa } from '../catalogo/catalogo.js';
import { suscribir, getEstado } from '../estado/store.js';
import { crearCapaOL } from './fabrica-capas.js';

/** uid de capa activa → capa OpenLayers */
const capasOL = new globalThis.Map();
let mapa;

export function crearMapa(target) {
  mapa = new Map({
    target,
    layers: [],
    controls: defaultControls({ attributionOptions: { collapsible: true, collapsed: false } })
      .extend([new ScaleLine()]),
    view: new View({
      center: fromLonLat([-3.7, 40.3]),
      zoom: 6,
      maxZoom: 20,
    }),
  });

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
    if (!capa) {
      const def = getDefinicionCapa(c.servicio, c.capa);
      if (!def) return;
      try {
        capa = crearCapaOL(def.servicio, def.capa);
      } catch (err) {
        console.error(err);
        return;
      }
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
}

export function getMapa() {
  return mapa;
}
