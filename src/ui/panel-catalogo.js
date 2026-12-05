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

  const abiertas = new Set(['pais:ES', 'ES:mapa-base', 'ES:ortofoto', 'ES:historico', 'pais:propios', 'propios:propios']);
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
      abiertas.add('pais:propios');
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
    // Primer nivel: país (o «Mis servicios» / «Mundial»); segundo nivel: tipo de capa
    const porPais = new Map();
    for (const item of listarCapas()) {
      const titulo = tx(item.capa.titulo);
      if (q && !normalizar(`${titulo} ${item.capa.id} ${tx(item.proveedor.nombre)}`).includes(q)) continue;
      const pais = item.proveedor.id === 'propios' ? 'propios' : (item.proveedor.pais || 'GLOBAL');
      if (!porPais.has(pais)) porPais.set(pais, new Map());
      const cats = porPais.get(pais);
      if (!cats.has(item.categoria)) cats.set(item.categoria, []);
      cats.get(item.categoria).push(item);
    }

    grupos.innerHTML = '';
    const paises = [...porPais.keys()].sort((a, b) => ordenPais(a) - ordenPais(b));
    for (const pais of paises) {
      const cats = porPais.get(pais);
      const total = [...cats.values()].reduce((n, l) => n + l.length, 0);
      const detPais = desplegable(`pais:${pais}`, `${banderaPais(pais)} ${t(`pais.${pais}`)} (${total})`, 'grupo-pais', q);
      const claves = [...cats.keys()].sort((a, b) => ORDEN_CATEGORIAS.indexOf(a) - ORDEN_CATEGORIAS.indexOf(b));
      for (const cat of claves) {
        const items = cats.get(cat);
        // Si un país solo tiene una categoría, no hace falta el segundo nivel
        const contenedor = claves.length === 1 ? detPais : (() => {
          const d = desplegable(`${pais}:${cat}`, `${t(`categoria.${cat}`)} (${items.length})`, 'grupo', q);
          detPais.append(d);
          return d;
        })();
        // Tercer nivel por región cuando una categoría mezcla muchas capas de varias regiones
        const regiones = new Map();
        for (const it of items) {
          const r = it.servicio.region ? tx(it.servicio.region) : '';
          if (!regiones.has(r)) regiones.set(r, []);
          regiones.get(r).push(it);
        }
        if (regiones.size > 1 && items.length > UMBRAL_REGIONES) {
          for (const [region, lista] of regiones) {
            const d = desplegable(`${pais}:${cat}:${region}`, `${region || '—'} (${lista.length})`, 'grupo grupo-region', q);
            const ul = document.createElement('ul');
            for (const { proveedor, servicio, capa } of lista) ul.append(itemCapa(proveedor, servicio, capa));
            d.append(ul);
            contenedor.append(d);
          }
        } else {
          const ul = document.createElement('ul');
          for (const { proveedor, servicio, capa } of items) ul.append(itemCapa(proveedor, servicio, capa));
          contenedor.append(ul);
        }
      }
      grupos.append(detPais);
    }
  }

  function desplegable(clave, texto, clase, q) {
    const det = document.createElement('details');
    det.className = clase;
    det.open = Boolean(q) || abiertas.has(clave);
    det.addEventListener('toggle', () => {
      if (q) return;
      if (det.open) abiertas.add(clave); else abiertas.delete(clave);
    });
    const sum = document.createElement('summary');
    sum.textContent = texto;
    det.append(sum);
    return det;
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
    etiqueta.textContent = servicio.tipo;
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

const UMBRAL_REGIONES = 20;

const ORDEN_PAISES = ['propios', 'ES', 'GLOBAL', 'PT', 'FR', 'CH', 'DE', 'AT', 'BE', 'LU', 'NL', 'NO', 'PL', 'CZ', 'US', 'CA', 'BR', 'JP', 'AU'];
function ordenPais(p) {
  const i = ORDEN_PAISES.indexOf(p);
  return i < 0 ? 100 : i;
}

/** Bandera a partir del código ISO de dos letras (indicadores regionales Unicode). */
function banderaPais(p) {
  if (p === 'propios') return '⭐';
  if (p === 'GLOBAL') return '🌍';
  if (!/^[A-Z]{2}$/.test(p)) return '🏳️';
  return String.fromCodePoint(...[...p].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

function normalizar(s) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}
