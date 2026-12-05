/**
 * Consulta al hacer clic: GetFeatureInfo de las capas WMS visibles que lo admiten,
 * más la cota del terreno (MDT del IGN) y las coordenadas del punto.
 */
import { toLonLat } from 'ol/proj.js';
import { getEstado } from '../estado/store.js';
import { getDefinicionCapa } from '../catalogo/catalogo.js';
import { getCapaOL } from './mapa.js';

const TIEMPO_MAX = 12000;
const MDT = 'https://servicios.idee.es/wms-inspire/mdt';

/**
 * Devuelve { lonlat, cota, resultados: [{ titulo, tipo: 'tabla'|'html'|'texto'|'vacio'|'error', … }] }
 * Las capas se devuelven de arriba a abajo, como en el panel.
 */
export async function consultarPunto(mapa, coordenada) {
  const vista = mapa.getView();
  const resolucion = vista.getResolution();
  const lonlat = toLonLat(coordenada);

  const consultables = [...getEstado().capas].reverse().filter((c) => {
    if (!c.visible) return false;
    const def = getDefinicionCapa(c.servicio, c.capa);
    if (!def || !def.servicio.consulta || def.capa.consultable === false) return false;
    return def.servicio.tipo === 'WMS' || (def.servicio.tipo === 'WMTS' && !def.servicio.capabilities);
  });

  const peticiones = consultables.map(async (c) => {
    const { servicio, capa } = getDefinicionCapa(c.servicio, c.capa);
    const fuente = getCapaOL(c.uid)?.getSource();
    const formato = servicio.infoFormato ?? 'text/html';
    const base = { titulo: capa.titulo };
    let url;
    if (servicio.tipo === 'WMTS') {
      url = urlInfoWmts(servicio, capa, fuente, coordenada, resolucion, formato);
    } else if (fuente?.getFeatureInfoUrl) {
      url = fuente.getFeatureInfoUrl(coordenada, resolucion, 'EPSG:3857', {
        INFO_FORMAT: formato,
        FEATURE_COUNT: 5,
      });
    }
    if (!url) return { ...base, tipo: 'error' };
    try {
      const texto = await descargar(url);
      return { ...base, ...interpretar(texto, formato) };
    } catch {
      return { ...base, tipo: 'error' };
    }
  });

  const [cota, ...resultados] = await Promise.all([consultarCota(coordenada, resolucion), ...peticiones]);
  return { lonlat, cota, resultados };
}

/**
 * GetFeatureInfo de WMTS (KVP) para capas pedidas por plantilla GoogleMapsCompatible:
 * se calcula la tesela y el píxel del clic con la rejilla de la propia fuente.
 */
function urlInfoWmts(servicio, capa, fuente, coordenada, resolucion, formato) {
  const rejilla = fuente?.getTileGrid?.();
  if (!rejilla) return null;
  const z = rejilla.getZForResolution(resolucion, 0);
  const [tz, x, y] = rejilla.getTileCoordForCoordAndZ(coordenada, z);
  const ext = rejilla.getTileCoordExtent([tz, x, y]);
  const tam = rejilla.getTileSize(tz);
  const lado = Array.isArray(tam) ? tam[0] : tam;
  const i = Math.floor(((coordenada[0] - ext[0]) / (ext[2] - ext[0])) * lado);
  const j = Math.floor(((ext[3] - coordenada[1]) / (ext[3] - ext[1])) * lado);
  const params = new URLSearchParams({
    service: 'WMTS', request: 'GetFeatureInfo', version: '1.0.0',
    layer: capa.id, style: capa.estilo ?? servicio.estilo ?? 'default',
    format: capa.formato ?? servicio.formato ?? 'image/png', infoformat: formato,
    tilematrixset: capa.matriz ?? servicio.matriz ?? 'GoogleMapsCompatible',
    tilematrix: String(tz), tilerow: String(y), tilecol: String(x), i: String(i), j: String(j),
  });
  return `${servicio.url}${servicio.url.includes('?') ? '&' : '?'}${params}`;
}

async function descargar(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIEMPO_MAX);
  try {
    const resp = await fetch(url, { signal: ctrl.signal });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return await resp.text();
  } finally {
    clearTimeout(t);
  }
}

/** Cota del MDT del IGN en el punto (solo España; null fuera de cobertura). */
async function consultarCota([x, y], resolucion) {
  const r = resolucion * 2;
  const params = new URLSearchParams({
    service: 'WMS', version: '1.3.0', request: 'GetFeatureInfo',
    layers: 'EL.ElevationGridCoverage', query_layers: 'EL.ElevationGridCoverage', styles: '',
    crs: 'EPSG:3857', bbox: [x - r, y - r, x + r, y + r].join(','),
    width: '5', height: '5', i: '2', j: '2', info_format: 'application/json',
  });
  try {
    const datos = JSON.parse(await descargar(`${MDT}?${params}`));
    const v = Number(datos.features?.[0]?.properties?.GRAY_INDEX);
    return Number.isFinite(v) && v > -1000 ? v : null;
  } catch {
    return null;
  }
}

function interpretar(texto, formato) {
  if (formato.includes('json')) return deJson(texto);
  if (formato === 'text/plain') return deTextoPlano(texto);
  return deHtml(texto);
}

function deJson(texto) {
  const datos = JSON.parse(texto);
  const entidades = (datos.features || [])
    .map((f) => limpiarPropiedades(f.properties || {}))
    .filter((p) => Object.keys(p).length);
  return entidades.length ? { tipo: 'tabla', entidades } : { tipo: 'vacio' };
}

/**
 * Formato de texto de MapServer:
 *   Layer 'x'
 *     Feature 12:
 *       clave = 'valor'
 * Las entidades sin atributos se descartan.
 */
function deTextoPlano(texto) {
  const entidades = [];
  let actual = null;
  for (const linea of texto.split(/\r?\n/)) {
    if (/^\s*Feature\s+\S+:/.test(linea) || /^\s*Layer\s+'/.test(linea)) {
      if (actual && Object.keys(actual).length) entidades.push(actual);
      actual = /Feature/.test(linea) ? {} : null;
      continue;
    }
    const m = linea.match(/^\s+([^=]+?)\s*=\s*'(.*)'\s*$/);
    if (m && actual) actual[m[1]] = m[2];
  }
  if (actual && Object.keys(actual).length) entidades.push(actual);
  if (entidades.length) return { tipo: 'tabla', entidades: entidades.map(limpiarPropiedades) };
  // Formato de texto de GeoServer: bloques "clave = valor" separados por líneas de guiones
  if (/Results for FeatureType/.test(texto)) {
    const bloques = texto.split(/^-{5,}\s*$/m).map((b) => {
      const props = {};
      for (const linea of b.split(/\r?\n/)) {
        const m = linea.match(/^\s*([\w.:-]+)\s*=\s*(.*)$/);
        if (m && m[2] !== 'null' && !m[2].startsWith('[GEOMETRY')) props[m[1]] = m[2].trim();
      }
      return limpiarPropiedades(props);
    }).filter((p) => Object.keys(p).length);
    return bloques.length ? { tipo: 'tabla', entidades: bloques } : { tipo: 'vacio' };
  }
  // Formato desconocido: se muestra tal cual si tiene contenido útil
  const util = texto.replace(/GetFeatureInfo results:|Layer '.*'|Feature \S+:|\s/g, '');
  return util ? { tipo: 'texto', texto: texto.trim() } : { tipo: 'vacio' };
}

function deHtml(texto) {
  const sinComentarios = texto.replace(/<!--[\s\S]*?-->/g, '');
  const cuerpo = sinComentarios.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? sinComentarios;
  const textoVisible = cuerpo.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, '').trim();
  return textoVisible ? { tipo: 'html', html: sinComentarios } : { tipo: 'vacio' };
}

const OCULTAS = /^(geom|geometry|the_geom|shape|bbox|boundedBy|gml_id|ruta_servidor|ruta_ftp|gcpfile|GRAY_INDEX)$/i;

function limpiarPropiedades(props) {
  const res = {};
  for (const [k, v] of Object.entries(props)) {
    if (OCULTAS.test(k) || v === null || v === undefined || v === '') continue;
    if (typeof v === 'object') continue;
    let valor = String(v);
    if (valor.includes('<')) valor = valor.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (valor) res[k] = valor;
  }
  return res;
}
