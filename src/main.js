import 'ol/ol.css';
import '@fontsource/barlow-semi-condensed/400.css';
import '@fontsource/barlow-semi-condensed/500.css';
import '@fontsource/barlow-semi-condensed/600.css';
import './estilos/base.css';

import { t, idiomas, getIdioma, setIdioma, alCambiarIdioma } from './i18n/i18n.js';
import { cargarCatalogo, getCapasIniciales } from './catalogo/catalogo.js';
import { suscribir, reemplazarCapas } from './estado/store.js';
import { aplicar, capturar, leerSesion, guardarSesionLuego } from './estado/colecciones.js';
import { deFragmento, escribirFragmento } from './estado/url.js';
import { crearMapa, alMoverMapa } from './mapa/mapa.js';
import { crearPanelCapas } from './ui/panel-capas.js';
import { crearPanelCatalogo } from './ui/panel-catalogo.js';
import { crearPanelColecciones } from './ui/panel-colecciones.js';
import { crearPanelInfo } from './ui/panel-info.js';
import { crearBuscador } from './ui/buscador.js';
import { crearLineaTiempo } from './ui/linea-tiempo.js';
import { exportarPNG } from './mapa/exportar.js';
import { iniciarMedicion } from './mapa/medir.js';

const $ = (sel) => document.querySelector(sel);

function montarCabecera() {
  // Selector de idioma como dos botones (ES / EN)
  const caja = $('.idiomas');
  caja.innerHTML = idiomas.map((i) => `<button type="button" data-idioma="${i}">${i.toUpperCase()}</button>`).join('');
  const marcar = () => caja.querySelectorAll('button').forEach((b) => {
    const activo = b.dataset.idioma === getIdioma();
    b.classList.toggle('activo', activo);
    b.setAttribute('aria-pressed', String(activo));
  });
  caja.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-idioma]');
    if (b) setIdioma(b.dataset.idioma);
  });
  marcar();
  alCambiarIdioma(marcar);
}

function montarPestanas() {
  const botones = document.querySelectorAll('.pestanas button');
  const mostrar = (id) => {
    botones.forEach((b) => b.classList.toggle('activa', b.dataset.panel === id));
    document.querySelectorAll('.panel').forEach((p) => { p.hidden = p.id !== id; });
  };
  botones.forEach((b) => b.addEventListener('click', () => mostrar(b.dataset.panel)));
  return mostrar;
}

/** Mensaje breve flotante. */
let temporizadorAviso;
function avisar(texto, tipo = 'ok') {
  const caja = $('#aviso');
  caja.textContent = texto;
  caja.className = `aviso-flotante ${tipo}`;
  caja.hidden = false;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => { caja.hidden = true; }, tipo === 'error' ? 7000 : 3500);
}

function montarExportar(mapa) {
  const boton = $('#exportar-png');
  const traducir = () => { boton.title = t('png.titulo'); };
  traducir();
  alCambiarIdioma(traducir);
  boton.addEventListener('click', async () => {
    boton.disabled = true;
    avisar(t('png.generando'), 'info');
    try {
      await exportarPNG(mapa, { titulo: t('app.titulo') });
      avisar(t('png.ok'));
    } catch (err) {
      avisar(t(err.message === 'cors' ? 'png.error.cors' : 'png.error.otro'), 'error');
    } finally {
      boton.disabled = false;
    }
  });
}

const CLAVE_LATERAL = 'sheetline.lateralOculto';

/** Botón ☰: oculta o muestra el panel lateral para ver solo el mapa. */
function montarAlternarLateral(mapa) {
  const boton = $('#alternar-lateral');
  const aplicar = (oculto) => {
    document.body.classList.toggle('lateral-oculto', oculto);
    boton.setAttribute('aria-expanded', String(!oculto));
    boton.title = t(oculto ? 'lateral.mostrar' : 'lateral.ocultar');
    mapa.updateSize();
    try { localStorage.setItem(CLAVE_LATERAL, oculto ? '1' : ''); } catch { /* sin persistencia */ }
  };
  let inicial = false;
  try { inicial = localStorage.getItem(CLAVE_LATERAL) === '1'; } catch { /* nada */ }
  aplicar(inicial);
  boton.addEventListener('click', () => aplicar(!document.body.classList.contains('lateral-oculto')));
  alCambiarIdioma(() => aplicar(document.body.classList.contains('lateral-oculto')));
}

function traducirEstaticos() {
  document.documentElement.lang = getIdioma();
  document.title = `${t('app.titulo')} · ${t('app.lema')}`;
  $('#titulo').textContent = t('app.titulo');
  document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n); });
  $('#enlace-codigo').title = t('cabecera.codigo');
  $('#enlace-codigo').setAttribute('aria-label', t('cabecera.codigo'));
  $('.version').title = t('cabecera.version');
}

/**
 * Estado inicial, por orden de prioridad:
 * 1. Enlace compartido (fragmento de la URL)
 * 2. Última sesión guardada en este navegador
 * 3. Capas iniciales del catálogo
 */
async function restaurarEstado() {
  const candidatos = [deFragmento(location.hash), leerSesion()].filter(Boolean);
  for (const col of candidatos) {
    try {
      await aplicar(col);
      return;
    } catch (err) {
      console.warn('Estado guardado no válido, se ignora', err);
    }
  }
  reemplazarCapas(getCapasIniciales());
}

/** Mantiene sincronizados la URL y la sesión guardada con lo que se ve. */
function persistirCambios() {
  const guardar = () => {
    escribirFragmento(capturar());
    guardarSesionLuego();
  };
  suscribir(guardar);
  alMoverMapa(guardar);
  guardar();
}

async function iniciar() {
  montarCabecera();
  const mostrarPanel = montarPestanas();
  traducirEstaticos();
  alCambiarIdioma(traducirEstaticos);

  const mapa = crearMapa('mapa');
  crearPanelInfo(mapa, $('#mapa'));
  iniciarMedicion(mapa, $('#mapa'));
  montarAlternarLateral(mapa);
  montarExportar(mapa);
  crearBuscador($('#hueco-buscador'), mapa);

  try {
    await cargarCatalogo();
  } catch (err) {
    console.error(err);
    $('#panel-capas').textContent = t('catalogo.error');
    return;
  }

  crearPanelCapas($('#panel-capas'));
  crearPanelCatalogo($('#panel-catalogo'));
  crearPanelColecciones($('#panel-colecciones'), () => mostrarPanel('panel-capas'));
  mostrarPanel('panel-capas');

  await restaurarEstado();
  persistirCambios();
  crearLineaTiempo($('#mapa'), $('#abrir-linea'), mapa);

  // Si se pega otro enlace del visor en la misma pestaña
  window.addEventListener('hashchange', () => {
    const col = deFragmento(location.hash);
    if (col) aplicar(col).catch((err) => console.warn(err));
  });
}

iniciar();
