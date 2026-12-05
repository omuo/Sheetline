import WKT from 'ol/format/WKT.js';
import { fromLonLat, transformExtent } from 'ol/proj.js';
import { t, alCambiarIdioma } from '../i18n/i18n.js';

/**
 * Buscador de lugares con el geocodificador CartoCiudad (IGN):
 * municipios, poblaciones, calles, portales, topónimos y códigos postales de España.
 */
const API = 'https://www.cartociudad.es/geocoder/api/geocoder';

export function crearBuscador(contenedor, mapa) {
  const caja = document.createElement('div');
  caja.className = 'buscador';
  const input = document.createElement('input');
  input.type = 'search';
  input.autocomplete = 'off';
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-expanded', 'false');
  const lista = document.createElement('ul');
  lista.className = 'sugerencias';
  lista.setAttribute('role', 'listbox');
  lista.hidden = true;
  caja.append(input, lista);
  contenedor.append(caja);

  let candidatos = [];
  let activo = -1;
  let temporizador;
  let peticion = 0;

  const traducir = () => {
    input.placeholder = t('buscar.placeholder');
    input.setAttribute('aria-label', t('buscar.placeholder'));
  };
  traducir();
  alCambiarIdioma(traducir);

  input.addEventListener('input', () => {
    clearTimeout(temporizador);
    const q = input.value.trim();
    if (q.length < 3) { cerrar(); return; }
    temporizador = setTimeout(() => buscar(q), 300);
  });

  input.addEventListener('keydown', (e) => {
    if (lista.hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); marcar(Math.min(activo + 1, candidatos.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(Math.max(activo - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); elegir(candidatos[Math.max(activo, 0)]); }
    else if (e.key === 'Escape') cerrar();
  });

  input.addEventListener('blur', () => setTimeout(cerrar, 150));

  async function buscar(q) {
    const id = ++peticion;
    try {
      const resp = await fetch(`${API}/candidates?${new URLSearchParams({ q, limit: '10' })}`);
      const datos = await resp.json();
      if (id !== peticion) return;
      candidatos = Array.isArray(datos) ? datos : [];
      pintar();
    } catch {
      candidatos = [];
      pintar(true);
    }
  }

  function pintar(error = false) {
    lista.innerHTML = '';
    activo = -1;
    if (!candidatos.length) {
      const li = document.createElement('li');
      li.className = 'sin-resultados';
      li.textContent = t(error ? 'buscar.error' : 'buscar.sinResultados');
      lista.append(li);
    }
    candidatos.forEach((c, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      const principal = document.createElement('span');
      principal.textContent = c.address;
      const secundario = document.createElement('small');
      const tipo = t(`buscar.tipo.${c.type}`);
      secundario.textContent = [tipo.startsWith('buscar.tipo.') ? c.type : tipo, c.muni, c.province]
        .filter(Boolean).join(' · ');
      li.append(principal, secundario);
      li.addEventListener('mousedown', (e) => { e.preventDefault(); elegir(c); });
      li.addEventListener('mousemove', () => marcar(i));
      lista.append(li);
    });
    lista.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function marcar(i) {
    activo = i;
    [...lista.children].forEach((li, j) => li.classList.toggle('activa', j === i));
  }

  function cerrar() {
    lista.hidden = true;
    input.setAttribute('aria-expanded', 'false');
  }

  async function elegir(c) {
    if (!c) return;
    cerrar();
    input.value = c.address;
    try {
      const params = new URLSearchParams({ q: c.address, type: c.type, id: c.id });
      if (c.portalNumber) params.set('portal', c.portalNumber);
      const r = await (await fetch(`${API}/find?${params}`)).json();
      irA(r);
    } catch {
      irA(c);
    }
  }

  function irA(r) {
    const vista = mapa.getView();
    if (r.geom && typeof r.geom === 'string') {
      try {
        const geom = new WKT().readGeometry(r.geom, { dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857' });
        const ext = geom.getExtent();
        if (ext[0] === ext[2]) {
          vista.animate({ center: [ext[0], ext[1]], zoom: 17, duration: 600 });
        } else {
          vista.fit(ext, { padding: [40, 40, 40, 40], maxZoom: 17, duration: 600 });
        }
        return;
      } catch { /* sigue con lat/lng */ }
    }
    if (r.lat && r.lng) {
      vista.animate({ center: fromLonLat([r.lng, r.lat]), zoom: 17, duration: 600 });
    } else if (r.extension) {
      vista.fit(transformExtent(r.extension, 'EPSG:4326', 'EPSG:3857'), { duration: 600 });
    }
  }
}
