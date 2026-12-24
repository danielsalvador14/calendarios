# CLAUDE.md

Diseñador de calendario promocional 2027 (React 19 + TypeScript + Vite +
Tailwind 4) con exportación PNG a 360/720 DPI para imprenta. Ver `README.md` para
uso y estructura.

## Reglas compartidas (obligatorias)

@.core-ai/reglas/base.md
@.core-ai/reglas/react-vite.md
@docs/conventions.md

Vienen del submódulo `.core-ai`. **Si `.core-ai/` está vacío, las reglas no se cargaron**:
antes de cualquier otra cosa ejecuta `git submodule update --init` y lee
`.core-ai/reglas/base.md` y `.core-ai/reglas/react-vite.md`. Las reglas comunes no se
editan aquí, sino en el repositorio `core-ai`.

## Mapa del código

Lista archivo por archivo: sección "Estructura" del `README.md`. Aquí va lo que
no se ve en esa lista. **Si un cambio altera este mapa, actualízalo en el mismo
merge request.**

### Flujo de datos

```
App.tsx  ── estado: settings (Settings), holidays, images (fotos + logo), ancho del panel
  │         persiste settings+holidays, el logo y el ancho del panel en localStorage (fotos no)
  │         handlers: onSection, onPage, paletas, onApplyTheme, export
  ├─ ControlPanel.tsx  (panel izquierdo; edita settings vía onSettings)
  │    estado de UI: sección abierta (null = galería), pestaña del banner, búsqueda
  │    ├─ PanelNav      galería, barra de sección, SearchBox y SearchResults
  │    └─ renderSection(id)  cuerpo de la sección abierta (solo se monta esa)
  ├─ PanelResizer.tsx  (divisor; ancho de 380 px a la mitad de la ventana)
  └─ Sheet.tsx         (hoja a tamaño real en cm; es el nodo que se exporta)
       ├─ ImageSection   imagen principal (y banner si ad.mode = 'image')
       ├─ AdBanner       banner dinámico (ad.mode = 'design')
       └─ CalendarBlock  encabezado + 12 meses
```

`geo = getGeometry(page, dpi)` (`lib/dimensions.ts`) convierte porcentajes de
sección ↔ cm y da límites y px de exportación; se pasa a panel y hoja.

### Secciones del panel → componente → parte de `Settings`

El panel arranca en una galería de secciones (`PANEL_SECTIONS` en `lib/panelIndex.ts`,
íconos y colores en `SECTION_LOOK` de `PanelNav.tsx`). `Section` (`ui.tsx`) es solo el
cuerpo: el título lo pone `SectionBar`.

| Sección (`PanelSectionId`)      | Componente                                   | Settings / estado               |
|---------------------------------|----------------------------------------------|---------------------------------|
| `top` Imagen principal          | `ImageControls` + `ArtTools`                 | `top`, `art`, `images.top`      |
| `banner` Banner publicitario    | `AdPanel` (+ `ImageControls` en modo imagen) | `ad`, `banner`, `images.logo/banner` |
| `page` Hoja y margen            | `PageSection`                                | `page`                          |
| `proportions` Proporciones      | ControlPanel                                 | `sections`, `gapCm`             |
| `colors` Colores del calendario | ControlPanel                                 | `colors`, `paletteName`         |
| `borders` Bordes y estilo       | ControlPanel                                 | `border`, `monthBarPos`         |
| `holidays` Días feriados        | ControlPanel (clic en días → `App.toggleDay`) | `holidays`                     |
| `config` Configuración          | `ConfigSection`                              | todo (vía `lib/config.ts`)      |
| Pie: calidad + descarga         | ControlPanel → `App.onExport`                | `exportDpi`                     |

### Buscador del panel

- `lib/panelIndex.ts`: `SETTINGS_INDEX` (ajustes buscables) y `searchPanel` (sin acentos,
  todas las palabras deben coincidir). Las acciones rápidas (`QuickAction`) se arman en
  `ControlPanel` porque necesitan los handlers.
- Saltar a un ajuste busca en el DOM `data-setting-label` igual al `label` del índice.
  `Slider`, `ColorField`, `Toggle` y `FieldLabel` lo ponen solos si su etiqueta es texto
  (`anchor` en `ui.tsx`); para otros bloques se agrega el atributo a mano. Si no lo
  encuentra (ej. ajuste del editor dinámico con el banner en modo imagen) muestra un aviso.

### Dónde vive cada tema

- **Colores**: utilidades y paletas aleatorias del calendario en `lib/colors.ts`;
  paletas del banner y `ensureContrast` / `readableAdColors` en `lib/adDefaults.ts`;
  extracción de paleta de la imagen y los 3 temas en `lib/imagePalette.ts`.
  Todo color de texto pasa por `ensureContrast` o `readableText`.
- **Prompt de arte para IA**: `lib/artPrompt.ts` (plantilla y estilos).
- **Medidas e impresión**: `lib/dimensions.ts` (cm, límites del calendario 14–17 cm,
  reparto de %) y `lib/exportPng.ts` (html-to-image + chunk pHYs). Delicados:
  cualquier cambio exige probar la exportación PNG.
- **Fuentes**: `lib/fonts.ts` (auto-hospedadas; deben importarse ahí para que
  salgan en el PNG). **Íconos del banner**: `components/AdIcons.tsx`.
- **Saneado de datos externos**: `lib/config.ts` (`normalizeSettings`,
  `parseConfig`, `sanitizeLogo`) y `lib/svg.ts` (`sanitizeSvg`).

### Recetas

- **Nuevo ajuste**: tipo en `types.ts` → valor en `DEFAULT_SETTINGS` →
  validación en `normalizeSettings` (uniones de texto con `oneOf`) → control en
  el panel → entrada en `SETTINGS_INDEX` (`lib/panelIndex.ts`) con la etiqueta
  exacta del control → uso en el componente de la hoja. Revisar si "Restablecer
  diseño" (`App.tsx`) debe conservarlo.
- **Nueva sección del panel**: id en `PanelSectionId` + entrada en `PANEL_SECTIONS`
  → ícono en `SECTION_LOOK` (`PanelNav.tsx`) → caso en `renderSection` (`ControlPanel`).
- **Nueva paleta**: agregar un generador en `GENERATORS` (`colors.ts`) o
  `AD_GENERATORS` (`adDefaults.ts`); el botón aparece solo.
- **Nuevo control de UI**: reutilizar `components/ui.tsx` (`Section`, `Slider`,
  `ColorField`, `Segmented`, `Toggle`, `FieldLabel`), que ya traen el botón ↺.
