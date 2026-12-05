/**
 * Colecciones: instantáneas del visor (vista + capas + servicios propios).
 * - Sesión: se guarda sola en localStorage y se recupera al volver.
 * - Colecciones con nombre: guardadas en localStorage, exportables a JSON.
 */
import { getEstado, reemplazarCapas } from './store.js';
import { getServicio, getDefinicionCapa, registrarServicio } from '../catalogo/catalogo.js';
import { leerServicio } from '../catalogo/capabilities.js';
import { getVista, setVista } from '../mapa/mapa.js';

const CLAVE_SESION = 'sheetline.sesion';
const CLAVE_COLECCIONES = 'sheetline.colecciones';
export const VERSION = 1;
const MAX_CAPAS = 100;
const MAX_SERVICIOS = 30;
export const MAX_BYTES_IMPORTAR = 1024 * 1024;

const oyentes = new Set();

/** Foto del estado actual en formato portable. */
export function capturar(nombre = '') {
  const { capas, cortinilla, cortinillaPos, modoComparar } = getEstado();
  const propios = new Map();
  for (const c of capas) {
    const s = getServicio(c.servicio);
    if (s?.origen === 'url' && !propios.has(s.id)) {
      propios.set(s.id, { id: s.id, tipo: s.tipo, url: s.urlOriginal });
    }
  }
  return {
    version: VERSION,
    nombre,
    fecha: new Date().toISOString(),
    vista: getVista(),
    capas: capas.map(({ servicio, capa, visible, opacidad }) => ({ servicio, capa, visible, opacidad })),
    serviciosPropios: [...propios.values()],
    ...(cortinilla ? {
      cortinilla: {
        indice: capas.findIndex((c) => c.uid === cortinilla),
        posicion: Math.round(cortinillaPos * 1000) / 1000,
        ...(modoComparar === 'doble' ? { modo: 'doble' } : {}),
      },
    } : {}),
  };
}

/**
 * Comprueba y normaliza una colección venida de fuera (archivo, enlace, localStorage).
 * Lanza Error si no es válida.
 */
export function validar(datos) {
  if (!datos || typeof datos !== 'object') throw new Error('formato');
  if (datos.version !== VERSION) throw new Error('version');
  if (!Array.isArray(datos.capas) || datos.capas.length > MAX_CAPAS) throw new Error('capas');
  const texto = (v, max = 300) => typeof v === 'string' && v.length > 0 && v.length <= max;

  const capas = datos.capas
    .filter((c) => c && texto(c.servicio, 100) && texto(c.capa, 200))
    .map((c) => ({
      servicio: c.servicio,
      capa: c.capa,
      visible: c.visible !== false,
      opacidad: Math.max(0, Math.min(1, Number.isFinite(Number(c.opacidad)) ? Number(c.opacidad) : 1)),
    }));

  const servicios = (Array.isArray(datos.serviciosPropios) ? datos.serviciosPropios : [])
    .slice(0, MAX_SERVICIOS)
    .filter((s) => s && texto(s.id, 100) && texto(s.url, 2000) && /^https:\/\//i.test(s.url));

  return {
    version: VERSION,
    nombre: texto(datos.nombre, 120) ? datos.nombre : '',
    fecha: texto(datos.fecha, 40) ? datos.fecha : null,
    vista: datos.vista,
    capas,
    serviciosPropios: servicios.map((s) => ({ id: s.id, tipo: s.tipo, url: s.url })),
    cortinilla: datos.cortinilla && Number.isInteger(datos.cortinilla.indice)
      ? { indice: datos.cortinilla.indice, posicion: Number(datos.cortinilla.posicion), modo: datos.cortinilla.modo === 'doble' ? 'doble' : undefined }
      : null,
  };
}

/**
 * Aplica una colección: vuelve a leer los servicios propios, sustituye las capas
 * y coloca la vista. Devuelve cuántas capas no se han podido cargar.
 */
export async function aplicar(datos) {
  const col = validar(datos);

  // Los servicios añadidos por URL se vuelven a leer de su GetCapabilities
  await Promise.all(col.serviciosPropios.map(async (s) => {
    if (getServicio(s.id)) return;
    try {
      const def = await leerServicio(s.url);
      def.id = s.id; // conserva el id con el que se guardaron las capas
      registrarServicio(def);
    } catch (err) {
      console.warn('No se pudo volver a leer el servicio', s.url, err);
    }
  }));

  // Si se descartan capas, el índice de la cortinilla se recalcula sobre las válidas
  let cortinilla = null;
  const validas = [];
  col.capas.forEach((c, i) => {
    if (!getDefinicionCapa(c.servicio, c.capa)) return;
    if (col.cortinilla?.indice === i) cortinilla = { ...col.cortinilla, indice: validas.length };
    validas.push(c);
  });
  reemplazarCapas(validas, cortinilla);
  setVista(col.vista);
  return { omitidas: col.capas.length - validas.length };
}

// --- Sesión automática ---

let temporizador;
export function guardarSesionLuego() {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => escribir(CLAVE_SESION, capturar()), 500);
}

export function leerSesion() {
  return leer(CLAVE_SESION, null);
}

// --- Colecciones con nombre ---

export function listarColecciones() {
  const lista = leer(CLAVE_COLECCIONES, []);
  return Array.isArray(lista) ? lista : [];
}

export function guardarColeccion(nombre) {
  const lista = listarColecciones().filter((c) => c.nombre !== nombre);
  lista.unshift(capturar(nombre));
  escribir(CLAVE_COLECCIONES, lista);
  oyentes.forEach((fn) => fn());
}

export function borrarColeccion(nombre) {
  escribir(CLAVE_COLECCIONES, listarColecciones().filter((c) => c.nombre !== nombre));
  oyentes.forEach((fn) => fn());
}

export function alCambiarColecciones(fn) {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
}

// --- Exportar / importar ---

export function exportarArchivo(coleccion) {
  const datos = JSON.stringify(coleccion, null, 2);
  const blob = new Blob([datos], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${nombreArchivo(coleccion.nombre || 'sheetline')}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export async function leerArchivo(archivo) {
  if (archivo.size > MAX_BYTES_IMPORTAR) throw new Error('tamano');
  const texto = await archivo.text();
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('formato');
  }
  return validar(datos);
}

function nombreArchivo(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'sheetline';
}

// --- localStorage protegido ---

function leer(clave, porDefecto) {
  try {
    const v = localStorage.getItem(clave);
    return v ? JSON.parse(v) : porDefecto;
  } catch {
    return porDefecto;
  }
}

function escribir(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}
