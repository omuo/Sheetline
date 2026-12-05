/**
 * Vista doble: dos mapas lado a lado que comparten la misma vista (centro y zoom).
 * - Izquierda: todas las capas (incluida la capa comparada).
 * - Derecha: las mismas capas sin la capa comparada.
 * Es la misma lógica que la cortinilla, pero con los dos lados completos.
 * Las capas de la derecha reutilizan las fuentes de la izquierda, así que las
 * teselas no se descargan dos veces.
 */
import Map from 'ol/Map.js';
import TileLayer from 'ol/layer/Tile.js';
import { defaults as defaultControls } from 'ol/control/defaults.js';
import { t, tx, alCambiarIdioma } from '../i18n/i18n.js';
import { getDefinicionCapa } from '../catalogo/catalogo.js';

let mapaPrincipal;
let mapa2;
let contenedor2;
let etiquetaIzq;
let etiquetaDer;
const capas2 = new globalThis.Map(); // uid → capa del mapa derecho
let activa = false;
let tituloComparada = null; // objeto {es, en} del catálogo

export function iniciarVistaDoble(mapa, contenedorMapa) {
  mapaPrincipal = mapa;
  contenedor2 = document.createElement('div');
  contenedor2.id = 'mapa2';
  contenedor2.className = 'mapa-doble';
  contenedor2.hidden = true;
  contenedorMapa.after(contenedor2);

  mapa2 = new Map({
    target: contenedor2,
    layers: [],
    controls: defaultControls({ zoom: false, rotate: false, attributionOptions: { collapsible: true, collapsed: true } }),
    view: mapa.getView(), // vista compartida: se mueven a la vez
  });

  etiquetaIzq = document.createElement('div');
  etiquetaIzq.className = 'etiqueta-doble izquierda';
  etiquetaIzq.hidden = true;
  contenedorMapa.append(etiquetaIzq);
  etiquetaDer = document.createElement('div');
  etiquetaDer.className = 'etiqueta-doble derecha';
  contenedor2.append(etiquetaDer);

  alCambiarIdioma(() => pintarEtiquetas());
}

function pintarEtiquetas() {
  const capa = tx(tituloComparada);
  etiquetaIzq.textContent = t('doble.con', { capa });
  etiquetaDer.textContent = t('doble.sin', { capa });
}

/** Para exportar: el mapa derecho y los textos de las etiquetas, o null si la vista doble no está activa. */
export function getVistaDobleActiva() {
  if (!activa) return null;
  return { mapa: mapa2, etiquetas: [etiquetaIzq.textContent, etiquetaDer.textContent] };
}

/** Refleja el estado en el mapa derecho. `capasOL` son las capas del mapa principal por uid. */
export function sincronizarVistaDoble(estado, capasOL, doble) {
  if (doble !== activa) {
    activa = doble;
    contenedor2.hidden = !doble;
    etiquetaIzq.hidden = !doble;
    document.body.classList.toggle('vista-doble', doble);
    // Los dos mapas cambian de tamaño al mostrarse u ocultarse el segundo
    requestAnimationFrame(() => {
      mapaPrincipal.updateSize();
      mapa2.updateSize();
    });
  }

  const vivos = new Set();
  if (doble) {
    const def = estado.capas.find((c) => c.uid === estado.cortinilla);
    const d = def && getDefinicionCapa(def.servicio, def.capa);
    tituloComparada = d ? d.capa.titulo : null;
    pintarEtiquetas();

    estado.capas.forEach((c, indice) => {
      if (c.uid === estado.cortinilla) return;
      const original = capasOL.get(c.uid);
      if (!original) return;
      let capa = capas2.get(c.uid);
      if (capa && capa.getSource() !== original.getSource()) {
        mapa2.removeLayer(capa);
        capa = null;
      }
      if (!capa) {
        capa = new TileLayer({
          source: original.getSource(),
          minZoom: original.getMinZoom(),
          maxZoom: original.getMaxZoom(),
          extent: original.getExtent(),
          preload: 0,
        });
        capas2.set(c.uid, capa);
        mapa2.addLayer(capa);
      }
      capa.setVisible(c.visible);
      capa.setOpacity(c.opacidad);
      capa.setZIndex(indice);
      vivos.add(c.uid);
    });
  }

  for (const [uid, capa] of capas2) {
    if (!vivos.has(uid)) {
      mapa2.removeLayer(capa);
      capas2.delete(uid);
    }
  }
}
