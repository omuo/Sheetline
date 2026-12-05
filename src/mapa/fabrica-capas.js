import TileLayer from 'ol/layer/Tile.js';
import XYZ from 'ol/source/XYZ.js';
import TileWMS from 'ol/source/TileWMS.js';

/**
 * Convierte la definición del catálogo en una capa de OpenLayers.
 * - WMTS: plantilla KVP sobre la matriz GoogleMapsCompatible (EPSG:3857),
 *   sin descargar el GetCapabilities.
 * - WMS: TileWMS (teselas de 256 px, cacheables por el navegador).
 */
export function crearCapaOL(servicio, capa) {
  const atribucion = servicio.atribucion;
  let source;

  if (servicio.tipo === 'WMTS') {
    const formato = capa.formato ?? servicio.formato ?? 'image/png';
    const estilo = capa.estilo ?? servicio.estilo ?? 'default';
    const matriz = capa.matriz ?? servicio.matriz ?? 'GoogleMapsCompatible';
    const sep = servicio.url.includes('?') ? '&' : '?';
    source = new XYZ({
      url:
        `${servicio.url}${sep}service=WMTS&request=GetTile&version=1.0.0` +
        `&layer=${encodeURIComponent(capa.id)}&style=${encodeURIComponent(estilo)}` +
        `&tilematrixset=${encodeURIComponent(matriz)}&format=${encodeURIComponent(formato)}` +
        `&TileMatrix={z}&TileCol={x}&TileRow={y}`,
      maxZoom: capa.maxZoom ?? servicio.maxZoom ?? 20,
      attributions: atribucion,
    });
  } else if (servicio.tipo === 'WMS') {
    source = new TileWMS({
      url: servicio.url,
      params: {
        LAYERS: capa.id,
        STYLES: capa.estilo ?? '',
        FORMAT: capa.formato ?? servicio.formato ?? 'image/png',
        TRANSPARENT: true,
        VERSION: servicio.version ?? '1.3.0',
      },
      attributions: atribucion,
      transition: 0,
    });
  } else {
    throw new Error(`Tipo de servicio no soportado: ${servicio.tipo}`);
  }

  return new TileLayer({ source, preload: 0 });
}
