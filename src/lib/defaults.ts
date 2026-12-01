import { DEFAULT_AD } from './adDefaults';
import { DEFAULT_EXPORT_DPI, DEFAULT_PAGE } from './dimensions';
import type { CalendarColors, Settings } from './types';

export const DEFAULT_COLORS: CalendarColors = {
  pageBg: '#ffffff',
  calBg: '#ffffff',
  calText: '#1f2937',
  monthBar: '#1e3a5f',
  monthBarText: '#ffffff',
  sunday: '#e0301e',
  border: '#cbd5e1',
  official: '#d62828',
  mexico: '#2a9d4b',
  usa: '#1d4ed8',
  year: '#1e3a5f',
  accent: '#e76f51',
};

export const DEFAULT_SETTINGS: Settings = {
  page: DEFAULT_PAGE,
  exportDpi: DEFAULT_EXPORT_DPI,
  sections: { top: 40, banner: 15, calendar: 45 },
  gapCm: 0.15,
  top: { fit: 'cover', zoom: 1, x: 50, y: 50, radius: 0, bg: '#e2e8f0' },
  banner: { fit: 'contain', zoom: 1, x: 50, y: 50, radius: 0, bg: '#ffffff' },
  colors: DEFAULT_COLORS,
  border: { width: 1, style: 'solid', cellGrid: true, radius: 4 },
  monthBarPos: 'top',
  paletteName: 'Predeterminado',
  ad: DEFAULT_AD,
  art: { subject: '', style: 'foto' },
};

export type UnknownRecord = Record<string, unknown>;

export const isRecord = (v: unknown): v is UnknownRecord => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

/**
 * Fusiona configuración guardada sobre los valores por defecto (tolerante a versiones viejas).
 * Solo conserva claves conocidas y valores del mismo tipo primitivo que el valor por defecto;
 * los valores de un conjunto cerrado (uniones de texto) se validan después en normalizeSettings.
 */
export function mergeDeep<T extends object>(base: T, extra: unknown): T {
  if (!isRecord(extra)) return base;
  const src = base as UnknownRecord;
  const out: UnknownRecord = { ...src };
  for (const k of Object.keys(src)) {
    if (!(k in extra)) continue;
    const b = src[k];
    const e = extra[k];
    out[k] = isRecord(b) ? mergeDeep(b, e) : typeof e === typeof b ? e : b;
  }
  return out as T;
}
