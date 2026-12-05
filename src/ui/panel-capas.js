import { t, tx, alCambiarIdioma } from '../i18n/i18n.js';
import { getDefinicionCapa } from '../catalogo/catalogo.js';
import { suscribir, getEstado, actualizarCapa, quitarCapa, moverCapa, alternarCortinilla } from '../estado/store.js';

const UMBRAL_AVISO = 15;

/**
 * Lista de capas activas. Se muestra de arriba (la que se dibuja encima)
 * a abajo, al revés que el array del estado.
 */
export function crearPanelCapas(contenedor) {
  contenedor.innerHTML = '';
  const aviso = el('div', 'aviso');
  const lista = el('ul', 'lista-capas');
  const ayuda = el('p', 'ayuda');
  contenedor.append(aviso, lista, ayuda);

  let arrastrando = null;

  function pintar(_estado, cambio = {}) {
    // El deslizador ya muestra su valor: no repintar mientras se arrastra
    if (cambio.soloOpacidad || cambio.soloCortinilla) return;
    const { capas } = getEstado();
    ayuda.textContent = capas.length ? t('capas.ayuda') : t('capas.vacio');

    const visibles = capas.filter((c) => c.visible).length;
    aviso.hidden = visibles <= UMBRAL_AVISO;
    aviso.textContent = t('capas.aviso', { n: visibles });

    lista.innerHTML = '';
    [...capas].reverse().forEach((c) => lista.append(filaCapa(c)));
  }

  function filaCapa(c) {
    const def = getDefinicionCapa(c.servicio, c.capa);
    const li = el('li', 'capa');
    li.draggable = true;
    li.dataset.uid = c.uid;
    if (!c.visible) li.classList.add('oculta');

    const asa = el('span', 'asa', '⋮⋮');
    asa.title = t('capas.arrastrar');

    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = c.visible;
    chk.title = t('capas.visible');
    chk.addEventListener('change', () => actualizarCapa(c.uid, { visible: chk.checked }));

    const nombre = el('span', 'nombre', `${c.linea ? '🕒 ' : ''}${def ? tx(def.capa.titulo) : `${c.servicio}:${c.capa}`}`);
    nombre.title = def ? `${tx(def.capa.titulo)}\n${def.servicio.url}` : '';

    const quitar = el('button', 'quitar', '×');
    quitar.type = 'button';
    quitar.title = t('capas.quitar');
    quitar.addEventListener('click', () => quitarCapa(c.uid));

    const comparar = el('button', 'comparar', '⇔');
    comparar.type = 'button';
    const activa = getEstado().cortinilla === c.uid;
    comparar.classList.toggle('activa', activa);
    comparar.setAttribute('aria-pressed', String(activa));
    comparar.title = t(activa ? 'cortinilla.quitar' : 'cortinilla.activar');
    comparar.addEventListener('click', () => alternarCortinilla(c.uid));
    if (activa) li.classList.add('en-cortinilla');

    const cabecera = el('div', 'fila');
    cabecera.append(asa, chk, nombre, comparar, quitar);

    const rango = document.createElement('input');
    rango.type = 'range';
    rango.min = '0';
    rango.max = '100';
    rango.value = String(Math.round(c.opacidad * 100));
    rango.dataset.uid = c.uid;
    rango.title = t('capas.opacidad');
    const valor = el('span', 'valor', `${rango.value}%`);
    rango.addEventListener('input', () => {
      valor.textContent = `${rango.value}%`;
      actualizarCapa(c.uid, { opacidad: Number(rango.value) / 100 });
    });
    // Evita que arrastrar el deslizador arrastre la fila
    rango.addEventListener('pointerdown', () => { li.draggable = false; });
    rango.addEventListener('pointerup', () => { li.draggable = true; });

    const opacidad = el('div', 'fila opacidad');
    opacidad.append(rango, valor);

    li.append(cabecera, opacidad);

    li.addEventListener('dragstart', (e) => {
      arrastrando = c.uid;
      li.classList.add('arrastrando');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(c.uid));
    });
    li.addEventListener('dragend', () => {
      arrastrando = null;
      li.classList.remove('arrastrando');
      lista.querySelectorAll('.sobre-arriba, .sobre-abajo')
        .forEach((x) => x.classList.remove('sobre-arriba', 'sobre-abajo'));
    });
    li.addEventListener('dragover', (e) => {
      if (arrastrando === null || arrastrando === c.uid) return;
      e.preventDefault();
      const r = li.getBoundingClientRect();
      const arriba = e.clientY < r.top + r.height / 2;
      li.classList.toggle('sobre-arriba', arriba);
      li.classList.toggle('sobre-abajo', !arriba);
    });
    li.addEventListener('dragleave', () => li.classList.remove('sobre-arriba', 'sobre-abajo'));
    li.addEventListener('drop', (e) => {
      e.preventDefault();
      if (arrastrando === null || arrastrando === c.uid) return;
      const r = li.getBoundingClientRect();
      const arriba = e.clientY < r.top + r.height / 2;
      const capas = getEstado().capas;
      const origen = capas.findIndex((x) => x.uid === arrastrando);
      let destino = capas.findIndex((x) => x.uid === c.uid);
      // En pantalla "arriba" = índice mayor en el array
      if (arriba) destino += 1;
      if (origen < destino) destino -= 1;
      moverCapa(arrastrando, destino);
    });

    return li;
  }

  suscribir(pintar);
  alCambiarIdioma(() => pintar());
  pintar();
}

function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}
