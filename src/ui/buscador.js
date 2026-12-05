import WKT from 'ol/format/WKT.js';
import GeoJSON from 'ol/format/GeoJSON.js';
import { fromLonLat, transformExtent } from 'ol/proj.js';
import { t, alCambiarIdioma } from '../i18n/i18n.js';

/**
 * Buscador de lugares con dos fuentes del IGN que se consultan a la vez:
 * - CartoCiudad: municipios, poblaciones, calles, portales y códigos postales (rápido).
 * - Nomenclátor Geográfico (NGBE, API OGC del IGN): picos, sierras, ríos, parajes,
 *   embalses… (más lento, sus resultados se añaden al llegar).
 */
const CARTOCIUDAD = 'https://www.cartociudad.es/geocoder/api/geocoder';
const NGBE = 'https://api-features.ign.es/collections/namedplace/items';
const POR_FUENTE = 7;

export function crearBuscador(contenedor, mapa) {
  const caja = document.createElement('div');
  caja.className = 'buscador';
  const input = document.createElement('input');
  input.type = 'search';
  input.autocomplete = 'off';
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-autocomplete', 'list');
  const lista = document.createElement('ul');
  lista.className = 'sugerencias';
  lista.setAttribute('role', 'listbox');
  lista.hidden = true;
  const lupa = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  lupa.setAttribute('viewBox', '0 0 24 24');
  lupa.setAttribute('class', 'lupa');
  lupa.setAttribute('aria-hidden', 'true');
  lupa.innerHTML = '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>';
  caja.append(lupa, input, lista);
  contenedor.append(caja);

  // Resultados por fuente: null = pendiente, [] = sin resultados, 'error'
  let resultados = { cc: null, ngbe: null };
  let opciones = []; // elementos seleccionables en el orden mostrado
  let activo = -1;
  let temporizador;
  let peticion = 0;

  const traducir = () => {
    input.placeholder = t('buscar.placeholder');
    input.setAttribute('aria-label', t('buscar.placeholder'));
    if (!lista.hidden) pintar();
  };
  traducir();
  alCambiarIdioma(traducir);

  input.addEventListener('input', () => {
    clearTimeout(temporizador);
    const q = input.value.trim();
    if (q.length < 3) { peticion++; cerrar(); return; }
    temporizador = setTimeout(() => buscar(q), 300);
  });

  input.addEventListener('keydown', (e) => {
    if (lista.hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); marcar(Math.min(activo + 1, opciones.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(Math.max(activo - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); elegir(opciones[Math.max(activo, 0)]?.item); }
    else if (e.key === 'Escape') cerrar();
  });

  input.addEventListener('blur', () => setTimeout(cerrar, 150));

  function buscar(q) {
    const id = ++peticion;
    resultados = { cc: null, ngbe: null };
    pintar();
    buscarCartoCiudad(q)
      .then((r) => { if (id === peticion) { resultados.cc = r; pintar(); } })
      .catch(() => { if (id === peticion) { resultados.cc = 'error'; pintar(); } });
    buscarNomenclator(q)
      .then((r) => { if (id === peticion) { resultados.ngbe = r; pintar(); } })
      .catch(() => { if (id === peticion) { resultados.ngbe = 'error'; pintar(); } });
  }

  function pintar() {
    lista.innerHTML = '';
    opciones = [];
    activo = -1;
    grupo('cc', t('buscar.grupo.direcciones'));
    grupo('ngbe', t('buscar.grupo.toponimos'));
    lista.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function grupo(fuente, titulo) {
    const r = resultados[fuente];
    const cab = document.createElement('li');
    cab.className = 'cabecera-grupo';
    cab.setAttribute('role', 'presentation');
    cab.textContent = titulo;
    lista.append(cab);

    if (r === null || r === 'error' || !r.length) {
      const li = document.createElement('li');
      li.className = 'sin-resultados';
      li.setAttribute('role', 'presentation');
      li.textContent = t(r === null ? 'buscar.buscando' : r === 'error' ? 'buscar.error' : 'buscar.sinResultados');
      lista.append(li);
      return;
    }

    for (const item of r) {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      const principal = document.createElement('span');
      principal.textContent = item.titulo;
      const secundario = document.createElement('small');
      secundario.textContent = item.detalle;
      li.append(principal, secundario);
      const indice = opciones.length;
      li.addEventListener('mousedown', (e) => { e.preventDefault(); elegir(item); });
      li.addEventListener('mousemove', () => marcar(indice));
      opciones.push({ li, item });
      lista.append(li);
    }
  }

  function marcar(i) {
    activo = i;
    opciones.forEach((o, j) => o.li.classList.toggle('activa', j === i));
    opciones[i]?.li.scrollIntoView({ block: 'nearest' });
  }

  function cerrar() {
    lista.hidden = true;
    input.setAttribute('aria-expanded', 'false');
  }

  async function elegir(item) {
    if (!item) return;
    cerrar();
    input.value = item.titulo;
    if (item.fuente === 'ngbe') {
      irAGeometria(item.geometria);
      return;
    }
    const c = item.datos;
    try {
      const params = new URLSearchParams({ q: c.address, type: c.type, id: c.id });
      if (c.portalNumber) params.set('portal', c.portalNumber);
      const r = await (await fetch(`${CARTOCIUDAD}/find?${params}`)).json();
      irACartoCiudad(r);
    } catch {
      irACartoCiudad(c);
    }
  }

  function encuadrar(geom) {
    const vista = mapa.getView();
    const ext = geom.getExtent();
    if (ext[0] === ext[2] && ext[1] === ext[3]) {
      vista.animate({ center: [ext[0], ext[1]], zoom: 15, duration: 600 });
    } else {
      vista.fit(ext, { padding: [40, 40, 40, 40], maxZoom: 16, duration: 600 });
    }
  }

  function irAGeometria(geojson) {
    try {
      encuadrar(new GeoJSON().readGeometry(geojson, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' }));
    } catch { /* geometría no válida */ }
  }

  function irACartoCiudad(r) {
    const vista = mapa.getView();
    if (r.geom && typeof r.geom === 'string') {
      try {
        encuadrar(new WKT().readGeometry(r.geom, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' }));
        return;
      } catch { /* sigue con lat/lng */ }
    }
    if (r.lat && r.lng) {
      vista.animate({ center: fromLonLat([r.lng, r.lat]), zoom: 17, duration: 600 });
    } else if (r.extension) {
      vista.fit(transformExtent(r.extension, 'EPSG:4326', 'EPSG:3857'), { duration: 600 });
    }
  }
}

async function buscarCartoCiudad(q) {
  const resp = await fetch(`${CARTOCIUDAD}/candidates?${new URLSearchParams({ q, limit: String(POR_FUENTE) })}`);
  const datos = await resp.json();
  return (Array.isArray(datos) ? datos : []).map((c) => {
    const tipo = t(`buscar.tipo.${c.type}`);
    return {
      fuente: 'cc',
      titulo: c.address,
      detalle: [tipo.startsWith('buscar.tipo.') ? c.type : tipo, c.muni, c.province].filter(Boolean).join(' · '),
      datos: c,
    };
  });
}

/**
 * Nomenclátor: primero los nombres que empiezan por el texto y después los que
 * lo contienen como palabra ("gredos" → "Sierra de Gredos"). Se quitan duplicados
 * (mismo nombre a menos de ~1 km, p. ej. el pico y su vértice geodésico).
 */
async function buscarNomenclator(q) {
  const limpio = q.replace(/[%_'\\]/g, ' ').replace(/\s+/g, ' ').trim();
  if (limpio.length < 3) return [];
  const consulta = (patron) => {
    const params = new URLSearchParams({
      f: 'json',
      limit: String(POR_FUENTE),
      'filter-lang': 'cql-text',
      filter: `etiqueta ILIKE '${patron}'`,
    });
    return fetch(`${NGBE}?${params}`).then((r) => (r.ok ? r.json() : { features: [] }));
  };
  const [empieza, contiene] = await Promise.all([consulta(`${limpio}%`), consulta(`% ${limpio}%`)]);
  const vistos = [];
  const res = [];
  for (const f of [...(empieza.features || []), ...(contiene.features || [])]) {
    const p = f.properties || {};
    if (!p.etiqueta || !f.geometry) continue;
    const centro = centroAprox(f.geometry);
    const duplicado = vistos.some((v) => v.nombre === p.etiqueta && centro && v.centro
      && Math.abs(v.centro[0] - centro[0]) < 0.01 && Math.abs(v.centro[1] - centro[1]) < 0.01);
    if (duplicado) continue;
    vistos.push({ nombre: p.etiqueta, centro });
    res.push({
      fuente: 'ngbe',
      titulo: p.etiqueta,
      detalle: [p.tipo, centro ? `${centro[1].toFixed(3)}, ${centro[0].toFixed(3)}` : null].filter(Boolean).join(' · '),
      geometria: f.geometry,
    });
    if (res.length >= POR_FUENTE) break;
  }
  return res;
}

function centroAprox(geom) {
  let c = geom.coordinates;
  while (Array.isArray(c) && Array.isArray(c[0])) c = c[0];
  return Array.isArray(c) && typeof c[0] === 'number' ? c : null;
}
