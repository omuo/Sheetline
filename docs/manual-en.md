<p align="center"><img src="../public/icono-512.png" width="96" alt=""></p>

# Sheetline user guide

Sheetline is a web viewer for official maps and historical aerial imagery. It runs in the browser with nothing to install and no account: open **https://sheetline.buquesdeguerra.com** and start.

*[Versión en español](manual-es.md)*

## Contents

1. [The screen](#1-the-screen)
2. [Catalogue: choosing layers](#2-catalogue-choosing-layers)
3. [Layer panel: order, opacity and visibility](#3-layer-panel-order-opacity-and-visibility)
4. [Adding a service by URL](#4-adding-a-service-by-url)
5. [Comparing with the swipe](#5-comparing-with-the-swipe)
6. [Comparing side by side](#6-comparing-side-by-side)
7. [Timeline](#7-timeline)
8. [Querying a point](#8-querying-a-point)
9. [Searching for places](#9-searching-for-places)
10. [Measuring distances and areas](#10-measuring-distances-and-areas)
11. [Collections and links](#11-collections-and-links)
12. [Exporting an image](#12-exporting-an-image)
13. [FAQ](#13-faq)

---

## 1. The screen

![Viewer overview](img/en/01-vista-general.png)

| Area | What it does |
|---|---|
| **Header** | Button to hide the side panel, search, timeline, image export, link to the source code and language (ES / EN). |
| **Side panel** | Three tabs: **Layers** (what is on the map), **Catalogue** (everything you can add) and **Collections** (saved views). |
| **Map** | Zoom (+ / −), measuring tools, full screen, scale bar and cursor coordinates in latitude/longitude and UTM. |

When you come back, everything is as you left it: layers, opacity and map area.

## 2. Catalogue: choosing layers

![Catalogue grouped by country](img/en/02-catalogo.png)

The catalogue holds **148 layers**, grouped first by **country** and then by **type**: base maps, topographic, orthophotos, historical, elevation, boundaries and thematic. Spain's historical layers are further split by region (national IGN, Catalonia, Andalusia, Navarre, Basque Country, Balearic Islands and Galicia).

- Press **+** to add a layer. Layers already on the map show **✓**.
- Use **Filter layers…** to search by name or year, e.g. "1956".
- Hover over a name to see its description and service address.

## 3. Layer panel: order, opacity and visibility

![Layer panel](img/en/03-capas.png)

- **Checkbox**: show or hide the layer. A hidden layer downloads nothing.
- **Slider**: opacity from 0 to 100 %, e.g. a 19th-century survey at 45 % over today's orthophoto.
- **⋮⋮** (handle): drag to reorder. **The top layer is drawn on top.**
- **⇔**: compare that layer with the ones below (sections 5 and 6).
- **×**: remove the layer.

## 4. Adding a service by URL

![Adding a WMS or WMTS service](img/en/04-anadir-servicio.png)

In **Catalogue → Add a WMS/WMTS service by URL**, paste the address of any map service and press **Read**. The viewer detects whether it is WMS or WMTS, reads its layers and lists them under **⭐ My services**.

- Only **https://** addresses are supported, because the viewer is served over HTTPS.
- If it fails, the message says why: invalid address, server that does not allow access from other websites (CORS), or an invalid response.
- Added services are kept in the session, in collections and in shared links.

## 5. Comparing with the swipe

![Swipe between 1956 and today](img/en/05-cortinilla.png)

Press **⇔** on a layer: that layer is shown only to the **left** of the line, and the layers below are shown on the right.

- Drag the round handle to move the line.
- You can also use the **arrow keys** (hold **Shift** for bigger steps).
- Press **⇔** again to turn it off.

## 6. Comparing side by side

![Synchronised side-by-side view](img/en/06-vista-doble.png)

While comparing, a **Swipe / Side by side** selector appears at the top. In side-by-side mode two maps move together: **with** the compared layer on the left and **without** it on the right, as the labels at the bottom say.

## 7. Timeline

![Timeline in Barcelona](img/en/07-linea-tiempo.png)

The **Timeline** button opens a bar with a slider from **1927 to today** that changes the orthophoto or historical flight of the same place.

- **◀ / ▶|**: previous or next date. **▶**: automatic playback.
- **Coloured strip** below the slider: **green** = imagery at the centre of the view, **grey** = none. Dates with no imagery are skipped when stepping or playing.
- **Regional flights**: in Catalonia, Andalusia, Navarre, the Basque Country, the Balearic Islands or Galicia, the regional flight is used, usually of higher quality. The screenshot shows Barcelona in 1956 from the ICGC orthophoto.
- When you close the bar, the layer stays on the map.

## 8. Querying a point

![Point information](img/en/08-consulta.png)

Click on the map to see:

- **Coordinates** in latitude/longitude (ETRS89) and **UTM** with its zone.
- **Terrain elevation** from the IGN Digital Terrain Model (in Spain).
- **Attributes of visible queryable layers**: flight date and resolution, survey documents with links to the CNIG download centre, sheet and year of the first-edition topographic map, municipality, etc.

## 9. Searching for places

![Two-source search](img/en/09-buscador.png)

Type at least three letters. Results come in two groups:

- **Addresses and towns** (CartoCiudad): municipalities, towns, streets, house numbers and postcodes.
- **Peaks, rivers, places…** (IGN Gazetteer): mountains, ranges, rivers, reservoirs, lakes or parks.

Choose with the mouse or with the arrow keys and **Enter**. The map moves to the place.

## 10. Measuring distances and areas

![Measuring distances and areas](img/en/10-medir.png)

The tools are below the zoom buttons:

- **📏 Distance**: click each point and **double-click** to finish.
- **⬠ Area**: click each vertex and **double-click** to close the polygon.
- **🗑**: clear all measurements. **Esc** cancels the current one.

Measurements are geodesic (on the ellipsoid) and shown in m, km, ha or km².

## 11. Collections and links

![Saved collections](img/en/11-colecciones.png)

- **Save view**: saves layers, opacity, swipe and map area under a name. Click the name to go back to it.
- **Copy link**: the browser address contains the whole view, so whoever opens it sees exactly the same map.
- **Export / Import**: download the collection as a `.json` file or load one.
- **×**: delete a collection (asks for confirmation).

Collections are stored in your browser. Export them to keep them when clearing browser data or changing computer.

## 12. Exporting an image

![Example of an exported image](img/en/12-imagen-exportada.png)

The **Image** button downloads the current view as a **PNG** with a strip at the bottom showing the scale, every provider's required attribution and the date. If the swipe is active, it is included. In side-by-side view both maps appear next to each other, each with its label, along with the attributions of both.

## 13. FAQ

**A layer does not show up.**
It may have no coverage in that area or at that zoom level. For example, the French 1950-1965 photos only show at close zoom, and Portuguese orthophotos from zoom 14. The timeline greys out dates with no imagery.

**Why can't I export the image?**
A layer added by URL does not allow its images to be copied by other websites. Hide it and try again.

**Is anything stored on a server?**
No. The viewer has no backend, cookies or analytics. Session and collections are stored only in your browser.

**Can I use the images?**
Each provider has its own licence, and its attribution is shown on the map and in exported images. EOX Sentinel-2 mosaics from 2018 onwards are for non-commercial use only.
