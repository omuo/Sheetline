/**
 * Cortinilla de comparación: la capa elegida solo se dibuja a la izquierda de
 * una línea vertical que se arrastra; a la derecha se ven las capas de debajo.
 */
import { getRenderPixel } from 'ol/render.js';
import { t, alCambiarIdioma } from '../i18n/i18n.js';
import { getEstado, setPosicionCortinilla, setModoComparar } from '../estado/store.js';

let mapa;
let asa;
let capaActual = null;
let selectorModo;

function antesDeDibujar(evento) {
  const ctx = evento.context;
  const tamano = mapa.getSize();
  const ancho = tamano[0] * getEstado().cortinillaPos;
  // Esquinas del recorte en píxeles del lienzo (tiene en cuenta la densidad de pantalla)
  const sup = getRenderPixel(evento, [0, 0]);
  const supDer = getRenderPixel(evento, [ancho, 0]);
  const inf = getRenderPixel(evento, [0, tamano[1]]);
  const infDer = getRenderPixel(evento, [ancho, tamano[1]]);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(sup[0], sup[1]);
  ctx.lineTo(inf[0], inf[1]);
  ctx.lineTo(infDer[0], infDer[1]);
  ctx.lineTo(supDer[0], supDer[1]);
  ctx.closePath();
  ctx.clip();
}

function despuesDeDibujar(evento) {
  evento.context.restore();
}

export function iniciarCortinilla(mapaOL, contenedor) {
  mapa = mapaOL;
  asa = document.createElement('div');
  asa.className = 'cortinilla';
  asa.hidden = true;
  asa.tabIndex = 0;
  asa.setAttribute('role', 'slider');
  asa.setAttribute('aria-valuemin', '0');
  asa.setAttribute('aria-valuemax', '100');
  const agarre = document.createElement('span');
  agarre.className = 'agarre';
  agarre.textContent = '⇔';
  asa.append(agarre);
  contenedor.append(asa);

  // Selector de modo de comparación (visible mientras hay una capa comparada)
  selectorModo = document.createElement('div');
  selectorModo.className = 'selector-modo';
  selectorModo.hidden = true;
  selectorModo.setAttribute('role', 'group');
  for (const modo of ['cortinilla', 'doble']) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.modo = modo;
    b.addEventListener('click', () => setModoComparar(modo));
    selectorModo.append(b);
  }
  contenedor.append(selectorModo);

  const traducir = () => {
    asa.title = t('cortinilla.arrastrar');
    asa.setAttribute('aria-label', t('cortinilla.arrastrar'));
    selectorModo.setAttribute('aria-label', t('comparar.modo'));
    selectorModo.querySelector('[data-modo=cortinilla]').textContent = `⇔ ${t('comparar.cortinilla')}`;
    selectorModo.querySelector('[data-modo=doble]').textContent = `◫ ${t('comparar.doble')}`;
  };
  traducir();
  alCambiarIdioma(traducir);

  const mover = (clienteX) => {
    const r = contenedor.getBoundingClientRect();
    setPosicionCortinilla((clienteX - r.left) / r.width);
  };

  asa.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    asa.setPointerCapture(e.pointerId);
    asa.classList.add('arrastrando');
  });
  asa.addEventListener('pointermove', (e) => {
    if (asa.hasPointerCapture(e.pointerId)) mover(e.clientX);
  });
  asa.addEventListener('pointerup', (e) => {
    asa.releasePointerCapture(e.pointerId);
    asa.classList.remove('arrastrando');
  });
  asa.addEventListener('keydown', (e) => {
    const paso = e.shiftKey ? 0.1 : 0.02;
    const actual = getEstado().cortinillaPos;
    if (e.key === 'ArrowLeft') setPosicionCortinilla(actual - paso);
    else if (e.key === 'ArrowRight') setPosicionCortinilla(actual + paso);
    else return;
    e.preventDefault();
  });
}

function colocarAsa() {
  const p = getEstado().cortinillaPos;
  asa.style.left = `${p * 100}%`;
  asa.setAttribute('aria-valuenow', String(Math.round(p * 100)));
}

/** Aplica la cortinilla a una capa de OpenLayers (o la quita con null). */
export function aplicarCortinilla(capaOL, comparando = Boolean(capaOL)) {
  selectorModo.hidden = !comparando;
  const modo = getEstado().modoComparar;
  selectorModo.querySelectorAll('button').forEach((b) => {
    b.classList.toggle('activo', b.dataset.modo === modo);
    b.setAttribute('aria-pressed', String(b.dataset.modo === modo));
  });
  if (capaOL === capaActual) {
    if (capaActual) { colocarAsa(); mapa.render(); }
    return;
  }
  if (capaActual) {
    capaActual.un('prerender', antesDeDibujar);
    capaActual.un('postrender', despuesDeDibujar);
  }
  capaActual = capaOL;
  if (capaActual) {
    capaActual.on('prerender', antesDeDibujar);
    capaActual.on('postrender', despuesDeDibujar);
    colocarAsa();
  }
  asa.hidden = !capaActual;
  mapa.render();
}
