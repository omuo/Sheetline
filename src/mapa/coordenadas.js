/**
 * Utilidades de coordenadas: formato geográfico y conversión a UTM.
 * ETRS89 y WGS84 coinciden a efectos de visualización (diferencias < 1 m).
 */

export function formatoGeografico([lon, lat], decimales = 5) {
  return `${lat.toFixed(decimales)}, ${lon.toFixed(decimales)}`;
}

/** Huso UTM habitual: en la Península el 30 se usa también para el 29 y 31 en muchos casos,
 * pero aquí se calcula el huso real del punto. */
export function aUtm([lon, lat]) {
  const huso = Math.floor((lon + 180) / 6) + 1;
  const a = 6378137;
  const f = 1 / 298.257223563;
  const k0 = 0.9996;
  const e2 = f * (2 - f);
  const ep2 = e2 / (1 - e2);
  const rad = Math.PI / 180;
  const lon0 = ((huso - 1) * 6 - 180 + 3) * rad;
  const phi = lat * rad;
  const lam = lon * rad;
  const N = a / Math.sqrt(1 - e2 * Math.sin(phi) ** 2);
  const T = Math.tan(phi) ** 2;
  const C = ep2 * Math.cos(phi) ** 2;
  const A = Math.cos(phi) * (lam - lon0);
  const M = a * ((1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256) * phi
    - ((3 * e2) / 8 + (3 * e2 ** 2) / 32 + (45 * e2 ** 3) / 1024) * Math.sin(2 * phi)
    + ((15 * e2 ** 2) / 256 + (45 * e2 ** 3) / 1024) * Math.sin(4 * phi)
    - ((35 * e2 ** 3) / 3072) * Math.sin(6 * phi));
  const x = k0 * N * (A + ((1 - T + C) * A ** 3) / 6 + ((5 - 18 * T + T ** 2 + 72 * C - 58 * ep2) * A ** 5) / 120) + 500000;
  let y = k0 * (M + N * Math.tan(phi) * (A ** 2 / 2 + ((5 - T + 9 * C + 4 * C ** 2) * A ** 4) / 24
    + ((61 - 58 * T + T ** 2 + 600 * C - 330 * ep2) * A ** 6) / 720));
  if (lat < 0) y += 10000000;
  return { huso, hemisferio: lat >= 0 ? 'N' : 'S', x: Math.round(x), y: Math.round(y) };
}
