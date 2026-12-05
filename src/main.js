import 'ol/ol.css';
import './estilos/base.css';

import { t, idiomas, getIdioma, setIdioma, alCambiarIdioma } from './i18n/i18n.js';
import { cargarCatalogo, getCapasIniciales } from './catalogo/catalogo.js';
import { anadirCapa } from './estado/store.js';
import { crearMapa } from './mapa/mapa.js';
import { crearPanelCapas } from './ui/panel-capas.js';
import { crearPanelCatalogo } from './ui/panel-catalogo.js';

const $ = (sel) => document.querySelector(sel);

function montarCabecera() {
  const sel = $('#selector-idioma');
  sel.innerHTML = idiomas.map((i) => `<option value="${i}">${i.toUpperCase()}</option>`).join('');
  sel.value = getIdioma();
  sel.addEventListener('change', () => setIdioma(sel.value));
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

function traducirEstaticos() {
  document.documentElement.lang = getIdioma();
  document.title = t('app.titulo');
  $('#titulo').textContent = t('app.titulo');
  document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n); });
  $('#selector-idioma').title = t('idioma');
}

async function iniciar() {
  montarCabecera();
  const mostrarPanel = montarPestanas();
  traducirEstaticos();
  alCambiarIdioma(traducirEstaticos);

  crearMapa('mapa');

  try {
    await cargarCatalogo();
  } catch (err) {
    console.error(err);
    $('#panel-capas').textContent = t('catalogo.error');
    return;
  }

  getCapasIniciales().forEach((c) => anadirCapa(c.servicio, c.capa));
  crearPanelCapas($('#panel-capas'));
  crearPanelCatalogo($('#panel-catalogo'), () => {});
  mostrarPanel('panel-capas');
}

iniciar();
