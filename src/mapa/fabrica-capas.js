import TileLayer from 'ol/layer/Tile.js';
import XYZ from 'ol/source/XYZ.js';
import TileWMS from 'ol/source/TileWMS.js';
import WMTS, { optionsFromCapabilities } from 'ol/source/WMTS.js';
import { transformExtent } from 'ol/proj.js';

/**
 * Convierte la definición de una capa en una capa de OpenLayers.
 * Tipos admitidos:
 * - XYZ: plantilla de URL con {z}/{x}/{y} (EPSG:3857).
 * - WMTS: si el servicio trae su GetCapabilities ya leído (servicios añadidos
 *   por URL), se usa tal cual; si no, plantilla KVP sobre una matriz
 *   compatible con EPSG:3857 (GoogleMapsCompatible por defecto).
 * - WMS: TileWMS (teselas de 256 px, cacheables por el navegador).
 */
export function crearCapaOL(servicio, capa) {
  const atribucion = capa.atribucion ?? servicio.atribucion;
  const minZoom = capa.minZoom ?? servicio.minZoom;
  // Los servicios del catálogo permiten CORS en sus imágenes (verificado): así el
  // mapa se puede exportar como PNG. En los añadidos por URL no se sabe, y pedirlo
  // a un servidor que no lo permite impediría ver la capa.
  const crossOrigin = servicio.origen === 'url' ? undefined : 'anonymous';
  const maxZoom = capa.maxZoom ?? servicio.maxZoom ?? 20;
  let source;

  switch (servicio.tipo) {
    case 'XYZ':
      source = new XYZ({ url: capa.url ?? servicio.url, maxZoom, attributions: atribucion, crossOrigin });
      break;

    case 'WMTS':
      source = servicio.capabilities
        ? wmtsDesdeCapabilities(servicio, capa, atribucion)
        : wmtsPlantilla(servicio, capa, atribucion, maxZoom, crossOrigin);
      break;

    case 'WMS':
      source = new TileWMS({
        url: servicio.url,
        params: {
          LAYERS: capa.id,
          STYLES: capa.estilo ?? '',
          FORMAT: capa.formato ?? servicio.formato ?? 'image/png',
          TRANSPARENT: true,
          VERSION: servicio.version ?? '1.3.0',
        },
        projection: capa.proyeccion ?? servicio.proyeccion ?? 'EPSG:3857',
        attributions: atribucion,
        transition: 0,
        crossOrigin,
      });
      break;

    default:
      throw new Error(`Tipo de servicio no soportado: ${servicio.tipo}`);
  }

  const opciones = { source, preload: 0 };
  // Por debajo de minZoom la capa no se dibuja ni hace peticiones
  if (minZoom !== undefined) opciones.minZoom = minZoom - 0.5;
  // Fuera de la extensión de cobertura tampoco se piden teselas
  const extension = capa.extension ?? servicio.extension;
  if (extension) opciones.extent = transformExtent(extension, 'EPSG:4326', 'EPSG:3857');
  return new TileLayer(opciones);
}

function wmtsPlantilla(servicio, capa, atribucion, maxZoom, crossOrigin) {
  const formato = capa.formato ?? servicio.formato ?? 'image/png';
  const estilo = capa.estilo ?? servicio.estilo ?? 'default';
  const matriz = capa.matriz ?? servicio.matriz ?? 'GoogleMapsCompatible';
  const sep = servicio.url.includes('?') ? '&' : '?';
  return new XYZ({
    url:
      `${servicio.url}${sep}service=WMTS&request=GetTile&version=1.0.0` +
      `&layer=${encodeURIComponent(capa.id)}&style=${encodeURIComponent(estilo)}` +
      `&tilematrixset=${encodeURIComponent(matriz)}&format=${encodeURIComponent(formato)}` +
      `&TileMatrix={z}&TileCol={x}&TileRow={y}`,
    maxZoom,
    attributions: atribucion,
    crossOrigin,
  });
}

function wmtsDesdeCapabilities(servicio, capa, atribucion) {
  const opciones = optionsFromCapabilities(servicio.capabilities, {
    layer: capa.id,
    matrixSet: capa.matriz,
  });
  if (!opciones) throw new Error(`La capa ${capa.id} no está en el GetCapabilities`);
  // El visor se sirve por HTTPS: las URL http:// del GetCapabilities se bloquearían
  opciones.urls = opciones.urls.map((u) => u.replace(/^http:\/\//i, 'https://'));
  return new WMTS({ ...opciones, attributions: atribucion, wrapX: true });
}
