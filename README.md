# calendarios

Diseñador de calendario promocional 2027 (React + Vite + Tailwind) con exportación PNG a 300 DPI lista para imprenta.

## Uso

```bash
npm install
npm run dev      # abre http://localhost:5173
npm run build    # versión de producción en dist/
```

## Especificaciones

- Hoja Oficio México 21.59 × 34 cm, margen 0.5 cm → área útil 20.59 × 33 cm.
- 3 secciones (imagen / banner / calendario) con sliders que siempre suman 100 %; calendario limitado a 14–17 cm.
- Exportación: 2550 × 4016 px con metadato pHYs de 300 DPI (el software de imprenta lo abre a tamaño real).
- Clic sobre cualquier día: Normal → Feriado Oficial → Feriado México → Holiday USA.
- Banner publicitario dinámico: nombre, lema, ubicaciones de tianguis (agregar/eliminar/reordenar), logo SVG/PNG o íconos prediseñados recoloreables, 9 Google Fonts, 4 marcos, 3 estilos de ubicaciones y paletas aleatorias con contraste garantizado. También admite una imagen propia en lugar del diseño.
- El diseño, los feriados y el logo se guardan automáticamente en el navegador (las fotos de las secciones no).

## Estructura

```
src/
  App.jsx                 estado global, vista previa escalada, exportación
  components/
    Sheet.jsx             hoja a tamaño real en cm (nodo que se exporta)
    ImageSection.jsx      sección de imagen (cover/contain, zoom, posición, redondeo)
    AdBanner.jsx          banner publicitario dinámico (escala con la altura, auto-ajuste de texto)
    AdPanel.jsx           editor del banner (textos, logo, fuentes, diseño, colores)
    AdIcons.jsx           íconos SVG del giro (trigo, semillas, costal, báscula, canasta, mazorca)
    CalendarBlock.jsx     encabezado + 12 meses, celdas divididas 24/31
    ControlPanel.jsx      panel lateral
    ui.jsx                controles reutilizables
  lib/
    calendar.js           generación de meses con Date (5 filas fijas)
    holidays.js           feriados 2027 precargados y ciclo de estados
    colors.js             utilidades de color y paletas aleatorias
    dimensions.js         medidas, límites y reparto de porcentajes
    exportPng.js          html-to-image + inserción de 300 DPI en el PNG
    defaults.js           configuración por defecto
    adDefaults.js         datos del negocio precargados y paletas del banner
    fonts.js              Google Fonts auto-hospedadas (Fontsource)
    svg.js                limpieza y recoloreado de SVG subidos
```
