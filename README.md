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

*[English version below](#english)*

---

## Para qué sirve

> 📘 **Manual completo con capturas:** [docs/manual-es.md](docs/manual-es.md)


Para quien usa QGIS solo para **ver y combinar capas oficiales** (ortofotos, vuelos históricos, el MTN, límites, relieve…) y quiere algo más rápido y sencillo. No edita ni analiza: solo visualiza, y lo hace bien con 12–15 capas a la vez.

## Funciones

| | |
|---|---|
| **Catálogo** | 148 capas listas para usar, agrupadas por país y por categoría, con filtro de texto. |
| **Panel de capas** | Mostrar u ocultar, opacidad, reordenar arrastrando y quitar. |
| **Comparar** | Cortinilla (una línea que se desliza) o vista doble (dos mapas sincronizados lado a lado) para ver una capa frente a las de debajo. |
| **Medir** | Distancias y áreas con cálculo geodésico. |
| **Añadir servicio por URL** | Pega la dirección de cualquier WMS o WMTS con https y el visor lee sus capas. |
| **Consulta al hacer clic** | Coordenadas (lat/lon y UTM), cota del terreno y datos de las capas visibles: fecha del vuelo, hoja y año de la primera edición del MTN, municipio, planimetría… |
| **Buscador** | Municipios, poblaciones, calles y portales (CartoCiudad), y picos, sierras, ríos y parajes (Nomenclátor del IGN). |
| **Línea de tiempo** | Deslizador de 1929 a hoy sobre una misma capa, con reproducción y aviso de las fechas sin imagen en la zona. |
| **Exportar imagen** | Descarga la vista como PNG con escala y atribuciones, también en cortinilla y vista doble. |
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
| **IBGE** (Brasil) | Base cartográfica 1:250 000 (2025), límites municipales y mapas de vegetación, geología, geomorfología y suelos | Con atribución al IBGE |
| **basemap.at** (Austria) | Mapa base y ortofoto | CC BY 4.0 |
| **NGI** (Bélgica) | Mapa topográfico CartoWeb | Con atribución a NGI-IGN |
| **ACT** (Luxemburgo) | Mapa topográfico y mapas 1:20 000, 1:50 000 y 1:100 000, ortofoto más reciente, ortofotos históricas de 1967, 2001, 2004, 2007, 2010, 2013, 2016, 2019 y 2022, municipios | CC0 |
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

## What it is for

> 📘 **Full illustrated user guide:** [docs/manual-en.md](docs/manual-en.md)


For anyone who uses QGIS only to **view and combine official layers** (orthophotos, historical aerial imagery, the national topographic map, boundaries, relief…) and wants something faster and simpler. It does not edit or analyse: it only displays, and it does so well with 12–15 layers at once.

## Features

| | |
|---|---|
| **Catalogue** | 148 ready-to-use layers, grouped by country and by category, with a text filter. |
| **Layer panel** | Show or hide, opacity, drag to reorder and remove. |
| **Compare** | Swipe (a sliding line) or side-by-side view (two synchronised maps) to see one layer against the ones below it. |
| **Measure** | Distances and areas with geodesic calculation. |
| **Add a service by URL** | Paste the address of any https WMS or WMTS and the viewer reads its layers. |
| **Click to query** | Coordinates (lat/lon and UTM), terrain elevation and data from the visible layers: flight date, sheet and year of the first edition of the MTN, municipality, planimetry… |
| **Search** | Municipalities, towns, streets and addresses (CartoCiudad), and peaks, ranges, rivers and localities (IGN Gazetteer). |
| **Timeline** | Slider from 1929 to today over a single layer, with playback and a warning for dates with no imagery in the area. |
| **Export image** | Downloads the view as a PNG with scale and attributions, also in swipe and side-by-side view. |
| **Collections** | Save named layer combinations; export and import as JSON. |
| **Shareable link** | The URL holds the view and the layers: copy it and whoever opens it will see the same. |
| **Automatic session** | When you come back, the viewer remembers where you left off. |
| **Languages** | Spanish and English. |

## Included sources

| Provider | Content | Licence / attribution |
|---|---|---|
| **IGN / IDEE (Spain)** | IGN Base, MTN, current PNOA, historical PNOA (2004-2024), American flight 1956, Interministerial, Nacional, Fototeca since 1929, first editions of the MTN25/MTN50, catastrones, planimetries, DTM, relief, LiDAR, contour lines, boundaries, hydrography, land cover | CC BY 4.0 · © Instituto Geográfico Nacional |
| **Spanish regional SDIs** | Catalonia (ICGC: 1945, 1956, 1970-77, 1983-89, current), Andalusia (IECA 1956), Navarre (IDENA: 1927-34, 1945, 1956, 1966-71, 1982-84), Basque Country (geoEuskadi: 1945, 1956, 1977, 1984), Balearic Islands (IDEIB 1956), Galicia (IET 1956) | CC BY 4.0 or each agency's terms, with its attribution |
| **EOX** | Sentinel-2 cloudless 2016 and 2018-2025 | 2016: CC BY 4.0 · 2018 onwards: CC BY-NC-SA 4.0 (**non-commercial use only**) |
| **NASA GIBS** | VIIRS true colour, Blue Marble, Black Marble | Free use with acknowledgement of NASA GIBS |
| **IGN France** (Géoplateforme) | Plan IGN, orthophoto, aerial photos 1950-1965, Carte de l'état-major, relief, boundaries | Licence Ouverte (Etalab) |
| **swisstopo** (Switzerland) | National map, SWISSIMAGE, Dufour and Siegfried maps | Free use with credit to swisstopo |
| **DGT** (Portugal) | Orthophotos 2007, 2010, 2015, 2018, 2021 (visible at close zoom) | With attribution to DGT |
| **PDOK** (Netherlands) | BRT base map, current and 2016 orthophoto | CC0 / CC BY 4.0 |
| **USGS and NOAA** (United States) | Topographic map, orthoimagery and hydrography (The National Map) and nautical charts (not for navigation) | Public domain |
| **NRCan** (Canada) | CBMT base map | Open Government Licence – Canada |
| **IBGE** (Brazil) | 1:250,000 base map (2025), municipal boundaries and vegetation, geology, geomorphology and soil maps | With attribution to IBGE |
| **basemap.at** (Austria) | Base map and orthophoto | CC BY 4.0 |
| **NGI** (Belgium) | CartoWeb topographic map | With attribution to NGI-IGN |
| **ACT** (Luxembourg) | Topographic map and 1:20,000, 1:50,000 and 1:100,000 maps, latest orthophoto, historical orthophotos from 1967, 2001, 2004, 2007, 2010, 2013, 2016, 2019 and 2022, municipalities | CC0 |
| **Kartverket** (Norway) | Topographic map | CC BY 4.0 |
| **GUGiK** (Poland) and **ČÚZK** (Czechia) | Orthophotos | With attribution |
| **GSI** (Japan) | Standard map, current orthophoto and aerial photos from 1945-50, 1961-69 and 1974-78 | With attribution to GSI |
| **NSW Spatial Services** (Australia) | New South Wales orthophoto | CC BY 4.0 |
| **BKG and Geobasis NRW** (Germany) | TopPlusOpen (Germany and Europe), historical orthophotos of North Rhine-Westphalia (1956, 1970, 1990) | dl-de/by-2-0 / with attribution |

Each layer shows on the map the attribution required by its provider. The viewer does not copy or store any map data: the browser requests it directly from each official service.

## Privacy

No cookies, no analytics, no accounts and no backend of its own. The session and collections are stored only in your browser (localStorage).

## Development

Requires Node.js 22 or later.

```bash
npm install
npm run dev      # local server with automatic reload (http://localhost:5173)
npm run build    # generates dist/
```

Every push to `main` is built and published automatically to GitHub Pages (`.github/workflows/deploy.yml`).

### Structure

```
public/catalogo/            Service catalogue (one JSON per provider)
src/catalogo/               Catalogue loading and GetCapabilities parsing
src/estado/                 Central state, collections/session and link in the URL
src/mapa/                   OpenLayers: layer factory, query, swipe, coordinates
src/ui/                     Interface panels and search box
src/i18n/                   Spanish and English texts
```

### Adding a provider to the catalogue

1. Create `public/catalogo/proveedores/<id>.json` with this format (the keys are in Spanish, as in the code):

```json
{
  "id": "my-provider",
  "nombre": { "es": "Mi proveedor", "en": "My provider" },
  "pais": "ES",
  "servicios": [
    {
      "id": "my-wms",
      "tipo": "WMS",
      "url": "https://example.org/wms",
      "categoria": "historico",
      "atribucion": "© My provider",
      "consulta": true,
      "infoFormato": "application/json",
      "capas": [
        { "id": "layer_name", "titulo": { "es": "Mi capa", "en": "My layer" } }
      ]
    }
  ]
}
```

2. Add its `id` to the `proveedores` list in `public/catalogo/catalogo.json`.

Supported types: `WMS`, `WMTS` (matrix set compatible with EPSG:3857; options `matriz`, `estilo`, `formato`) and `XYZ` (`{z}/{x}/{y}` template on each layer). Optional: `minZoom`, `maxZoom` and `extension` (`[west, south, east, north]` in degrees) to avoid requesting tiles outside coverage.

Categories: `mapa-base` (base map), `topografico` (topographic), `ortofoto` (orthophoto), `satelite` (satellite), `historico` (historical), `elevaciones` (elevation), `limites` (boundaries), `tematico` (thematic).

The service must respond over **https** and allow **CORS** if click-to-query is wanted.

Key glossary: `nombre` name · `pais` country (ISO code) · `servicios` services · `tipo` type · `categoria` category · `atribucion` attribution · `consulta` queryable on click · `infoFormato` GetFeatureInfo format · `capas` layers · `titulo` title.

### Collection format (exported JSON)

```json
{
  "version": 1,
  "nombre": "Gredos 1956 vs today",
  "fecha": "2026-12-05T17:00:00.000Z",
  "vista": { "centro": [-5.2, 40.25], "zoom": 12 },
  "capas": [
    { "servicio": "ign-pnoa-ma", "capa": "OI.OrthoimageCoverage", "visible": true, "opacidad": 1 }
  ],
  "serviciosPropios": [
    { "id": "url-abc123", "tipo": "WMS", "url": "https://example.org/wms" }
  ]
}
```

Layers are listed from bottom to top. Services added by URL are read again when the collection is opened.

Key glossary: `nombre` name · `fecha` date · `vista` view (`centro` centre as lon/lat, `zoom`) · `capas` layers · `servicio` service · `capa` layer · `opacidad` opacity (0–1) · `serviciosPropios` services added by URL.

## Technology

[OpenLayers](https://openlayers.org) 10 · [Vite](https://vite.dev) · JavaScript without a framework · GitHub Pages.

## License

Code under the [MIT](LICENSE) license. Map data belongs to each provider and is governed by its own licence.
