// Todas las medidas físicas en centímetros.
export const CSS_DPI = 96; // 1in CSS = 96px
export const CM_TO_PX = CSS_DPI / 2.54;
export const EXPORT_DPI = 300;

export const PAGE_PRESETS = [
  { id: 'oficio-mx', label: 'Oficio México', w: 21.59, h: 34.0 },
  { id: '215x315', label: '215 × 315 mm', w: 21.5, h: 31.5 },
  { id: 'folio', label: 'Oficio / Folio (F4)', w: 21.59, h: 33.02 },
  { id: 'legal', label: 'Legal (EE. UU.)', w: 21.59, h: 35.56 },
  { id: 'carta', label: 'Carta', w: 21.59, h: 27.94 },
  { id: 'custom', label: 'Personalizado', w: null, h: null },
];

export const PAGE_LIMITS = { minW: 10, maxW: 60, minH: 15, maxH: 80, maxMargin: 3 };

export const DEFAULT_PAGE = { preset: 'oficio-mx', w: 21.59, h: 34.0, margin: 0.5 };

// Altura permitida del bloque de calendario
export const CAL_MIN_CM = 14;
export const CAL_MAX_CM = 17;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const MIN_TOP = 10;
const MIN_BANNER = 5;

function sectionLimits(usableH) {
  // El calendario debe medir 14–17 cm, pero siempre dejando lugar a las otras dos secciones.
  const calMax = Math.min((CAL_MAX_CM / usableH) * 100, 100 - MIN_TOP - MIN_BANNER);
  const calMin = Math.min((CAL_MIN_CM / usableH) * 100, calMax);
  return {
    top: { min: MIN_TOP, max: 100 - MIN_BANNER - calMin },
    banner: { min: MIN_BANNER, max: 40 },
    calendar: { min: calMin, max: calMax },
  };
}

/** Geometría completa de la hoja a partir de settings.page ({ w, h, margin } en cm). */
export function getGeometry(page) {
  const usable = { w: page.w - page.margin * 2, h: page.h - page.margin * 2 };
  return {
    sheet: page,
    usable,
    sheetPx: { w: page.w * CM_TO_PX, h: page.h * CM_TO_PX },
    exportPx: { w: Math.round((page.w / 2.54) * EXPORT_DPI), h: Math.round((page.h / 2.54) * EXPORT_DPI) },
    limits: sectionLimits(usable.h),
    pctToCm: (pct) => (usable.h * pct) / 100,
    cmToPct: (cm) => (cm / usable.h) * 100,
  };
}

/**
 * Cambia el porcentaje de una sección y redistribuye la diferencia entre las otras
 * para que la suma siempre sea exactamente 100%.
 */
export function setSectionPct(sections, key, raw, limits) {
  const L = limits;
  const order = { top: ['banner', 'calendar'], banner: ['top', 'calendar'], calendar: ['top', 'banner'] }[key];
  const next = { ...sections, [key]: clamp(raw, L[key].min, L[key].max) };
  let diff = 100 - (next.top + next.banner + next.calendar);
  for (const k of order) {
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
export function refitSections(sections, oldPage, newPage) {
  const oldGeo = getGeometry(oldPage);
  const newGeo = getGeometry(newPage);
  const calCm = oldGeo.pctToCm(sections.calendar);
  return setSectionPct(sections, 'calendar', newGeo.cmToPct(calCm), newGeo.limits);
}

/** Valida/corrige una página (para configuraciones cargadas). */
export function sanitizePage(page) {
  const p = { ...DEFAULT_PAGE, ...page };
  const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  p.w = clamp(num(p.w, DEFAULT_PAGE.w), PAGE_LIMITS.minW, PAGE_LIMITS.maxW);
  p.h = clamp(num(p.h, DEFAULT_PAGE.h), PAGE_LIMITS.minH, PAGE_LIMITS.maxH);
  p.margin = clamp(num(p.margin, DEFAULT_PAGE.margin), 0, Math.min(PAGE_LIMITS.maxMargin, p.w / 4, p.h / 4));
  if (!PAGE_PRESETS.some((x) => x.id === p.preset)) p.preset = 'custom';
  return p;
}
