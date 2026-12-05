/**
 * Carga del catálogo de servicios desde public/catalogo/.
 * Índices en memoria: servicios por id y capas por "servicio:capa".
 */

const servicios = new Map();
const proveedores = [];
let inicial = [];
const oyentes = new Set();

/** Proveedor virtual para los servicios añadidos por URL */
const propios = { id: 'propios', nombre: { es: 'Mis servicios', en: 'My services' }, pais: '', servicios: [] };

const base = import.meta.env.BASE_URL;

export async function cargarCatalogo() {
  const indice = await fetch(`${base}catalogo/catalogo.json`).then(comprobar);
  inicial = indice.inicial ?? [];
  const lista = await Promise.all(
    indice.proveedores.map((id) => fetch(`${base}catalogo/proveedores/${id}.json`).then(comprobar)),
  );
  for (const prov of lista) {
    proveedores.push(prov);
    for (const s of prov.servicios) {
      servicios.set(s.id, { ...s, proveedor: prov.id });
    }
  }
}

function comprobar(resp) {
  if (!resp.ok) throw new Error(`HTTP ${resp.status} en ${resp.url}`);
  return resp.json();
}

/** Registra un servicio leído en tiempo de ejecución (añadido por URL). */
export function registrarServicio(def) {
  const existente = propios.servicios.findIndex((s) => s.id === def.id);
  if (existente >= 0) propios.servicios.splice(existente, 1, def);
  else propios.servicios.push(def);
  if (!proveedores.includes(propios)) proveedores.push(propios);
  servicios.set(def.id, { ...def, proveedor: propios.id });
  oyentes.forEach((fn) => fn());
  return def.id;
}

export function alCambiarCatalogo(fn) {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
}

export function getProveedores() {
  return proveedores;
}

export function getServicio(id) {
  return servicios.get(id);
}

export function getDefinicionCapa(servicioId, capaId) {
  const s = servicios.get(servicioId);
  if (!s) return null;
  const capa = s.capas.find((c) => c.id === capaId);
  return capa ? { servicio: s, capa } : null;
}

export function getCapasIniciales() {
  return inicial;
}

/** Todas las capas del catálogo, con su categoría efectiva. */
export function listarCapas() {
  const res = [];
  for (const prov of proveedores) {
    for (const s of prov.servicios) {
      for (const c of s.capas) {
        res.push({ proveedor: prov, servicio: s, capa: c, categoria: c.categoria ?? s.categoria });
      }
    }
  }
  return res;
}
