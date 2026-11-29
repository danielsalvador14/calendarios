import { DEFAULT_AD } from './adDefaults';
import { DEFAULT_PAGE } from './dimensions';

export const DEFAULT_COLORS = {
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

export const DEFAULT_SETTINGS = {
  page: DEFAULT_PAGE,
  sections: { top: 40, banner: 15, calendar: 45 },
  gapCm: 0.15,
  top: { fit: 'cover', zoom: 1, x: 50, y: 50, radius: 0, bg: '#e2e8f0' },
  banner: { fit: 'contain', zoom: 1, x: 50, y: 50, radius: 0, bg: '#ffffff' },
  colors: DEFAULT_COLORS,
  border: { width: 1, style: 'solid', cellGrid: true, radius: 4 },
  monthBarPos: 'top',
  paletteName: 'Predeterminado',
  ad: DEFAULT_AD,
};

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Fusiona configuración guardada sobre los valores por defecto (tolerante a versiones viejas). */
export function mergeDeep(base, extra) {
  if (!isObj(extra)) return base;
  const out = { ...base };
  for (const k of Object.keys(base)) {
    if (!(k in extra)) continue;
    out[k] = isObj(base[k]) ? mergeDeep(base[k], extra[k]) : typeof extra[k] === typeof base[k] ? extra[k] : base[k];
  }
  return out;
}
