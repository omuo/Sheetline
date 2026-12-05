/**
 * Medición de distancias y áreas sobre el mapa (cálculo geodésico sobre el elipsoide).
 * Las medidas quedan dibujadas con su etiqueta hasta que se borran.
 */
import Draw from 'ol/interaction/Draw.js';
import VectorLayer from 'ol/layer/Vector.js';
import VectorSource from 'ol/source/Vector.js';
import Overlay from 'ol/Overlay.js';
import { Style, Stroke, Fill, Circle } from 'ol/style.js';
import { getLength, getArea } from 'ol/sphere.js';
import { unByKey } from 'ol/Observable.js';
import { t, getIdioma, alCambiarIdioma } from '../i18n/i18n.js';

let midiendo = false;
let temporizadorFin = null;

/** true mientras hay una herramienta de medición activa (el clic no consulta capas). */
export function estaMidiendo() {
  return midiendo;
}

const estiloFinal = new Style({
  stroke: new Stroke({ color: '#d84315', width: 2.5 }),
  fill: new Fill({ color: 'rgba(216, 67, 21, 0.12)' }),
  image: new Circle({ radius: 4, fill: new Fill({ color: '#d84315' }) }),
});

const estiloDibujo = new Style({
  stroke: new Stroke({ color: '#d84315', width: 2, lineDash: [8, 6] }),
  fill: new Fill({ color: 'rgba(216, 67, 21, 0.08)' }),
  image: new Circle({ radius: 5, stroke: new Stroke({ color: '#d84315', width: 2 }), fill: new Fill({ color: '#fff' }) }),
});

export function formatoLongitud(m) {
  const n = (v, d) => v.toLocaleString(getIdioma(), { maximumFractionDigits: d });
  return m < 1000 ? `${n(m, 0)} m` : `${n(m / 1000, m < 10000 ? 2 : 1)} km`;
}

export function formatoArea(m2) {
  const n = (v, d) => v.toLocaleString(getIdioma(), { maximumFractionDigits: d });
  if (m2 < 10000) return `${n(m2, 0)} m²`;
  if (m2 < 1e6) return `${n(m2 / 10000, 2)} ha`;
  return `${n(m2 / 1e6, 2)} km² (${n(m2 / 10000, 0)} ha)`;
}

export function iniciarMedicion(mapa, contenedor) {
  const fuente = new VectorSource();
  mapa.addLayer(new VectorLayer({ source: fuente, style: estiloFinal, zIndex: 9999 }));

  const barra = document.createElement('div');
  barra.className = 'herramientas-medir ol-unselectable ol-control';
  const bLinea = boton('📏', 'LineString');
  const bArea = boton('⬠', 'Polygon');
  const bBorrar = document.createElement('button');
  bBorrar.type = 'button';
  bBorrar.textContent = '🗑';
  bBorrar.addEventListener('click', borrarTodo);
  barra.append(bLinea, bArea, bBorrar);
  contenedor.append(barra);

  const traducir = () => {
    bLinea.title = t('medir.distancia');
    bArea.title = t('medir.area');
    bBorrar.title = t('medir.borrar');
  };
  traducir();
  alCambiarIdioma(traducir);

  let dibujo = null;
  let tipoActivo = null;
  let etiquetaEnCurso = null;
  const etiquetas = [];

  function boton(texto, tipo) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = texto;
    b.dataset.tipo = tipo;
    b.addEventListener('click', () => (tipoActivo === tipo ? desactivar() : activar(tipo)));
    return b;
  }

  function crearEtiqueta(clase) {
    const el = document.createElement('div');
    el.className = `etiqueta-medida ${clase}`;
    const ov = new Overlay({ element: el, offset: [0, -12], positioning: 'bottom-center', stopEvent: false });
    mapa.addOverlay(ov);
    return ov;
  }

  function texto(geom) {
    if (geom.getType() === 'Polygon') {
      return formatoArea(getArea(geom));
    }
    return formatoLongitud(getLength(geom));
  }

  function activar(tipo) {
    desactivar();
    tipoActivo = tipo;
    // Anula la liberación pendiente de una medición anterior (si no, el clic consultaría capas)
    clearTimeout(temporizadorFin);
    midiendo = true;
    barra.querySelectorAll('[data-tipo]').forEach((b) => b.classList.toggle('activo', b.dataset.tipo === tipo));
    contenedor.classList.add('modo-medir');

    dibujo = new Draw({ source: fuente, type: tipo, style: estiloDibujo });
    mapa.addInteraction(dibujo);

    let escucha;
    dibujo.on('drawstart', (e) => {
      etiquetaEnCurso = crearEtiqueta('en-curso');
      escucha = e.feature.getGeometry().on('change', (ev) => {
        const g = ev.target;
        etiquetaEnCurso.getElement().textContent = texto(g);
        const pos = g.getType() === 'Polygon' ? g.getInteriorPoint().getCoordinates() : g.getLastCoordinate();
        etiquetaEnCurso.setPosition(pos);
      });
    });
    dibujo.on('drawend', () => {
      etiquetaEnCurso.getElement().classList.replace('en-curso', 'fija');
      etiquetas.push(etiquetaEnCurso);
      etiquetaEnCurso = null;
      unByKey(escucha);
    });
    dibujo.on('drawabort', () => {
      if (etiquetaEnCurso) mapa.removeOverlay(etiquetaEnCurso);
      etiquetaEnCurso = null;
      unByKey(escucha);
    });
  }

  function desactivar() {
    if (dibujo) {
      dibujo.abortDrawing();
      mapa.removeInteraction(dibujo);
      dibujo = null;
    }
    tipoActivo = null;
    // El clic que termina la medición no debe abrir la consulta: se libera un instante después
    clearTimeout(temporizadorFin);
    temporizadorFin = setTimeout(() => { midiendo = false; }, 300);
    barra.querySelectorAll('[data-tipo]').forEach((b) => b.classList.remove('activo'));
    contenedor.classList.remove('modo-medir');
  }

  function borrarTodo() {
    desactivar();
    fuente.clear();
    etiquetas.splice(0).forEach((ov) => mapa.removeOverlay(ov));
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !tipoActivo) return;
    if (etiquetaEnCurso) dibujo.abortDrawing(); else desactivar();
  });
}
