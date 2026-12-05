import { t, tx, alCambiarIdioma } from '../i18n/i18n.js';
import { getEstado, suscribir, anadirCapa, actualizarCapa } from '../estado/store.js';
import { getServicio, getDefinicionCapa } from '../catalogo/catalogo.js';
import { toLonLat } from 'ol/proj.js';

/**
 * Línea de tiempo: una barra con un deslizador de fechas que cambia, sobre una
 * única capa, la ortofoto o el vuelo histórico que se ve (de 1929 a hoy).
 * La capa controlada es la entrada del estado marcada con `linea: true`;
 * si no existe, se crea encima de todas al mover el deslizador.
 */
const INTERVALO_REPRODUCCION = 2500;

export async function crearLineaTiempo(contenedorMapa, botonAbrir, mapa) {
  const base = import.meta.env.BASE_URL;
  let pasos = [];
  try {
    pasos = (await (await fetch(`${base}catalogo/linea-tiempo.json`)).json()).pasos;
  } catch {
    botonAbrir.hidden = true;
    return;
  }

  const barra = document.createElement('div');
  barra.className = 'linea-tiempo';
  barra.hidden = true;
  barra.innerHTML = `
    <div class="lt-cabecera">
      <span class="lt-fecha"></span>
      <span class="lt-titulo"></span>
      <button type="button" class="quitar lt-cerrar">×</button>
    </div>
    <div class="lt-controles">
      <button type="button" class="lt-boton lt-anterior">◀</button>
      <button type="button" class="lt-boton lt-reproducir">▶</button>
      <button type="button" class="lt-boton lt-siguiente">▶|</button>
      <div class="lt-pista">
        <input type="range" class="lt-rango" min="0" step="1" />
        <div class="lt-cobertura" aria-hidden="true"></div>
        <div class="lt-marcas"></div>
      </div>
    </div>`;
  contenedorMapa.append(barra);

  const $ = (sel) => barra.querySelector(sel);
  const rango = $('.lt-rango');
  rango.max = String(pasos.length - 1);
  let reproduciendo = null;
  // Posición de partida: el vuelo Americano de 1956, el más conocido
  let ultimo = Math.max(0, pasos.findIndex((p) => p.etiqueta === '1956-1957'));

  // Marcas de fecha bajo el deslizador, con separación mínima para que no se pisen
  const marcas = $('.lt-marcas');
  let ultimaMarca = -1;
  pasos.forEach((p, i) => {
    const pos = i / (pasos.length - 1);
    const anio = parseInt(p.etiqueta, 10);
    const esUltimo = i === pasos.length - 1;
    if (!esUltimo && (!anio || (ultimaMarca >= 0 && pos - ultimaMarca < 0.11))) return;
    if (esUltimo && pos - ultimaMarca < 0.06) marcas.lastChild?.remove();
    const m = document.createElement('span');
    m.dataset.clave = esUltimo ? 'lt.hoy' : '';
    m.textContent = esUltimo ? t('lt.hoy') : String(anio);
    m.style.left = `${pos * 100}%`;
    marcas.append(m);
    ultimaMarca = pos;
  });

  // Franja de cobertura: verde = hay imagen en el centro de la vista, gris = no
  const franja = $('.lt-cobertura');
  pasos.forEach(() => franja.append(document.createElement('span')));
  let cobertura = pasos.map(() => null); // null = sin comprobar
  let comprobacion = 0;

  /**
   * Capa que se usa para una fecha en la zona que se está viendo: el vuelo autonómico
   * si el centro de la vista cae dentro de su cobertura (suele ser de más calidad),
   * y si no, el nacional. Las fechas solo regionales no tienen fuente fuera de su región.
   */
  function fuentePara(paso) {
    const [lon, lat] = toLonLat(mapa.getView().getCenter());
    for (const r of paso.regionales || []) {
      const ext = getServicio(r.servicio)?.extension;
      if (ext && lon >= ext[0] && lon <= ext[2] && lat >= ext[1] && lat <= ext[3]) return { ...r, regional: true };
    }
    return paso.servicio ? { servicio: paso.servicio, capa: paso.capa, regional: false } : null;
  }

  function coincide(paso, c) {
    return (paso.servicio === c.servicio && paso.capa === c.capa)
      || (paso.regionales || []).some((r) => r.servicio === c.servicio && r.capa === c.capa);
  }

  function capaLinea() {
    return getEstado().capas.find((c) => c.linea);
  }

  function indiceActual() {
    const c = capaLinea();
    if (!c) return ultimo;
    // Si varias fechas comparten capa, se respeta la última elegida
    if (coincide(pasos[ultimo], c)) return ultimo;
    const i = pasos.findIndex((p) => coincide(p, c));
    if (i >= 0) ultimo = i;
    return ultimo;
  }

  function irA(i) {
    const indice = Math.max(0, Math.min(pasos.length - 1, i));
    ultimo = indice;
    const fuente = fuentePara(pasos[indice]);
    const c = capaLinea();
    if (fuente) {
      if (c) {
        if (c.servicio !== fuente.servicio || c.capa !== fuente.capa) {
          actualizarCapa(c.uid, { servicio: fuente.servicio, capa: fuente.capa, visible: true });
        }
      } else {
        anadirCapa(fuente.servicio, fuente.capa, { linea: true });
      }
    }
    pintar();
  }

  function pintar() {
    const i = indiceActual();
    rango.value = String(i);
    const paso = pasos[i];
    $('.lt-fecha').textContent = paso.etiqueta === 'Actual' ? t('lt.hoy') : paso.etiqueta;
    const fuente = fuentePara(paso);
    const def = fuente && getDefinicionCapa(fuente.servicio, fuente.capa);
    const titulo = fuente?.regional && def ? tx(def.capa.titulo) : tx(paso.titulo);
    $('.lt-titulo').textContent = cobertura[i] === false || !fuente ? `${titulo} · ${t('lt.sinCobertura')}` : titulo;
    barra.classList.toggle('sin-cobertura', cobertura[i] === false);
    marcas.querySelectorAll('[data-clave="lt.hoy"]').forEach((m) => { m.textContent = t('lt.hoy'); });
    rango.setAttribute('aria-valuetext', `${paso.etiqueta} · ${tx(paso.titulo)}`);
    $('.lt-reproducir').textContent = reproduciendo ? '❚❚' : '▶';
    $('.lt-reproducir').title = t(reproduciendo ? 'lt.pausa' : 'lt.reproducir');
    $('.lt-anterior').title = t('lt.anterior');
    $('.lt-siguiente').title = t('lt.siguiente');
    $('.lt-cerrar').title = t('lt.cerrar');
    rango.setAttribute('aria-label', t('lt.titulo'));
    botonAbrir.title = t('lt.titulo');
    botonAbrir.setAttribute('aria-pressed', String(!barra.hidden));
  }

  /** Siguiente fecha con cobertura conocida en la dirección dada (o la misma si no hay). */
  function siguienteDisponible(desde, dir) {
    for (let i = desde + dir; i >= 0 && i < pasos.length; i += dir) {
      if (cobertura[i] !== false) return i;
    }
    return Math.max(0, Math.min(pasos.length - 1, desde));
  }

  /**
   * Comprueba, con una imagen diminuta (8×8 px) por fecha, qué vuelos tienen
   * imagen en el centro de la vista. Los servicios del IGN permiten CORS, así que
   * se puede leer si la imagen es transparente.
   */
  async function comprobarCobertura() {
    const id = ++comprobacion;
    const vista = mapa.getView();
    const [x, y] = vista.getCenter();
    const r = vista.getResolution() * 4;
    cobertura = pasos.map(() => null);
    pintarCobertura();
    await Promise.all(pasos.map(async (paso, i) => {
      const fuente = fuentePara(paso);
      const servicio = fuente && getServicio(fuente.servicio);
      let hay = Boolean(fuente);
      if (servicio?.tipo === 'WMS') {
        const params = new URLSearchParams({
          service: 'WMS', version: '1.3.0', request: 'GetMap', layers: fuente.capa, styles: '',
          crs: servicio.proyeccion ?? 'EPSG:3857', bbox: [x - r, y - r, x + r, y + r].join(','), width: '8', height: '8',
          format: 'image/png', transparent: 'true',
        });
        hay = await tieneImagen(`${servicio.url}?${params}`);
      }
      if (id !== comprobacion) return;
      cobertura[i] = hay;
      pintarCobertura();
    }));
  }

  function pintarCobertura() {
    [...franja.children].forEach((sp, i) => {
      sp.className = cobertura[i] === null ? 'pendiente' : cobertura[i] ? 'si' : 'no';
    });
    const i = indiceActual();
    barra.classList.toggle('sin-cobertura', cobertura[i] === false);
  }

  let temporizadorCobertura;
  mapa.on('moveend', () => {
    if (barra.hidden) return;
    clearTimeout(temporizadorCobertura);
    temporizadorCobertura = setTimeout(() => {
      const c = capaLinea();
      const f = fuentePara(pasos[indiceActual()]);
      if (c && f && (c.servicio !== f.servicio || c.capa !== f.capa)) irA(indiceActual());
      comprobarCobertura();
    }, 400);
  });

  function parar() {
    clearInterval(reproduciendo);
    reproduciendo = null;
    pintar();
  }

  function abrir() {
    barra.hidden = false;
    comprobarCobertura();
    if (!capaLinea()) irA(indiceActual());
    pintar();
  }

  function cerrar() {
    parar();
    barra.hidden = true;
    pintar();
  }

  rango.addEventListener('input', () => irA(Number(rango.value)));
  $('.lt-anterior').addEventListener('click', () => { parar(); irA(siguienteDisponible(indiceActual(), -1)); });
  $('.lt-siguiente').addEventListener('click', () => { parar(); irA(siguienteDisponible(indiceActual(), 1)); });
  $('.lt-reproducir').addEventListener('click', () => {
    if (reproduciendo) { parar(); return; }
    if (siguienteDisponible(indiceActual(), 1) === indiceActual()) irA(siguienteDisponible(-1, 1));
    reproduciendo = setInterval(() => {
      const i = indiceActual();
      const s = siguienteDisponible(i, 1);
      if (s === i) parar(); else irA(s);
    }, INTERVALO_REPRODUCCION);
    pintar();
  });
  $('.lt-cerrar').addEventListener('click', cerrar);
  botonAbrir.addEventListener('click', () => (barra.hidden ? abrir() : cerrar()));

  // Si el usuario quita la capa de la línea de tiempo desde el panel, se cierra la barra
  suscribir((_e, cambio = {}) => {
    if (cambio.soloOpacidad || cambio.soloCortinilla || barra.hidden) return;
    if (!capaLinea()) cerrar(); else pintar();
  });
  alCambiarIdioma(pintar);
  pintar();
}

function tieneImagen(url) {
  return new Promise((resolver) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const fin = setTimeout(() => resolver(true), 8000); // ante la duda, se considera disponible
    img.onload = () => {
      clearTimeout(fin);
      try {
        const c = document.createElement('canvas');
        c.width = 8; c.height = 8;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, 8, 8);
        const datos = ctx.getImageData(0, 0, 8, 8).data;
        for (let k = 3; k < datos.length; k += 4) if (datos[k] > 0) { resolver(true); return; }
        resolver(false);
      } catch {
        resolver(true);
      }
    };
    img.onerror = () => { clearTimeout(fin); resolver(true); };
    img.src = url;
  });
}
