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
- El diseño y los feriados se guardan automáticamente en el navegador (las imágenes no).

## Estructura

```
src/
  App.jsx                 estado global, vista previa escalada, exportación
  components/
    Sheet.jsx             hoja a tamaño real en cm (nodo que se exporta)
    ImageSection.jsx      sección de imagen (cover/contain, zoom, posición, redondeo)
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
```
