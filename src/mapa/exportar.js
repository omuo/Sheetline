/**
 * Exportar la vista del mapa como imagen PNG, con una franja inferior que lleva
 * las atribuciones obligatorias de cada proveedor, la escala y la fecha.
 */
import { getEstado } from '../estado/store.js';
import { getVistaDobleActiva } from './vista-doble.js';

export class ErrorExportar extends Error {}

export async function exportarPNG(mapa, { titulo = '', pieWeb = 'sheetline.buquesdeguerra.com' } = {}) {
  const doble = getVistaDobleActiva();
  const mapas = doble ? [mapa, doble.mapa] : [mapa];
  await Promise.all(mapas.map(renderCompleto));
  let lienzo;
  try {
    lienzo = componer(mapas, doble ? doble.etiquetas : null, titulo, pieWeb);
  } catch (err) {
    throw new ErrorExportar('otro');
  }
  const blob = await new Promise((resolver, rechazar) => {
    try {
      lienzo.toBlob(resolver, 'image/png');
    } catch (err) {
      // SecurityError: alguna imagen sin CORS (servicio añadido por URL) "contamina" el lienzo
      rechazar(new ErrorExportar(err?.name === 'SecurityError' ? 'cors' : 'otro'));
    }
  });
  if (!blob) throw new ErrorExportar('vacio');
  descargar(blob, nombreArchivo());
}

function renderCompleto(mapa) {
  return new Promise((resolver) => {
    mapa.once('rendercomplete', resolver);
    mapa.renderSync();
  });
}

/** Copia los <canvas> de las capas de un mapa en el contexto, desplazados `dx` píxeles CSS. */
function pintarCapas(ctx, mapa, dx, ratio) {
  mapa.getViewport().querySelectorAll('.ol-layer canvas, canvas.ol-layer').forEach((c) => {
    if (c.width === 0) return;
    const opacidad = c.parentNode.style.opacity || c.style.opacity;
    ctx.globalAlpha = opacidad === '' ? 1 : Number(opacidad);
    ctx.setTransform(ratio, 0, 0, ratio, dx * ratio, 0);
    const fondo = c.parentNode.style.backgroundColor;
    if (fondo) {
      ctx.fillStyle = fondo;
      ctx.fillRect(0, 0, c.width, c.height);
    }
    const m = c.style.transform.match(/^matrix\(([^(]*)\)$/);
    const matriz = m ? m[1].split(',').map(Number) : [c.style.width ? parseFloat(c.style.width) / c.width : 1, 0, 0,
      c.style.height ? parseFloat(c.style.height) / c.height : 1, 0, 0];
    ctx.setTransform(matriz[0] * ratio, matriz[1], matriz[2], matriz[3] * ratio,
      (matriz[4] + dx) * ratio, matriz[5] * ratio);
    ctx.drawImage(c, 0, 0);
  });
  ctx.globalAlpha = 1;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

/** Etiqueta tipo "píldora" en la esquina superior izquierda de cada mitad (vista doble). */
function pintarEtiqueta(ctx, texto, x, maxAncho) {
  ctx.font = '600 12px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textBaseline = 'middle';
  let t = texto;
  while (t.length > 6 && ctx.measureText(t).width > maxAncho - 40) t = `${t.slice(0, -2).trimEnd()}…`;
  const w = ctx.measureText(t).width + 20;
  ctx.fillStyle = 'rgba(19,43,69,0.88)';
  ctx.beginPath();
  ctx.roundRect(x + 10, 10, w, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(t, x + 20, 22);
}

function componer(mapas, etiquetas, titulo, pieWeb) {
  const [mapa] = mapas;
  const tamanos = mapas.map((m) => m.getSize());
  const separador = mapas.length > 1 ? 3 : 0;
  const ancho = tamanos.reduce((suma, [a]) => suma + a, 0) + separador;
  const alto = Math.max(...tamanos.map(([, h]) => h));
  const ratio = window.devicePixelRatio || 1;
  const altoPie = 26;
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(ancho * ratio);
  lienzo.height = Math.round((alto + altoPie) * ratio);
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);

  // Cada capa de OpenLayers tiene su propio <canvas>: se copian en orden con su opacidad y transformación
  const viewport = mapa.getViewport();
  pintarCapas(ctx, mapa, 0, ratio);
  if (mapas.length > 1) {
    const anchoIzq = tamanos[0][0];
    pintarCapas(ctx, mapas[1], anchoIzq + separador, ratio);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(anchoIzq, 0, separador, alto);
    if (etiquetas) {
      pintarEtiqueta(ctx, etiquetas[0], 0, anchoIzq);
      pintarEtiqueta(ctx, etiquetas[1], anchoIzq + separador, tamanos[1][0]);
    }
  }

  // Línea de la cortinilla, si está activa
  const { cortinilla, cortinillaPos } = getEstado();
  if (cortinilla && mapas.length === 1) {
    const x = Math.round(ancho * cortinillaPos);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 1.5, 0, 3, alto);
  }

  // Franja inferior: escala y atribuciones
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.fillRect(0, alto, ancho, altoPie);
  ctx.fillStyle = '#d5dbe3';
  ctx.fillRect(0, alto, ancho, 1);
  ctx.font = '11px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textBaseline = 'middle';
  const yTexto = alto + altoPie / 2;
  let x = 8;

  const escala = viewport.querySelector('.ol-scale-line-inner');
  if (escala) {
    const anchoEscala = parseFloat(escala.style.width) || 0;
    ctx.strokeStyle = '#1d2733';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, yTexto - 4); ctx.lineTo(x, yTexto + 4);
    ctx.moveTo(x, yTexto + 4); ctx.lineTo(x + anchoEscala, yTexto + 4);
    ctx.moveTo(x + anchoEscala, yTexto + 4); ctx.lineTo(x + anchoEscala, yTexto - 4);
    ctx.stroke();
    ctx.fillStyle = '#1d2733';
    ctx.fillText(escala.textContent, x + 4, yTexto - 3);
    x += Math.max(anchoEscala, ctx.measureText(escala.textContent).width + 8) + 14;
  }

  // Atribuciones de todos los mapas, sin repetir
  const atribuciones = [...new Set(mapas.flatMap((m) => [...m.getViewport().querySelectorAll('.ol-attribution li')]
    .map((li) => li.textContent.trim())).filter(Boolean))];
  const fecha = new Date().toLocaleDateString(document.documentElement.lang || undefined);
  const derecha = [titulo, pieWeb, fecha].filter(Boolean).join(' · ');
  ctx.fillStyle = '#5f6b7a';
  const anchoDerecha = ctx.measureText(derecha).width;
  ctx.fillText(derecha, ancho - anchoDerecha - 8, yTexto);

  ctx.fillStyle = '#1d2733';
  let texto = atribuciones.join(' · ');
  const disponible = ancho - x - anchoDerecha - 24;
  while (texto.length > 10 && ctx.measureText(texto).width > disponible) texto = `${texto.slice(0, -2).trimEnd()}…`;
  ctx.fillText(texto, x, yTexto);

  return lienzo;
}

function nombreArchivo() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `sheetline-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.png`;
}

function descargar(blob, nombre) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nombre;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
