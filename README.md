<div align="center">

<a href="https://danielsalvador14.github.io/calendarios/"><img src="docs/media/portada.svg" alt="Calendario 2027: diseñador de calendarios promocionales listos para imprenta" width="100%"></a>

<p>
  <a href="https://react.dev"><img alt="React 19" src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB"></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript 7" src="https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white"></a>
  <a href="https://vite.dev"><img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white"></a>
  <a href="https://tailwindcss.com"><img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8"></a>
  <a href="https://lucide.dev"><img alt="Lucide" src="https://img.shields.io/badge/Lucide-F56565?style=for-the-badge&logo=lucide&logoColor=white"></a>
  <a href="https://fontsource.org"><img alt="Fontsource" src="https://img.shields.io/badge/Fontsource-1F2937?style=for-the-badge&logo=googlefonts&logoColor=white"></a>
  <a href="https://danielsalvador14.github.io/calendarios/"><img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white"></a>
</p>

[![Publicación](https://github.com/danielsalvador14/calendarios/actions/workflows/deploy.yml/badge.svg)](https://github.com/danielsalvador14/calendarios/actions/workflows/deploy.yml)

### [Abrir la aplicación →](https://danielsalvador14.github.io/calendarios/)

Sin cuentas ni instalación. Tus fotos y tu diseño no salen de tu navegador.

</div>

## Así funciona

Sube una imagen, aplica un tema con sus propios colores y prueba paletas hasta que te guste.

<img src="docs/media/demo.gif" alt="Se sube una ilustración, se aplican temas sacados de sus colores y se prueban varias paletas del calendario" width="100%">

## Lo que puedes hacer

<table>
<tr>
<td width="50%" valign="top">

### Banner de tu negocio

Nombre, lema, ubicaciones, logo propio o íconos, 9 fuentes, 4 marcos y paletas con contraste garantizado en los textos.

<img src="docs/media/banner.gif" alt="El banner cambia de paleta, color de logo, marco, estilo de ubicaciones e ícono">

</td>
<td width="50%" valign="top">

### Feriados con un clic

Haz clic en un día para cambiarlo: oficial, México, USA o normal. Los feriados de 2027 ya vienen cargados.

<img src="docs/media/feriados.gif" alt="Al hacer clic en varios días del calendario cambian de color según el tipo de feriado">

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Todo a un `Ctrl+K`

Busca cualquier ajuste o acción, sin importar los acentos, y salta directo a él.

<img src="docs/media/buscador.gif" alt="Desde el buscador se aplica una paleta, se ajusta el redondeo y se cambia la calidad a 720 DPI">

</td>
<td width="50%" valign="top">

### Listo para imprenta

PNG a tamaño real, con los DPI guardados en el archivo. Estos tres son descargas reales de la aplicación.

<img src="docs/media/galeria.webp" alt="Tres calendarios exportados con la misma ilustración y distintas paletas">

</td>
</tr>
</table>

<img src="docs/media/papel-picado.svg" alt="" width="100%">

## Uso

```bash
npm install
npm run dev      # abre http://localhost:5173
npm run build    # chequeo de tipos (tsc) + versión de producción en dist/
```

## Especificaciones

| Tema | Detalle |
|---|---|
| **Hoja** | Oficio México 216 × 340 mm (predeterminado), 215 × 315 mm, Oficio/Folio F4 216 × 330 mm, Legal, Carta o personalizado |
| **Margen** | De 0 a 3 cm (predeterminado 0.5 cm). Al cambiar hoja o margen, el calendario conserva su altura en cm |
| **Secciones** | Imagen, banner y calendario; siempre suman 100 %. El calendario mide entre 14 y 17 cm |
| **Exportación** | PNG a 360 o 720 DPI con metadato pHYs. Oficio México a 360 DPI: 3060 × 4819 px |
| **Guardado** | Diseño, feriados y logo se guardan solos en el navegador; las fotos de las secciones no |

<details>
<summary><b>Todas las funciones en detalle</b></summary>

<br>

- **Panel en galería**: 8 secciones con íconos grandes y un resumen de su estado; una barra de íconos permite saltar de una a otra sin volver. El ancho se ajusta arrastrando el divisor (de 380 px hasta la mitad de la ventana; doble clic vuelve al mínimo) y se recuerda.
- **Buscador y acciones rápidas** (`Ctrl+K` o `/`): busca entre secciones, ajustes y acciones (generar o aplicar una paleta, cambiar DPI, descargar PNG o configuración, restaurar feriados…). Se navega con ↑ ↓ Enter; elegir un ajuste abre su sección (y la pestaña del banner), lo centra y lo resalta.
- **Feriados**: cada clic sobre un día avanza en el ciclo Normal → Feriado Oficial → Feriado México → Holiday USA.
- **Banner dinámico**: nombre, lema, ubicaciones de tianguis (agregar/eliminar/reordenar), 9 Google Fonts, 4 marcos, 3 estilos de ubicaciones y paletas aleatorias con contraste garantizado en los textos. También admite una imagen propia en lugar del diseño.
- **Logo del banner**: el de la marca es el primer ícono prediseñado y el valor por defecto (`src/assets/logo.svg`, al 100 % de la altura). Se puede usar otro ícono o subir un SVG/PNG propio, que se muestra tal cual; el SVG se puede recolorear. El color del logo (negro por defecto) es independiente del de bordes y detalles.
- **Prompts de arte para IA** (Gemini · Nano Banana): se escribe el tema (ej. "Virgen de Guadalupe") y se elige un estilo; el prompt incluye la relación de aspecto y medidas de la sección, colores vibrantes aptos para impresión y lo que hay que evitar (texto, marcas de agua, bordes).
- **Temas desde la imagen**: al subir la imagen principal se extraen sus colores (k-means en OKLab) y se proponen 3 temas —Armonía, Contraste y Vibrante— para el calendario y, opcionalmente, el banner, con contraste de texto garantizado.
- **Volver atrás**: cada control tiene un botón ↺ (aparece solo si el valor cambió) para volver a su valor inicial; también hay "Restablecer TODO".
- **Configuración en archivo**: descarga todos los valores en un `.json` (opcionalmente con las fotos) y vuelve a cargarlos. Los archivos de versiones anteriores se completan con los valores por defecto.

</details>

## Publicación

Cada cambio integrado a `main` se compila y publica solo en
[GitHub Pages](https://danielsalvador14.github.io/calendarios/)
(`.github/workflows/deploy.yml`). Si el build falla, sigue en línea la última versión
buena. También se puede lanzar a mano desde *Actions → Publicar en GitHub Pages → Run
workflow*. En un fork hay que activarlo una vez: *Settings → Pages → Source: GitHub Actions*.

El diseño se guarda por navegador y dominio: para pasar uno de `localhost` a la versión en
línea, descárgalo y cárgalo desde la sección **Configuración**.

## Estructura

<details>
<summary><b>Ver archivo por archivo</b></summary>

```
.core-ai/                  reglas compartidas y receta de repositorios (submódulo)
docs/
  conventions.md           reglas propias del proyecto
  media/                   portada, GIF e imágenes de este README
public/
  favicon.ico              ícono de la pestaña del navegador
src/
  App.tsx                  estado global, vista previa escalada, exportación
  components/
    Sheet.tsx              hoja a tamaño real en cm (nodo que se exporta)
    ImageSection.tsx       sección de imagen (cover/contain, zoom, posición, redondeo)
    AdBanner.tsx           banner publicitario dinámico (escala con la altura, auto-ajuste de texto)
    AdPanel.tsx            editor del banner (textos, logo, fuentes, diseño, colores)
    AdIcons.tsx            íconos SVG del giro (logo de la marca, trigo, semillas, costal, báscula, canasta, mazorca)
    CalendarBlock.tsx      encabezado + 12 meses, celdas divididas 24/31
    ControlPanel.tsx       panel lateral: galería, sección abierta, buscador y acciones rápidas
    PanelNav.tsx           galería de secciones, barra de sección, caja y resultados de búsqueda
    PanelResizer.tsx       divisor arrastrable para el ancho del panel
    ImageControls.tsx      controles de una imagen (subir, encuadre, zoom, posición, fondo)
    ArtTools.tsx           generador de prompts para IA y temas sugeridos por la imagen
    ConfigSection.tsx      descargar / cargar configuración y restablecer todo
    PageSection.tsx        tamaño de hoja y margen exterior
    ui.tsx                 controles reutilizables
  lib/
    calendar.ts            generación de meses con Date (5 filas fijas)
    holidays.ts            feriados 2027 precargados y ciclo de estados
    colors.ts              utilidades de color y paletas aleatorias
    artPrompt.ts           plantilla del prompt de arte (estilos, relación de aspecto)
    imagePalette.ts        extracción de paleta de una imagen y temas sugeridos
    dimensions.ts          medidas, límites y reparto de porcentajes
    exportPng.ts           html-to-image + inserción de los DPI elegidos en el PNG
    defaults.ts            configuración por defecto
    adDefaults.ts          datos del negocio precargados y paletas del banner
    fonts.ts               Google Fonts auto-hospedadas (Fontsource)
    svg.ts                 limpieza y recoloreado de SVG subidos
    defaultLogo.ts         carga y recolorea el logo de la marca
    config.ts              exportar / importar / validar la configuración .json
    panelIndex.ts          secciones del panel, índice de ajustes buscables y motor de búsqueda
    types.ts               modelo de dominio (tipos de Settings, Page, AdSettings, etc.)
  assets/
    logo.svg               logo por defecto (reemplázalo para cambiar el logo de fábrica)
```

</details>

Para contribuir, sigue las [reglas compartidas](https://github.com/danielsalvador14/core-ai/tree/main/reglas)
y las [propias del proyecto](docs/conventions.md). Después de clonar, `git submodule update --init` descarga las
reglas en `.core-ai/` (la app compila sin ellas).
