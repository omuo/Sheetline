import { t, tx, alCambiarIdioma } from '../i18n/i18n.js';
import { listarCapas, registrarServicio, alCambiarCatalogo } from '../catalogo/catalogo.js';
import { leerServicio, ErrorServicio } from '../catalogo/capabilities.js';
import { suscribir, anadirCapa, estaEnMapa } from '../estado/store.js';

const ORDEN_CATEGORIAS = [
  'propios', 'mapa-base', 'topografico', 'ortofoto', 'satelite', 'historico', 'elevaciones', 'limites', 'tematico',
];

/** Explorador del catálogo agrupado por categorías, con filtro y alta de servicios por URL. */
export function crearPanelCatalogo(contenedor) {
  contenedor.innerHTML = '';

  // --- Añadir servicio por URL ---
  const bloqueUrl = document.createElement('details');
  bloqueUrl.className = 'bloque-url';
  const sumUrl = document.createElement('summary');
  const formUrl = document.createElement('form');
  const inputUrl = document.createElement('input');
  inputUrl.type = 'url';
  inputUrl.required = true;
  inputUrl.spellcheck = false;
  const botonUrl = document.createElement('button');
  botonUrl.type = 'submit';
  const estadoUrl = document.createElement('p');
  estadoUrl.className = 'estado-url';
  estadoUrl.setAttribute('role', 'status');
  formUrl.append(inputUrl, botonUrl);
  bloqueUrl.append(sumUrl, formUrl, estadoUrl);

  // --- Filtro y grupos ---
  const filtro = document.createElement('input');
  filtro.type = 'search';
  filtro.className = 'filtro';
  const grupos = document.createElement('div');
  contenedor.append(bloqueUrl, filtro, grupos);

  const abiertas = new Set(['mapa-base', 'ortofoto', 'historico']);
  let mensajeUrl = null; // { clave, vars, tipo }

  formUrl.addEventListener('submit', async (e) => {
    e.preventDefault();
    botonUrl.disabled = true;
    mensajeUrl = { clave: 'url.leyendo', tipo: 'info' };
    pintarEstadoUrl();
    try {
      const def = await leerServicio(inputUrl.value);
      const utilizables = def.capas.filter((c) => !c.noSoportada).length;
      if (!utilizables) throw new ErrorServicio('sin-capas');
      abiertas.add('propios');
      filtro.value = '';
      mensajeUrl = { clave: 'url.ok', vars: { n: utilizables, servicio: tx(def.titulo), tipo: def.tipo }, tipo: 'ok' };
      inputUrl.value = '';
      registrarServicio(def);
    } catch (err) {
      console.warn(err);
      const codigo = err instanceof ErrorServicio ? err.codigo : 'no-leido';
      mensajeUrl = { clave: `url.error.${codigo}`, tipo: 'error' };
    } finally {
      botonUrl.disabled = false;
      pintarEstadoUrl();
    }
  });

  function pintarEstadoUrl() {
    estadoUrl.className = `estado-url ${mensajeUrl?.tipo ?? ''}`;
    estadoUrl.textContent = mensajeUrl ? t(mensajeUrl.clave, mensajeUrl.vars) : '';
  }

  function pintar(_estado, cambio = {}) {
    if (cambio.soloOpacidad || cambio.soloCortinilla) return;
    sumUrl.textContent = t('url.titulo');
    inputUrl.placeholder = 'https://…/wms';
    botonUrl.textContent = t('url.leer');
    filtro.placeholder = t('catalogo.buscar');
    pintarEstadoUrl();

    const q = normalizar(filtro.value);
    const porCategoria = new Map();
    for (const item of listarCapas()) {
      const titulo = tx(item.capa.titulo);
      if (q && !normalizar(`${titulo} ${item.capa.id} ${tx(item.proveedor.nombre)}`).includes(q)) continue;
      if (!porCategoria.has(item.categoria)) porCategoria.set(item.categoria, []);
      porCategoria.get(item.categoria).push(item);
    }

    grupos.innerHTML = '';
    const cats = [...porCategoria.keys()].sort(
      (a, b) => ORDEN_CATEGORIAS.indexOf(a) - ORDEN_CATEGORIAS.indexOf(b),
    );
    for (const cat of cats) {
      const det = document.createElement('details');
      det.className = 'grupo';
      det.open = Boolean(q) || abiertas.has(cat);
      det.addEventListener('toggle', () => {
        if (q) return;
        if (det.open) abiertas.add(cat); else abiertas.delete(cat);
      });

      const items = porCategoria.get(cat);
      const sum = document.createElement('summary');
      sum.textContent = `${t(`categoria.${cat}`)} (${items.length})`;
      det.append(sum);

      const ul = document.createElement('ul');
      for (const { proveedor, servicio, capa } of items) ul.append(itemCapa(proveedor, servicio, capa));
      det.append(ul);
      grupos.append(det);
    }
  }

  function itemCapa(proveedor, servicio, capa) {
    const li = document.createElement('li');
    li.className = 'item-catalogo';
    const nombre = document.createElement('span');
    nombre.textContent = tx(capa.titulo);
    nombre.title = [tx(capa.titulo), capa.resumen, `${servicio.tipo} · ${servicio.url}`, capa.id]
      .filter(Boolean).join('\n');
    const etiqueta = document.createElement('span');
    etiqueta.className = 'etiqueta';
    etiqueta.textContent = [proveedor.pais, servicio.tipo].filter(Boolean).join(' · ');
    const btn = document.createElement('button');
    btn.type = 'button';
    if (capa.noSoportada) {
      li.classList.add('no-soportada');
      btn.textContent = '–';
      btn.disabled = true;
      btn.title = t('url.noSoportada');
    } else {
      const yaEsta = estaEnMapa(servicio.id, capa.id);
      btn.textContent = yaEsta ? '✓' : '+';
      btn.disabled = yaEsta;
      btn.title = yaEsta ? t('catalogo.anadida') : t('catalogo.anadir');
      btn.addEventListener('click', () => anadirCapa(servicio.id, capa.id));
    }
    li.append(nombre, etiqueta, btn);
    return li;
  }

  filtro.addEventListener('input', () => pintar());
  suscribir(pintar);
  alCambiarCatalogo(() => pintar());
  alCambiarIdioma(() => pintar());
  pintar();
}

function normalizar(s) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}
