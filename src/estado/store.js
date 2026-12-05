/**
 * Estado central del visor.
 * capas: array ordenado de abajo (índice 0) a arriba (último).
 * Cada capa activa: { uid, servicio, capa, visible, opacidad }
 */

const oyentes = new Set();
let siguienteUid = 1;

const estado = {
  capas: [],
  /** uid de la capa que se compara con la cortinilla (null = desactivada) */
  cortinilla: null,
  /** posición de la línea de la cortinilla, en fracción del ancho del mapa */
  cortinillaPos: 0.5,
  /** 'cortinilla' (línea deslizante) o 'doble' (dos mapas sincronizados) */
  modoComparar: 'cortinilla',
};

/** cambio: información opcional sobre qué ha cambiado, p. ej. { soloOpacidad: true } */
function emitir(cambio = {}) {
  oyentes.forEach((fn) => fn(estado, cambio));
}

export function getEstado() {
  return estado;
}

export function suscribir(fn) {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
}

export function anadirCapa(servicio, capa, opciones = {}) {
  const nueva = {
    uid: siguienteUid++,
    servicio,
    capa,
    visible: opciones.visible ?? true,
    opacidad: opciones.opacidad ?? 1,
    ...(opciones.linea ? { linea: true } : {}),
  };
  estado.capas.push(nueva);
  emitir();
  return nueva.uid;
}

export function quitarCapa(uid) {
  estado.capas = estado.capas.filter((c) => c.uid !== uid);
  if (estado.cortinilla === uid) estado.cortinilla = null;
  emitir();
}

export function actualizarCapa(uid, cambios) {
  const c = estado.capas.find((x) => x.uid === uid);
  if (!c) return;
  Object.assign(c, cambios);
  const claves = Object.keys(cambios);
  emitir({ uid, soloOpacidad: claves.length === 1 && claves[0] === 'opacidad' });
}

/** Mueve una capa a la posición `destino` del array (0 = abajo del todo). */
export function moverCapa(uid, destino) {
  const i = estado.capas.findIndex((c) => c.uid === uid);
  if (i < 0) return;
  const [c] = estado.capas.splice(i, 1);
  const d = Math.max(0, Math.min(destino, estado.capas.length));
  estado.capas.splice(d, 0, c);
  emitir();
}

/** Sustituye todas las capas de golpe (al abrir una colección o un enlace). */
/** Activa la cortinilla sobre una capa, o la desactiva si ya lo estaba (o con null). */
export function alternarCortinilla(uid) {
  estado.cortinilla = estado.cortinilla === uid ? null : uid;
  emitir();
}

export function setModoComparar(modo) {
  estado.modoComparar = modo === 'doble' ? 'doble' : 'cortinilla';
  emitir();
}

export function setPosicionCortinilla(p) {
  estado.cortinillaPos = Math.min(1, Math.max(0, p));
  emitir({ soloCortinilla: true });
}

/** Sustituye todas las capas; opcionalmente activa la cortinilla sobre la capa de índice `cortinilla.indice`. */
export function reemplazarCapas(lista, cortinilla = null) {
  estado.cortinilla = null;
  estado.capas = lista.map((c) => ({
    uid: siguienteUid++,
    servicio: c.servicio,
    capa: c.capa,
    visible: c.visible ?? true,
    opacidad: c.opacidad ?? 1,
  }));
  if (cortinilla && Number.isInteger(cortinilla.indice) && estado.capas[cortinilla.indice]) {
    estado.cortinilla = estado.capas[cortinilla.indice].uid;
    if (Number.isFinite(cortinilla.posicion)) estado.cortinillaPos = Math.min(1, Math.max(0, cortinilla.posicion));
    estado.modoComparar = cortinilla.modo === 'doble' ? 'doble' : 'cortinilla';
  }
  emitir();
}

export function estaEnMapa(servicio, capa) {
  return estado.capas.some((c) => c.servicio === servicio && c.capa === capa);
}
