// Todas las medidas físicas en centímetros.
export const SHEET = { w: 21.59, h: 34.0, margin: 0.5 };
export const USABLE = { w: SHEET.w - SHEET.margin * 2, h: SHEET.h - SHEET.margin * 2 }; // 20.59 x 33.0

export const CSS_DPI = 96; // 1in CSS = 96px
export const CM_TO_PX = CSS_DPI / 2.54;
export const SHEET_PX = { w: SHEET.w * CM_TO_PX, h: SHEET.h * CM_TO_PX }; // ~816 x 1285

export const EXPORT_DPI = 300;
export const EXPORT_PX = {
  w: Math.round((SHEET.w / 2.54) * EXPORT_DPI), // 2550
  h: Math.round((SHEET.h / 2.54) * EXPORT_DPI), // 4016
};

// Límites de las secciones (en % del área útil)
export const CAL_MIN_CM = 14;
export const CAL_MAX_CM = 17;
export const SECTION_LIMITS = {
  top: { min: 10, max: 80 },
  banner: { min: 5, max: 40 },
  calendar: { min: (CAL_MIN_CM / USABLE.h) * 100, max: (CAL_MAX_CM / USABLE.h) * 100 },
};

export const pctToCm = (pct) => (USABLE.h * pct) / 100;
export const cmToPct = (cm) => (cm / USABLE.h) * 100;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/**
 * Cambia el porcentaje de una sección y redistribuye la diferencia entre las otras
 * para que la suma siempre sea exactamente 100%.
 */
export function setSectionPct(sections, key, raw) {
  const L = SECTION_LIMITS;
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
