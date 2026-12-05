import es from './es.json';
import en from './en.json';

const textos = { es, en };
const CLAVE = 'visor-gis.idioma';
const oyentes = new Set();

function idiomaInicial() {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado && textos[guardado]) return guardado;
  } catch { /* localStorage no disponible */ }
  return (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
}

let idioma = idiomaInicial();

export const idiomas = Object.keys(textos);

export function getIdioma() {
  return idioma;
}

export function setIdioma(nuevo) {
  if (!textos[nuevo] || nuevo === idioma) return;
  idioma = nuevo;
  try { localStorage.setItem(CLAVE, nuevo); } catch { /* sin persistencia */ }
  document.documentElement.lang = nuevo;
  oyentes.forEach((fn) => fn(nuevo));
}

export function alCambiarIdioma(fn) {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
}

/** Traduce una clave de la interfaz, con sustitución de {variables}. */
export function t(clave, vars = {}) {
  const texto = textos[idioma][clave] ?? textos.es[clave] ?? clave;
  return texto.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

/** Elige el texto de un objeto {es, en} del catálogo. */
export function tx(obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj[idioma] ?? obj.es ?? Object.values(obj)[0];
}
