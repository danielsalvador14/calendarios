import type { ExportDpi, Page, PagePresetId, SectionKey, SectionLimits, Sections } from './types';

// Todas las medidas físicas en centímetros.
export const CSS_DPI = 96; // 1in CSS = 96px
export const CM_TO_PX = CSS_DPI / 2.54;

/** Resoluciones de exportación: 360 DPI y sus múltiplos. */
export const EXPORT_DPI_OPTIONS: readonly ExportDpi[] = [360, 720, 1440];
export const DEFAULT_EXPORT_DPI: ExportDpi = 360;

export const isExportDpi = (v: unknown): v is ExportDpi => (EXPORT_DPI_OPTIONS as readonly unknown[]).includes(v);

// Límites habituales de <canvas> en navegadores (Chrome/Edge): lado máximo y área máxima.
const MAX_CANVAS_SIDE = 32767;
const MAX_CANVAS_AREA = 268_435_456; // 16384²

/** true si un PNG de esas dimensiones probablemente excede la capacidad del navegador. */
export const exceedsCanvasLimit = ({ w, h }: { w: number; h: number }): boolean =>
  w > MAX_CANVAS_SIDE || h > MAX_CANVAS_SIDE || w * h > MAX_CANVAS_AREA;

export interface PagePreset {
  id: PagePresetId;
  label: string;
  w: number | null;
  h: number | null;
}

export const PAGE_PRESETS: readonly PagePreset[] = [
  { id: 'oficio-mx', label: 'Oficio México', w: 21.59, h: 34.0 },
  { id: '215x315', label: '215 × 315 mm', w: 21.5, h: 31.5 },
  { id: 'folio', label: 'Oficio / Folio (F4)', w: 21.59, h: 33.02 },
  { id: 'legal', label: 'Legal (EE. UU.)', w: 21.59, h: 35.56 },
  { id: 'carta', label: 'Carta', w: 21.59, h: 27.94 },
  { id: 'custom', label: 'Personalizado', w: null, h: null },
];

export const PAGE_LIMITS = { minW: 10, maxW: 60, minH: 15, maxH: 80, maxMargin: 3 };

export const DEFAULT_PAGE: Page = { preset: 'oficio-mx', w: 21.59, h: 34.0, margin: 0.5 };

// Altura permitida del bloque de calendario
export const CAL_MIN_CM = 14;
export const CAL_MAX_CM = 17;

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const MIN_TOP = 10;
const MIN_BANNER = 5;

function sectionLimits(usableH: number): SectionLimits {
  // El calendario debe medir 14–17 cm, pero siempre dejando lugar a las otras dos secciones.
  const calMax = Math.min((CAL_MAX_CM / usableH) * 100, 100 - MIN_TOP - MIN_BANNER);
  const calMin = Math.min((CAL_MIN_CM / usableH) * 100, calMax);
  return {
    top: { min: MIN_TOP, max: 100 - MIN_BANNER - calMin },
    banner: { min: MIN_BANNER, max: 40 },
    calendar: { min: calMin, max: calMax },
  };
}

export interface Geometry {
  sheet: Page;
  usable: { w: number; h: number };
  sheetPx: { w: number; h: number };
  exportDpi: ExportDpi;
  exportPx: { w: number; h: number };
  limits: SectionLimits;
  pctToCm: (pct: number) => number;
  cmToPct: (cm: number) => number;
}

/** Geometría completa de la hoja a partir de settings.page ({ w, h, margin } en cm) y la resolución de exportación. */
export function getGeometry(page: Page, dpi: ExportDpi = DEFAULT_EXPORT_DPI): Geometry {
  const usable = { w: page.w - page.margin * 2, h: page.h - page.margin * 2 };
  return {
    sheet: page,
    usable,
    exportDpi: dpi,
    sheetPx: { w: page.w * CM_TO_PX, h: page.h * CM_TO_PX },
    exportPx: { w: Math.round((page.w / 2.54) * dpi), h: Math.round((page.h / 2.54) * dpi) },
    limits: sectionLimits(usable.h),
    pctToCm: (pct) => (usable.h * pct) / 100,
    cmToPct: (cm) => (cm / usable.h) * 100,
  };
}

const OTHERS: Record<SectionKey, [SectionKey, SectionKey]> = {
  top: ['banner', 'calendar'],
  banner: ['top', 'calendar'],
  calendar: ['top', 'banner'],
};

/**
 * Cambia el porcentaje de una sección y redistribuye la diferencia entre las otras
 * para que la suma siempre sea exactamente 100%.
 */
export function setSectionPct(sections: Sections, key: SectionKey, raw: number, limits: SectionLimits): Sections {
  const L = limits;
  const next: Sections = { ...sections, [key]: clamp(raw, L[key].min, L[key].max) };
  let diff = 100 - (next.top + next.banner + next.calendar);
  for (const k of OTHERS[key]) {
    const cand = clamp(next[k] + diff, L[k].min, L[k].max);
    diff -= cand - next[k];
    next[k] = cand;
  }
  // Si no se pudo absorber toda la diferencia, la sección movida cede.
  next[key] += diff;
  return next;
}

/**
 * Al cambiar tamaño de hoja o margen: conserva la altura en cm del calendario (dentro de 14–17 cm)
 * y reajusta los porcentajes a la nueva área útil.
 */
export function refitSections(sections: Sections, oldPage: Page, newPage: Page): Sections {
  const oldGeo = getGeometry(oldPage);
  const newGeo = getGeometry(newPage);
  const calCm = oldGeo.pctToCm(sections.calendar);
  return setSectionPct(sections, 'calendar', newGeo.cmToPct(calCm), newGeo.limits);
}

/** Valida/corrige una página (para configuraciones cargadas). */
export function sanitizePage(page: Partial<Record<keyof Page, unknown>>): Page {
  const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const w = clamp(num(page.w, DEFAULT_PAGE.w), PAGE_LIMITS.minW, PAGE_LIMITS.maxW);
  const h = clamp(num(page.h, DEFAULT_PAGE.h), PAGE_LIMITS.minH, PAGE_LIMITS.maxH);
  const margin = clamp(num(page.margin, DEFAULT_PAGE.margin), 0, Math.min(PAGE_LIMITS.maxMargin, w / 4, h / 4));
  const wanted = page.preset === undefined ? DEFAULT_PAGE.preset : page.preset;
  const preset = PAGE_PRESETS.find((x) => x.id === wanted)?.id ?? 'custom';
  return { preset, w, h, margin };
}
