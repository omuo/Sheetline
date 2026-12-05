import 'ol/ol.css';
import './estilos/base.css';

import Map from 'ol/Map.js';
import View from 'ol/View.js';
import TileLayer from 'ol/layer/Tile.js';
import XYZ from 'ol/source/XYZ.js';
import { fromLonLat } from 'ol/proj.js';
import ScaleLine from 'ol/control/ScaleLine.js';
import { defaults as defaultControls } from 'ol/control/defaults.js';

// Fase 0: un único mapa base (IGN Base, WMTS en GoogleMapsCompatible)
const ignBase = new TileLayer({
  source: new XYZ({
    url:
      'https://www.ign.es/wmts/ign-base?service=WMTS&request=GetTile&version=1.0.0' +
      '&layer=IGNBaseTodo&style=default&tilematrixset=GoogleMapsCompatible' +
      '&format=image/png&TileMatrix={z}&TileCol={x}&TileRow={y}',
    attributions: '© <a href="https://www.ign.es" target="_blank" rel="noopener">Instituto Geográfico Nacional</a>',
    maxZoom: 20,
    crossOrigin: 'anonymous',
  }),
});

new Map({
  target: 'mapa',
  layers: [ignBase],
  controls: defaultControls().extend([new ScaleLine()]),
  view: new View({
    center: fromLonLat([-3.7, 40.3]),
    zoom: 6,
  }),
});
