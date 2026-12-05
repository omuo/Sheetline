/**
 * Carga del catálogo de servicios desde public/catalogo/.
 * Índices en memoria: servicios por id y capas por "servicio:capa".
 */

const servicios = new Map();
const proveedores = [];
let inicial = [];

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
