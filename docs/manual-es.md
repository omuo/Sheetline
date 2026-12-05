<p align="center"><img src="../public/icono-512.png" width="96" alt=""></p>

# Manual de uso de Sheetline

Sheetline es un visor web de cartografía oficial y vuelos históricos. Funciona en el navegador, sin instalar nada y sin cuentas: abre **https://sheetline.buquesdeguerra.com** y empieza.

*[English version](manual-en.md)*

## Índice

1. [La pantalla](#1-la-pantalla)
2. [Catálogo: elegir capas](#2-catálogo-elegir-capas)
3. [Panel de capas: orden, opacidad y visibilidad](#3-panel-de-capas-orden-opacidad-y-visibilidad)
4. [Añadir un servicio por URL](#4-añadir-un-servicio-por-url)
5. [Comparar con la cortinilla](#5-comparar-con-la-cortinilla)
6. [Comparar en vista doble](#6-comparar-en-vista-doble)
7. [Línea de tiempo](#7-línea-de-tiempo)
8. [Consultar un punto](#8-consultar-un-punto)
9. [Buscar lugares](#9-buscar-lugares)
10. [Medir distancias y áreas](#10-medir-distancias-y-áreas)
11. [Colecciones y enlaces](#11-colecciones-y-enlaces)
12. [Exportar una imagen](#12-exportar-una-imagen)
13. [Preguntas frecuentes](#13-preguntas-frecuentes)

---

## 1. La pantalla

![Vista general del visor](img/es/01-vista-general.png)

| Zona | Para qué sirve |
|---|---|
| **Cabecera** | Botón para ocultar el panel lateral, buscador, línea de tiempo, exportar imagen, enlace al código e idioma (ES / EN). |
| **Panel lateral** | Tres pestañas: **Capas** (lo que se ve en el mapa), **Catálogo** (todo lo que se puede añadir) y **Colecciones** (vistas guardadas). |
| **Mapa** | Zoom (+ / −), herramientas de medición, pantalla completa, escala y coordenadas del cursor en latitud/longitud y UTM. |

Al volver al visor, todo queda como lo dejaste: capas, transparencias y zona del mapa.

## 2. Catálogo: elegir capas

![Catálogo agrupado por países](img/es/02-catalogo.png)

El catálogo reúne **148 capas** agrupadas primero por **país** y después por **tipo**: mapas base, topográficos, ortofotos, históricos, elevaciones, límites y temáticos. Los históricos de España se dividen además por región (IGN nacional, Cataluña, Andalucía, Navarra, País Vasco, Baleares y Galicia).

- Pulsa **+** para añadir una capa al mapa. Las que ya están en el mapa muestran **✓**.
- Usa **Filtrar capas…** para buscar por nombre o año, por ejemplo «1956» o «catastrones».
- Pasa el ratón por encima del nombre para ver la descripción y la dirección del servicio.

## 3. Panel de capas: orden, opacidad y visibilidad

![Panel de capas](img/es/03-capas.png)

- **Casilla**: muestra u oculta la capa. Una capa oculta no descarga nada.
- **Deslizador**: opacidad de 0 a 100 %. Por ejemplo, una planimetría al 45 % sobre la ortofoto actual.
- **⋮⋮** (asa): arrastra para cambiar el orden. **La capa de arriba se dibuja encima.**
- **⇔**: compara esa capa con las de debajo (ver apartados 5 y 6).
- **×**: quita la capa del mapa.

## 4. Añadir un servicio por URL

![Añadir un servicio WMS o WMTS](img/es/04-anadir-servicio.png)

En **Catálogo → Añadir servicio WMS/WMTS por URL** puedes pegar la dirección de cualquier servicio de mapas y pulsar **Leer**. El visor detecta si es WMS o WMTS, lee sus capas y las pone en **⭐ Mis servicios**.

- Solo se admiten direcciones **https://**, porque el visor se sirve por HTTPS.
- Si falla, el mensaje dice por qué: dirección no válida, servidor que no permite el acceso desde otras webs (CORS) o respuesta incorrecta.
- Los servicios añadidos se guardan en la sesión, en las colecciones y en los enlaces compartidos.

## 5. Comparar con la cortinilla

![Cortinilla entre 1956 y la actualidad](img/es/05-cortinilla.png)

Pulsa **⇔** en una capa: esa capa solo se verá a la **izquierda** de la línea, y a la derecha se ven las capas de debajo.

- Arrastra el círculo central para mover la línea.
- También se mueve con las **flechas del teclado** (con **Mayús**, en pasos grandes).
- Vuelve a pulsar **⇔** para quitarla.

## 6. Comparar en vista doble

![Vista doble sincronizada](img/es/06-vista-doble.png)

Con la cortinilla activa aparece arriba el selector **Cortinilla / Vista doble**. En vista doble hay dos mapas que se mueven a la vez: a la **izquierda con** la capa comparada y a la **derecha sin** ella. Las etiquetas inferiores lo indican.

## 7. Línea de tiempo

![Línea de tiempo en Barcelona](img/es/07-linea-tiempo.png)

El botón **Línea de tiempo** abre una barra con un deslizador de **1927 a hoy**. Al moverlo cambia la ortofoto o el vuelo histórico del mismo sitio.

- **◀ / ▶|**: fecha anterior o siguiente. **▶**: reproducción automática.
- **Franja de colores** bajo el deslizador: **verde** = hay imagen en el centro de la vista, **gris** = no hay. Las fechas sin imagen se saltan al avanzar y al reproducir.
- **Vuelos autonómicos**: si estás en Cataluña, Andalucía, Navarra, País Vasco, Baleares o Galicia, se usa el vuelo de esa comunidad, que suele tener más calidad. En la imagen, Barcelona en 1956 con la ortofoto del ICGC.
- Al cerrar la barra, la capa se queda en el mapa.

## 8. Consultar un punto

![Información de un punto](img/es/08-consulta.png)

Haz clic en el mapa para ver:

- **Coordenadas** en latitud/longitud (ETRS89) y **UTM** con su huso.
- **Cota** del terreno según el Modelo Digital del Terreno del IGN (en España).
- **Datos de las capas visibles que admiten consulta**: fecha y resolución de los vuelos, documentos de las planimetrías con enlace al Centro de Descargas del CNIG, hoja y año de la primera edición del MTN, municipio, etc.

## 9. Buscar lugares

![Buscador con dos fuentes](img/es/09-buscador.png)

Escribe al menos tres letras en el buscador. Los resultados salen en dos grupos:

- **Direcciones y poblaciones** (CartoCiudad): municipios, núcleos, calles, portales y códigos postales.
- **Picos, ríos, parajes…** (Nomenclátor Geográfico del IGN): montañas, sierras, ríos, embalses, lagunas o parques.

Elige con el ratón o con las flechas y **Intro**. El mapa se centra en el lugar.

## 10. Medir distancias y áreas

![Medición de distancias y áreas](img/es/10-medir.png)

Bajo el zoom están las herramientas:

- **📏 Distancia**: haz clic en cada punto y **doble clic** para terminar.
- **⬠ Área**: haz clic en cada vértice y **doble clic** para cerrar el polígono.
- **🗑**: borra todas las medidas. **Esc** cancela la medición en curso.

Las medidas son geodésicas (sobre el elipsoide) y se muestran en m, km, ha o km².

## 11. Colecciones y enlaces

![Colecciones guardadas](img/es/11-colecciones.png)

- **Guardar vista**: guarda las capas, transparencias, cortinilla y zona del mapa con un nombre. Pulsa el nombre para volver a ella.
- **Copiar enlace**: la dirección de la barra del navegador contiene la vista completa. Quien la abra verá exactamente el mismo mapa.
- **Exportar / Importar**: descarga la colección en un archivo `.json` o carga uno.
- **×**: borra una colección (pide confirmación).

Las colecciones se guardan en tu navegador. Para no perderlas al limpiar datos o cambiar de equipo, expórtalas.

## 12. Exportar una imagen

![Ejemplo de imagen exportada](img/es/12-imagen-exportada.png)

El botón **Imagen** descarga la vista actual como **PNG** con una franja inferior que incluye la escala, las atribuciones obligatorias de cada proveedor y la fecha. Si la cortinilla está activa, la imagen la incluye. En vista doble salen los dos mapas lado a lado, cada uno con su etiqueta, y las atribuciones de ambos.

## 13. Preguntas frecuentes

**Una capa no aparece.**
Puede que no tenga cobertura en esa zona o a ese nivel de zoom. Por ejemplo, las fotos francesas de 1950-1965 solo se ven muy cerca y las ortofotos de Portugal a partir del zoom 14. La línea de tiempo marca en gris las fechas sin imagen.

**¿Por qué no puedo exportar la imagen?**
Alguna capa añadida por URL no permite copiar sus imágenes desde otras webs. Ocúltala y vuelve a intentarlo.

**¿Se guarda algo en un servidor?**
No. El visor no tiene servidor propio, cookies ni analítica. La sesión y las colecciones se guardan solo en tu navegador.

**¿Puedo usar las imágenes?**
Cada proveedor tiene su licencia, y su atribución se muestra en el mapa y en las imágenes exportadas. Los mosaicos Sentinel-2 de EOX de 2018 en adelante son solo para uso no comercial.
