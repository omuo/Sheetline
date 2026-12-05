/**
 * Estado del visor en el fragmento de la URL, para compartir la vista con un enlace.
 *
 * Formato:  #v=1&c=<lon>,<lat>&z=<zoom>&l=<capa>;<capa>…&s=<servicio>;<servicio>…
 *   capa     = servicio|capa|opacidad(0-100)|visible(1/0)   (de abajo a arriba)
 *   servicio = id|url-del-GetCapabilities                   (solo servicios añadidos por URL)
 *   w        = índice-de-capa,posición(0-100)[,d]            (cortinilla activa; d = vista doble)
 * Cada campo va con encodeURIComponent, que escapa los separadores | y ;.
 */
import { VERSION } from './colecciones.js';

const enc = encodeURIComponent;

export function aFragmento(col) {
  const partes = [`v=${VERSION}`];
  if (col.vista) {
    partes.push(`c=${col.vista.centro.join(',')}`, `z=${col.vista.zoom}`);
  }
  if (col.capas.length) {
    partes.push(`l=${col.capas
      .map((c) => [enc(c.servicio), enc(c.capa), Math.round(c.opacidad * 100), c.visible ? 1 : 0].join('|'))
      .join(';')}`);
  }
  if (col.cortinilla && col.cortinilla.indice >= 0) {
    partes.push(`w=${col.cortinilla.indice},${Math.round(col.cortinilla.posicion * 100)}${col.cortinilla.modo === 'doble' ? ',d' : ''}`);
  }
  if (col.serviciosPropios.length) {
    partes.push(`s=${col.serviciosPropios.map((s) => `${enc(s.id)}|${enc(s.url)}`).join(';')}`);
  }
  return `#${partes.join('&')}`;
}

/** Devuelve una colección (sin validar) a partir del fragmento, o null si no hay estado. */
export function deFragmento(hash) {
  const texto = (hash || '').replace(/^#/, '');
  if (!texto) return null;
  const params = {};
  for (const par of texto.split('&')) {
    const i = par.indexOf('=');
    if (i > 0) params[par.slice(0, i)] = par.slice(i + 1);
  }
  if (Number(params.v) !== VERSION) return null;

  const dec = (s) => {
    try { return decodeURIComponent(s); } catch { return ''; }
  };
  const [lon, lat] = (params.c || '').split(',').map(Number);
  const capas = (params.l ? params.l.split(';') : []).map((p) => {
    const [servicio, capa, op, vis] = p.split('|');
    return { servicio: dec(servicio), capa: dec(capa), opacidad: Number(op) / 100, visible: vis !== '0' };
  });
  const serviciosPropios = (params.s ? params.s.split(';') : []).map((p) => {
    const [id, url] = p.split('|');
    return { id: dec(id), url: dec(url) };
  });

  const partesW = params.w ? params.w.split(',') : [];
  const [wi, wp] = [Number(partesW[0] ?? NaN), Number(partesW[1] ?? NaN)];
  return {
    version: VERSION,
    cortinilla: params.w && Number.isInteger(wi) && wi >= 0
      ? { indice: wi, posicion: Number.isFinite(wp) ? wp / 100 : 0.5, ...(partesW[2] === 'd' ? { modo: 'doble' } : {}) }
      : null,
    vista: Number.isFinite(lon) && Number.isFinite(lat) ? { centro: [lon, lat], zoom: Number(params.z) } : null,
    capas,
    serviciosPropios,
  };
}

/** Actualiza la URL sin añadir entradas al historial. */
export function escribirFragmento(col) {
  const nuevo = aFragmento(col);
  if (location.hash !== nuevo) history.replaceState(null, '', nuevo);
}
