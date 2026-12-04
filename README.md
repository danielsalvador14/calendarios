# calendarios

Diseñador de calendario promocional 2027 (React + TypeScript + Vite + Tailwind) con exportación PNG configurable (360, 720 o 1440 DPI) lista para imprenta.

## Uso

```bash
npm install
npm run dev      # abre http://localhost:5173
npm run build    # chequeo de tipos (tsc) + versión de producción en dist/
```

## Publicación

Versión en línea: <https://danielsalvador14.github.io/calendarios/>

Cada cambio integrado a `main` se compila y publica solo en GitHub Pages
(`.github/workflows/deploy.yml`). Si el build falla, sigue en línea la última
versión buena. También se puede lanzar a mano desde *Actions → Publicar en GitHub
Pages → Run workflow*.

Requisito, una sola vez: *Settings → Pages → Source: GitHub Actions*.

El diseño se guarda por navegador y dominio: para pasar uno de `localhost` a la
versión en línea, descárgalo y cárgalo desde la sección **Configuración**.

## Especificaciones

- **Panel izquierdo organizado como galería**: 8 secciones con íconos grandes y un resumen de su estado; al elegir una se entra a ella y una barra de íconos permite saltar a otra sin volver. El ancho del panel se ajusta arrastrando el divisor (de 380 px hasta la mitad de la ventana; doble clic vuelve al mínimo) y se recuerda.
- **Buscador y acciones rápidas** (`Ctrl+K` o `/`): busca sin importar acentos entre secciones, ajustes y acciones (generar paleta, aplicar una paleta, cambiar DPI, descargar PNG o configuración, restaurar feriados…). Se navega con ↑ ↓ Enter; elegir un ajuste abre su sección (y la pestaña del banner), lo centra y lo resalta.
- Tamaño de hoja seleccionable: Oficio México 216 × 340 mm (predeterminado), 215 × 315 mm, Oficio/Folio F4 216 × 330 mm, Legal, Carta o personalizado.
- Margen exterior configurable (0–3 cm, predeterminado 0.5 cm). Al cambiar hoja o margen, el calendario conserva su altura en cm.
- 3 secciones (imagen / banner / calendario) con sliders que siempre suman 100 %; calendario limitado a 14–17 cm.
- Exportación a 360, 720 o 1440 DPI del tamaño elegido (Oficio México a 360 DPI: 3060 × 4819 px) con metadato pHYs, para que el software de imprenta lo abra a tamaño real.
- Clic sobre cualquier día: Normal → Feriado Oficial → Feriado México → Holiday USA.
- Banner publicitario dinámico: nombre, lema, ubicaciones de tianguis (agregar/eliminar/reordenar), logo de la marca como primer ícono prediseñado y valor por defecto (`src/assets/logo.svg`, al 100 % de la altura), logo SVG/PNG propio (se muestra tal cual se subió; el SVG se puede recolorear) o íconos prediseñados, con un color de logo propio (negro por defecto) independiente del de bordes y detalles, 9 Google Fonts, 4 marcos, 3 estilos de ubicaciones y paletas aleatorias con contraste garantizado. También admite una imagen propia en lugar del diseño.
- Imagen principal: **generador de prompts** para crear el arte con IA (Gemini · Nano Banana). Solo se escribe el tema (ej. "Virgen de Guadalupe") y se elige un estilo; el prompt incluye la relación de aspecto y medidas de la sección, colores vibrantes aptos para impresión y lo que hay que evitar (texto, marcas de agua, bordes).
- **Temas desde la imagen**: al subir la imagen principal se extraen sus colores (k-means en OKLab) y se proponen 3 temas —Armonía, Contraste y Vibrante— para el calendario y, opcionalmente, el banner, con contraste de texto garantizado.
- El diseño, los feriados y el logo se guardan automáticamente en el navegador (las fotos de las secciones no).
- Cada control tiene un botón ↺ (aparece solo si el valor cambió) para volver a su valor inicial; también hay "Restablecer TODO".
- Sección **Configuración**: descarga todos los valores en un `.json` (opcionalmente con las fotos) y vuelve a cargarlos. Los archivos de versiones anteriores se completan con los valores por defecto.

## Estructura

```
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
