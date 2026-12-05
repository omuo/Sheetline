import VectorLayer from 'ol/layer/Vector.js';
import VectorSource from 'ol/source/Vector.js';
import Feature from 'ol/Feature.js';
import Point from 'ol/geom/Point.js';
import { Style, Circle, Fill, Stroke } from 'ol/style.js';

import { t, tx, alCambiarIdioma } from '../i18n/i18n.js';
import { consultarPunto } from '../mapa/consulta.js';
import { formatoGeografico, aUtm } from '../mapa/coordenadas.js';
import { estaMidiendo } from '../mapa/medir.js';

/** Panel flotante con la información del punto pulsado en el mapa. */
export function crearPanelInfo(mapa, contenedorMapa) {
  const panel = document.createElement('aside');
  panel.className = 'panel-info';
  panel.hidden = true;
  contenedorMapa.append(panel);

  const marcador = new Feature();
  const capaMarcador = new VectorLayer({
    source: new VectorSource({ features: [marcador] }),
    style: new Style({
      image: new Circle({
        radius: 7,
        fill: new Fill({ color: 'rgba(47, 111, 179, 0.35)' }),
        stroke: new Stroke({ color: '#1f3a5f', width: 2 }),
      }),
    }),
    zIndex: 10000,
  });
  mapa.addLayer(capaMarcador);

  let ultimo = null;
  let consultaActual = 0;

  mapa.on('singleclick', async (e) => {
    if (estaMidiendo()) return;
    const id = ++consultaActual;
    marcador.setGeometry(new Point(e.coordinate));
    ultimo = { cargando: true, lonlat: null };
    pintar();
    const datos = await consultarPunto(mapa, e.coordinate);
    if (id !== consultaActual) return; // llegó otra consulta más reciente
    ultimo = datos;
    pintar();
  });

  function cerrar() {
    panel.hidden = true;
    marcador.setGeometry(undefined);
    ultimo = null;
    consultaActual++;
  }

  function pintar() {
    if (!ultimo) return;
    panel.hidden = false;
    panel.innerHTML = '';

    const cab = el('header', 'cab-info');
    cab.append(el('h2', null, t('info.titulo')));
    const x = el('button', 'quitar', '×');
    x.type = 'button';
    x.title = t('info.cerrar');
    x.addEventListener('click', cerrar);
    cab.append(x);
    panel.append(cab);

    if (ultimo.cargando) {
      panel.append(el('p', 'ayuda', t('info.consultando')));
      return;
    }

    // Coordenadas y cota
    const utm = aUtm(ultimo.lonlat);
    const tabla = el('table', 'tabla-info');
    fila(tabla, t('info.geograficas', { datum: datumDe(ultimo.lonlat) }), formatoGeografico(ultimo.lonlat));
    fila(tabla, `UTM ${utm.huso}${utm.hemisferio}`, `${utm.x.toLocaleString()} · ${utm.y.toLocaleString()}`);
    if (ultimo.cota !== null) fila(tabla, t('info.cota'), `${Math.round(ultimo.cota).toLocaleString()} m`);
    panel.append(tabla);

    // Resultados por capa
    if (!ultimo.resultados.length) {
      panel.append(el('p', 'ayuda', t('info.sinCapas')));
      return;
    }
    for (const r of ultimo.resultados) {
      const sec = el('section', 'resultado');
      sec.append(el('h3', null, tx(r.titulo)));
      if (r.tipo === 'tabla') {
        r.entidades.forEach((ent, i) => {
          if (i > 0) sec.append(el('hr'));
          const tb = el('table', 'tabla-info');
          Object.entries(ent).forEach(([k, v]) => fila(tb, k, v));
          sec.append(tb);
        });
      } else if (r.tipo === 'html') {
        // HTML del servidor aislado: sin scripts, sin formularios, sin acceso a esta página
        const marco = document.createElement('iframe');
        marco.setAttribute('sandbox', '');
        marco.setAttribute('referrerpolicy', 'no-referrer');
        marco.srcdoc = r.html;
        marco.className = 'marco-info';
        sec.append(marco);
      } else if (r.tipo === 'texto') {
        sec.append(el('pre', 'texto-info', r.texto));
      } else {
        sec.append(el('p', 'ayuda', t(r.tipo === 'error' ? 'info.error' : 'info.vacio')));
      }
      panel.append(sec);
    }
  }

  alCambiarIdioma(pintar);
}

function fila(tabla, clave, valor) {
  const tr = document.createElement('tr');
  tr.append(el('th', null, clave));
  const td = document.createElement('td');
  if (/^https?:\/\/\S+$/.test(valor)) {
    const a = document.createElement('a');
    a.href = valor;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = t('info.enlace');
    a.title = valor;
    td.append(a);
  } else {
    td.textContent = valor;
  }
  tr.append(td);
  tabla.append(tr);
}

function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

/** ETRS89 en Europa (coincide con WGS84 a efectos de visualización); WGS84 en el resto del mundo. */
function datumDe([lon, lat]) {
  return lon > -32 && lon < 45 && lat > 27 && lat < 72 ? 'ETRS89' : 'WGS84';
}
