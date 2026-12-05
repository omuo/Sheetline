<p align="center">
  <img src="public/icono-512.png" width="112" alt="Sheetline">
</p>

<h1 align="center">Sheetline</h1>

<p align="center">
  Visor web ligero de cartografía oficial y vuelos históricos<br>
  <em>Lightweight web viewer for official maps and historical aerial imagery</em>
</p>

<p align="center">
  <a href="https://sheetline.buquesdeguerra.com"><strong>Abrir el visor · Open the viewer</strong></a>
  &nbsp;|&nbsp; <a href="docs/manual-es.md">Manual de uso</a>
  &nbsp;|&nbsp; <a href="docs/manual-en.md">User guide</a>
</p>

<p align="center"><img src="docs/img/vista-previa.png" alt="Sheetline: cortinilla entre el vuelo de 1956 y la ortofoto actual" width="820"></p>

*[English below](#english)*

---

## Para qué sirve

> 📘 **Manual completo con capturas:** [docs/manual-es.md](docs/manual-es.md)


Para quien usa QGIS solo para **ver y combinar capas oficiales** (ortofotos, vuelos históricos, el MTN, límites, relieve…) y quiere algo más rápido y sencillo. No edita ni analiza: solo visualiza, y lo hace bien con 12–15 capas a la vez.

## Funciones

| | |
|---|---|
| **Catálogo** | 127 capas listas para usar, agrupadas por país, agrupadas por categoría y con filtro de texto. |
| **Panel de capas** | Mostrar u ocultar, opacidad, reordenar arrastrando y quitar. |
| **Comparar** | Cortinilla (una línea que se desliza) o vista doble (dos mapas sincronizados lado a lado) para ver una capa frente a las de debajo. |
| **Medir** | Distancias y áreas con cálculo geodésico. |
| **Añadir servicio por URL** | Pega la dirección de cualquier WMS o WMTS con https y el visor lee sus capas. |
| **Consulta al hacer clic** | Coordenadas (lat/lon y UTM), cota del terreno y datos de las capas visibles: fecha del vuelo, hoja y año de la primera edición del MTN, municipio, planimetría… |
| **Buscador** | Municipios, poblaciones, calles y portales (CartoCiudad), y picos, sierras, ríos y parajes (Nomenclátor del IGN). |
| **Línea de tiempo** | Deslizador de 1929 a hoy sobre una misma capa, con reproducción y aviso de las fechas sin imagen en la zona. |
| **Exportar imagen** | Descarga la vista como PNG con escala y atribuciones. |
| **Colecciones** | Guarda combinaciones de capas con nombre; exporta e importa en JSON. |
| **Enlace compartible** | La URL contiene la vista y las capas: cópiala y quien la abra verá lo mismo. |
| **Sesión automática** | Al volver, el visor recuerda dónde lo dejaste. |
| **Idiomas** | Español e inglés. |

## Fuentes incluidas

| Proveedor | Contenido | Licencia / atribución |
|---|---|---|
| **IGN / IDEE (España)** | IGN Base, MTN, PNOA actual, PNOA histórico (2004-2024), vuelos Americano 1956, Interministerial, Nacional, Fototeca desde 1929, primeras ediciones del MTN25/MTN50, catastrones, planimetrías, MDT, relieve, LiDAR, curvas de nivel, límites, hidrografía, ocupación del suelo | CC BY 4.0 · © Instituto Geográfico Nacional |
| **IDE autonómicas** | Cataluña (ICGC: 1945, 1956, 1970-77, 1983-89, actual), Andalucía (IECA 1956), Navarra (IDENA: 1927-34, 1945, 1956, 1966-71, 1982-84), País Vasco (geoEuskadi: 1945, 1956, 1977, 1984), Baleares (IDEIB 1956), Galicia (IET 1956) | CC BY 4.0 o condiciones de cada organismo, con su atribución |
| **EOX** | Sentinel-2 cloudless 2016 y 2018-2025 | 2016: CC BY 4.0 · 2018 en adelante: CC BY-NC-SA 4.0 (**solo uso no comercial**) |
| **NASA GIBS** | VIIRS color real, Blue Marble, Black Marble | Uso libre con reconocimiento a NASA GIBS |
| **IGN Francia** (Géoplateforme) | Plan IGN, ortofoto, fotos aéreas 1950-1965, Carte de l'état-major, relieve, límites | Licence Ouverte (Etalab) |
| **swisstopo** (Suiza) | Mapa nacional, SWISSIMAGE, mapas Dufour y Siegfried | Uso libre con cita a swisstopo |
| **DGT** (Portugal) | Ortofotos 2007, 2010, 2015, 2018, 2021 (visibles con zoom cercano) | Con atribución a la DGT |
| **PDOK** (Países Bajos) | Mapa base BRT, ortofoto actual y 2016 | CC0 / CC BY 4.0 |
| **USGS y NOAA** (Estados Unidos) | Mapa topográfico, ortoimagen e hidrografía (The National Map) y cartas náuticas (no aptas para navegación) | Dominio público |
| **NRCan** (Canadá) | Mapa base CBMT | Open Government Licence – Canada |
| **basemap.at** (Austria) | Mapa base y ortofoto | CC BY 4.0 |
| **NGI** (Bélgica) | Mapa topográfico CartoWeb | Con atribución a NGI-IGN |
| **Kartverket** (Noruega) | Mapa topográfico | CC BY 4.0 |
| **GUGiK** (Polonia) y **ČÚZK** (Chequia) | Ortofotos | Con atribución |
| **GSI** (Japón) | Mapa estándar, ortofoto actual y fotos aéreas de 1945-50, 1961-69 y 1974-78 | Con atribución al GSI |
| **NSW Spatial Services** (Australia) | Ortofoto de Nueva Gales del Sur | CC BY 4.0 |
| **BKG y Geobasis NRW** (Alemania) | TopPlusOpen (Alemania y Europa), ortofotos históricas de Renania del Norte-Westfalia (1956, 1970, 1990) | dl-de/by-2-0 / con atribución |

Cada capa muestra en el mapa la atribución que exige su proveedor. El visor no copia ni almacena cartografía: el navegador la pide directamente a cada servicio oficial.

## Privacidad

Sin cookies, sin analítica, sin cuentas y sin servidor propio. La sesión y las colecciones se guardan solo en tu navegador (localStorage).

## Desarrollo

Requiere Node.js 22 o superior.

```bash
npm install
npm run dev      # servidor local con recarga automática (http://localhost:5173)
npm run build    # genera dist/
```

Cada push a `main` se compila y se publica automáticamente en GitHub Pages (`.github/workflows/deploy.yml`).

### Estructura

```
public/catalogo/            Catálogo de servicios (un JSON por proveedor)
src/catalogo/               Carga del catálogo y lectura de GetCapabilities
src/estado/                 Estado central, colecciones/sesión y enlace en la URL
src/mapa/                   OpenLayers: fábrica de capas, consulta, cortinilla, coordenadas
src/ui/                     Paneles de la interfaz y buscador
src/i18n/                   Textos en español e inglés
```

### Añadir un proveedor al catálogo

1. Crea `public/catalogo/proveedores/<id>.json` con este formato:

```json
{
  "id": "mi-proveedor",
  "nombre": { "es": "Mi proveedor", "en": "My provider" },
  "pais": "ES",
  "servicios": [
    {
      "id": "mi-wms",
      "tipo": "WMS",
      "url": "https://ejemplo.org/wms",
      "categoria": "historico",
      "atribucion": "© Mi proveedor",
      "consulta": true,
      "infoFormato": "application/json",
      "capas": [
        { "id": "nombre_capa", "titulo": { "es": "Mi capa", "en": "My layer" } }
      ]
    }
  ]
}
```

2. Añade su `id` a la lista `proveedores` de `public/catalogo/catalogo.json`.

Tipos admitidos: `WMS`, `WMTS` (matriz compatible con EPSG:3857; opciones `matriz`, `estilo`, `formato`) y `XYZ` (plantilla `{z}/{x}/{y}` en cada capa). Opcionales: `minZoom`, `maxZoom` y `extension` (`[oeste, sur, este, norte]` en grados) para no pedir teselas fuera de cobertura.

Categorías: `mapa-base`, `topografico`, `ortofoto`, `satelite`, `historico`, `elevaciones`, `limites`, `tematico`.

El servicio debe responder por **https** y permitir **CORS** si se quiere la consulta al hacer clic.

### Formato de las colecciones (JSON exportado)

```json
{
  "version": 1,
  "nombre": "Gredos 1956 vs hoy",
  "fecha": "2026-12-05T17:00:00.000Z",
  "vista": { "centro": [-5.2, 40.25], "zoom": 12 },
  "capas": [
    { "servicio": "ign-pnoa-ma", "capa": "OI.OrthoimageCoverage", "visible": true, "opacidad": 1 }
  ],
  "serviciosPropios": [
    { "id": "url-abc123", "tipo": "WMS", "url": "https://ejemplo.org/wms" }
  ]
}
```

Las capas van de abajo a arriba. Los servicios añadidos por URL se vuelven a leer al abrir la colección.

## Tecnología

[OpenLayers](https://openlayers.org) 10 · [Vite](https://vite.dev) · JavaScript sin framework · GitHub Pages.

## Licencia

Código bajo licencia [MIT](LICENSE). La cartografía pertenece a cada proveedor y se rige por su propia licencia.

---

<a id="english"></a>

## English

📘 **Full illustrated guide:** [docs/manual-en.md](docs/manual-en.md)

**Sheetline** is a lightweight web viewer for overlaying **WMS and WMTS** map services from Spain's National Geographic Institute (IGN) and other agencies. No installation, no accounts.

🌐 **https://sheetline.buquesdeguerra.com**

### Features

- **Catalogue** of 127 ready-to-use layers grouped by country grouped by category, with a text filter.
- **Layer panel**: show/hide, opacity, drag to reorder, remove.
- **Compare** a layer with the ones below using a swipe line or a synchronised side-by-side view.
- **Measure** distances and areas (geodesic).
- **Add any WMS/WMTS by URL** (https only).
- **Click to query**: coordinates (lat/lon and UTM), terrain elevation and attributes from visible layers.
- **Search** for places, streets and addresses (CartoCiudad) and for peaks, rivers and localities (IGN Gazetteer).
- **Timeline** from 1929 to today over a single layer, with playback and coverage hints.
- **Export** the current view as a PNG image with scale and attributions.
- **Collections**: save layer combinations by name; export and import as JSON.
- **Shareable link**: the URL holds the view and layers.
- **Automatic session**: the viewer remembers where you left off.
- Interface in **Spanish and English**.

### Included sources

IGN/IDEE Spain (CC BY 4.0), Spanish regional SDIs (Catalonia, Andalusia, Navarre, Basque Country, Balearic Islands, Galicia), EOX Sentinel-2 cloudless (2016: CC BY 4.0; 2018 onwards: CC BY-NC-SA 4.0, **non-commercial use only**), NASA GIBS, IGN France Géoplateforme (Licence Ouverte), swisstopo, Portugal DGT, Netherlands PDOK, Germany BKG and Geobasis NRW, Austria, Belgium, Norway, Poland, Czechia, the United States (USGS, NOAA), Canada, Japan and Australia (NSW). Each layer shows the attribution required by its provider. The viewer does not copy or store any map data: the browser requests it directly from each official service.

### Privacy

No cookies, no analytics, no accounts, no backend. Session and collections are stored only in your browser.

### Development

```bash
npm install
npm run dev
npm run build
```

Every push to `main` is built and deployed to GitHub Pages automatically. See the Spanish section above for the catalogue and collection formats.

### License

Code under the [MIT](LICENSE) license. Map data belongs to each provider under its own license.
