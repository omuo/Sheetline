import { t, tx, alCambiarIdioma } from '../i18n/i18n.js';
import { listarCapas } from '../catalogo/catalogo.js';
import { suscribir, anadirCapa, estaEnMapa } from '../estado/store.js';

const ORDEN_CATEGORIAS = [
  'mapa-base', 'topografico', 'ortofoto', 'satelite', 'historico', 'elevaciones', 'limites', 'tematico',
];

/** Explorador del catálogo agrupado por categorías, con filtro de texto. */
export function crearPanelCatalogo(contenedor, alAnadir) {
  contenedor.innerHTML = '';
  const filtro = document.createElement('input');
  filtro.type = 'search';
  filtro.className = 'filtro';
  const grupos = document.createElement('div');
  contenedor.append(filtro, grupos);

  const abiertas = new Set(['mapa-base', 'ortofoto', 'historico']);

  function pintar(_estado, cambio = {}) {
    if (cambio.soloOpacidad) return;
    filtro.placeholder = t('catalogo.buscar');
    const q = normalizar(filtro.value);
    const porCategoria = new Map();
    for (const item of listarCapas()) {
      const titulo = tx(item.capa.titulo);
      if (q && !normalizar(`${titulo} ${item.capa.id}`).includes(q)) continue;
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
      for (const { servicio, capa } of items) {
        const li = document.createElement('li');
        li.className = 'item-catalogo';
        const nombre = document.createElement('span');
        nombre.textContent = tx(capa.titulo);
        nombre.title = `${servicio.tipo} · ${servicio.url}\n${capa.id}`;
        const tipo = document.createElement('span');
        tipo.className = 'etiqueta';
        tipo.textContent = servicio.tipo;
        const btn = document.createElement('button');
        btn.type = 'button';
        const yaEsta = estaEnMapa(servicio.id, capa.id);
        btn.textContent = yaEsta ? '✓' : '+';
        btn.disabled = yaEsta;
        btn.title = yaEsta ? t('catalogo.anadida') : t('catalogo.anadir');
        btn.addEventListener('click', () => {
          anadirCapa(servicio.id, capa.id);
          alAnadir?.();
        });
        li.append(nombre, tipo, btn);
        ul.append(li);
      }
      det.append(ul);
      grupos.append(det);
    }
  }

  filtro.addEventListener('input', () => pintar());
  suscribir(pintar);
  alCambiarIdioma(() => pintar());
  pintar();
}

function normalizar(s) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}
