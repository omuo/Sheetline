import WMSCapabilities from 'ol/format/WMSCapabilities.js';
import WMTSCapabilities from 'ol/format/WMTSCapabilities.js';

/**
 * Lee el GetCapabilities de una URL de WMS o WMTS y devuelve una definición
 * de servicio lista para el catálogo, con las capas que el visor puede pintar.
 */

const PROY_3857 = ['EPSG:3857', 'EPSG:900913', 'EPSG:102100', 'EPSG:102113'];
const PROY_4326 = ['EPSG:4326', 'CRS:84'];

export class ErrorServicio extends Error {
  constructor(codigo, detalle) {
    super(detalle || codigo);
    this.codigo = codigo;
  }
}

export async function leerServicio(urlTexto) {
  let url;
  try {
    url = new URL(urlTexto.trim());
  } catch {
    throw new ErrorServicio('url-invalida');
  }
  if (url.protocol !== 'https:') throw new ErrorServicio('solo-https');

  const pareceWmts = /wmts/i.test(url.href);
  const intentos = pareceWmts ? ['WMTS', 'WMS'] : ['WMS', 'WMTS'];
  let ultimoError;
  for (const tipo of intentos) {
    try {
      return await leerComo(tipo, url);
    } catch (err) {
      ultimoError = err;
    }
  }
  throw ultimoError instanceof ErrorServicio ? ultimoError : new ErrorServicio('no-leido', ultimoError?.message);
}

function urlCapabilities(url, tipo) {
  const u = new URL(url.href);
  if (/\.xml$/i.test(u.pathname)) return u.href;
  for (const k of [...u.searchParams.keys()]) {
    if (['request', 'service', 'version'].includes(k.toLowerCase())) u.searchParams.delete(k);
  }
  u.searchParams.set('service', tipo);
  u.searchParams.set('request', 'GetCapabilities');
  return u.href;
}

function urlBase(url) {
  const u = new URL(url.href);
  for (const k of [...u.searchParams.keys()]) {
    if (['request', 'service', 'version'].includes(k.toLowerCase())) u.searchParams.delete(k);
  }
  return u.href.replace(/\?$/, '');
}

async function descargar(href) {
  let resp;
  try {
    resp = await fetch(href);
  } catch {
    // Un fallo de red en fetch suele ser CORS o un servidor caído
    throw new ErrorServicio('red-o-cors');
  }
  if (!resp.ok) throw new ErrorServicio('http', `HTTP ${resp.status}`);
  const texto = await resp.text();
  if (/<(ows:)?ExceptionReport|<ServiceExceptionReport/i.test(texto)) {
    throw new ErrorServicio('excepcion');
  }
  return texto;
}

async function leerComo(tipo, url) {
  const texto = await descargar(urlCapabilities(url, tipo));
  return tipo === 'WMTS' ? interpretarWmts(texto, url) : interpretarWms(texto, url);
}

function idServicio(url) {
  // Identificador estable a partir de la URL (hash corto)
  let h = 0;
  for (const ch of urlBase(url)) h = (Math.imul(31, h) + ch.charCodeAt(0)) | 0;
  return `url-${(h >>> 0).toString(36)}`;
}

function interpretarWms(texto, url) {
  const caps = new WMSCapabilities().read(texto);
  if (!caps?.Capability?.Layer) throw new ErrorServicio('no-es-wms');

  const capas = [];
  const recorrer = (capa, crsHeredados) => {
    const crs = new Set([...(crsHeredados || []), ...(capa.CRS || [])]);
    if (capa.Name) {
      const proyeccion = PROY_3857.find((p) => crs.has(p)) ?? PROY_4326.find((p) => crs.has(p));
      capas.push({
        id: capa.Name,
        titulo: { es: capa.Title || capa.Name, en: capa.Title || capa.Name },
        resumen: capa.Abstract,
        consultable: Boolean(capa.queryable),
        ...(proyeccion ? (proyeccion === 'CRS:84' ? { proyeccion: 'EPSG:4326' } : { proyeccion }) : { noSoportada: true }),
      });
    }
    (capa.Layer || []).forEach((hija) => recorrer(hija, crs));
  };
  recorrer(caps.Capability.Layer, []);

  const titulo = caps.Service?.Title || url.hostname;
  const formatosInfo = caps.Capability?.Request?.GetFeatureInfo?.Format || [];
  const infoFormato = ['application/json', 'text/plain', 'text/html'].find((f) => formatosInfo.includes(f));
  const getMap = caps.Capability?.Request?.GetMap?.DCPType?.[0]?.HTTP?.Get?.OnlineResource;
  return {
    id: idServicio(url),
    tipo: 'WMS',
    url: getMap && getMap.startsWith('https:') ? getMap.replace(/\?$/, '') : urlBase(url),
    version: caps.version === '1.1.1' ? '1.1.1' : '1.3.0',
    titulo: { es: titulo, en: titulo },
    atribucion: atribucionDe(caps.Capability.Layer?.Attribution?.Title, caps.Service?.ContactInformation, url),
    categoria: 'propios',
    origen: 'url',
    urlOriginal: url.href,
    consulta: Boolean(infoFormato),
    infoFormato,
    capas,
  };
}

function interpretarWmts(texto, url) {
  const caps = new WMTSCapabilities().read(texto);
  const lista = caps?.Contents?.Layer;
  if (!lista?.length) throw new ErrorServicio('no-es-wmts');

  const conjuntos = new Map((caps.Contents.TileMatrixSet || []).map((s) => [s.Identifier, s]));
  const esCompatible = (id) => {
    const s = conjuntos.get(id);
    if (!s) return false;
    const crs = String(s.SupportedCRS || '');
    return /(3857|900913|102100|GoogleMaps)/i.test(crs + id) || /(4326|CRS84)/i.test(crs);
  };
  const prioridad = (id) => (/(3857|900913|GoogleMaps)/i.test(String(conjuntos.get(id)?.SupportedCRS) + id) ? 0 : 1);

  const capas = lista.map((capa) => {
    const matrices = (capa.TileMatrixSetLink || []).map((l) => l.TileMatrixSet).filter(esCompatible);
    matrices.sort((a, b) => prioridad(a) - prioridad(b));
    return {
      id: capa.Identifier,
      titulo: { es: capa.Title || capa.Identifier, en: capa.Title || capa.Identifier },
      resumen: capa.Abstract,
      ...(matrices.length ? { matriz: matrices[0] } : { noSoportada: true }),
    };
  });

  const titulo = caps.ServiceIdentification?.Title || url.hostname;
  return {
    id: idServicio(url),
    tipo: 'WMTS',
    url: urlBase(url),
    titulo: { es: titulo, en: titulo },
    atribucion: atribucionDe(null, caps.ServiceProvider?.ProviderName, url),
    categoria: 'propios',
    origen: 'url',
    urlOriginal: url.href,
    capabilities: caps,
    capas,
  };
}

function atribucionDe(titulo, proveedor, url) {
  const nombre = titulo || (typeof proveedor === 'string' ? proveedor : null) || url.hostname;
  return `© ${escaparHtml(nombre)}`;
}

function escaparHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
