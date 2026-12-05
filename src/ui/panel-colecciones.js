import { t, getIdioma, alCambiarIdioma } from '../i18n/i18n.js';
import {
  capturar, aplicar, listarColecciones, guardarColeccion, borrarColeccion,
  alCambiarColecciones, exportarArchivo, leerArchivo,
} from '../estado/colecciones.js';

/** Pestaña de colecciones: guardar, abrir, borrar, exportar, importar y copiar enlace. */
export function crearPanelColecciones(contenedor, alAbrir) {
  contenedor.innerHTML = '';

  const estado = el('p', 'estado-url');
  estado.setAttribute('role', 'status');
  let mensaje = null;

  // Guardar vista actual
  const formGuardar = el('form', 'form-guardar');
  const inputNombre = document.createElement('input');
  inputNombre.type = 'text';
  inputNombre.required = true;
  inputNombre.maxLength = 120;
  const btnGuardar = el('button', 'boton-primario');
  btnGuardar.type = 'submit';
  formGuardar.append(inputNombre, btnGuardar);

  // Acciones sobre la vista actual
  const acciones = el('div', 'acciones');
  const btnEnlace = el('button', 'boton');
  btnEnlace.type = 'button';
  const btnExportar = el('button', 'boton');
  btnExportar.type = 'button';
  const etiquetaImportar = el('label', 'boton');
  const inputArchivo = document.createElement('input');
  inputArchivo.type = 'file';
  inputArchivo.accept = 'application/json,.json';
  inputArchivo.hidden = true;
  const textoImportar = el('span');
  etiquetaImportar.append(textoImportar, inputArchivo);
  acciones.append(btnEnlace, btnExportar, etiquetaImportar);

  const titulo = el('h3', 'subtitulo');
  const lista = el('ul', 'lista-colecciones');
  const vacio = el('p', 'ayuda');

  contenedor.append(formGuardar, acciones, estado, titulo, lista, vacio);

  function avisar(clave, tipo = 'ok', vars = {}) {
    mensaje = { clave, tipo, vars };
    pintarEstado();
  }
  function pintarEstado() {
    estado.className = `estado-url ${mensaje?.tipo ?? ''}`;
    estado.textContent = mensaje ? t(mensaje.clave, mensaje.vars) : '';
  }

  async function abrir(col) {
    avisar('col.abriendo', 'info');
    try {
      const { omitidas } = await aplicar(col);
      if (omitidas) avisar('col.omitidas', 'error', { n: omitidas });
      else avisar('col.abierta', 'ok', { nombre: col.nombre || '—' });
      alAbrir?.();
    } catch (err) {
      console.warn(err);
      avisar('col.error.formato', 'error');
    }
  }

  formGuardar.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = inputNombre.value.trim();
    if (!nombre) return;
    guardarColeccion(nombre);
    inputNombre.value = '';
    avisar('col.guardada', 'ok', { nombre });
  });

  btnEnlace.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      avisar('col.enlaceCopiado');
    } catch {
      // Sin acceso al portapapeles: se muestra el enlace para copiarlo a mano
      window.prompt(t('col.copiaManual'), location.href);
    }
  });

  btnExportar.addEventListener('click', () => {
    exportarArchivo(capturar(t('col.nombreExportacion')));
  });

  inputArchivo.addEventListener('change', async () => {
    const archivo = inputArchivo.files?.[0];
    inputArchivo.value = '';
    if (!archivo) return;
    try {
      const col = await leerArchivo(archivo);
      await abrir(col);
    } catch (err) {
      avisar(err.message === 'tamano' ? 'col.error.tamano' : 'col.error.formato', 'error');
    }
  });

  function pintar() {
    inputNombre.placeholder = t('col.nombrePlaceholder');
    btnGuardar.textContent = t('col.guardar');
    btnEnlace.textContent = `🔗 ${t('col.copiarEnlace')}`;
    btnExportar.textContent = `⬇ ${t('col.exportar')}`;
    textoImportar.textContent = `⬆ ${t('col.importar')}`;
    titulo.textContent = t('col.guardadas');
    pintarEstado();

    const cols = listarColecciones();
    vacio.textContent = cols.length ? '' : t('col.vacio');
    lista.innerHTML = '';
    const formato = new Intl.DateTimeFormat(getIdioma(), { dateStyle: 'short', timeStyle: 'short' });
    for (const col of cols) {
      const li = el('li', 'coleccion');
      const info = el('div', 'info');
      const nombre = el('button', 'nombre-col', col.nombre);
      nombre.type = 'button';
      nombre.title = t('col.abrir');
      nombre.addEventListener('click', () => abrir(col));
      const fecha = col.fecha ? formato.format(new Date(col.fecha)) : '';
      const detalle = el('span', 'detalle', `${t('col.nCapas', { n: col.capas?.length ?? 0 })}${fecha ? ` · ${fecha}` : ''}`);
      info.append(nombre, detalle);

      const exp = el('button', 'icono', '⬇');
      exp.type = 'button';
      exp.title = t('col.exportar');
      exp.addEventListener('click', () => exportarArchivo(col));

      const borrar = el('button', 'icono peligro', '×');
      borrar.type = 'button';
      borrar.title = t('col.borrar');
      borrar.addEventListener('click', () => {
        // Doble clic de confirmación, sin diálogos del navegador
        if (borrar.dataset.confirmar) {
          borrarColeccion(col.nombre);
          return;
        }
        borrar.dataset.confirmar = '1';
        borrar.textContent = t('col.confirmarBorrar');
        borrar.classList.add('confirmar');
        setTimeout(() => {
          delete borrar.dataset.confirmar;
          borrar.textContent = '×';
          borrar.classList.remove('confirmar');
        }, 3000);
      });

      li.append(info, exp, borrar);
      lista.append(li);
    }
  }

  alCambiarColecciones(pintar);
  alCambiarIdioma(pintar);
  pintar();
}

function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}
