import { DEFAULT_SETTINGS, mergeDeep } from './defaults';
import { DEFAULT_HOLIDAYS, DAY_TYPES } from './holidays';
import { newId } from './adDefaults';
import { sanitizeSvg } from './svg';
import { getGeometry, sanitizePage, setSectionPct } from './dimensions';

export const CONFIG_APP = 'calendario-2027';
export const CONFIG_VERSION = 1;

const isDataImage = (v) => typeof v === 'string' && /^data:image\/(png|jpe?g|gif|webp|svg\+xml|avif|bmp);base64,/i.test(v);

/** Completa con valores por defecto y corrige datos inválidos (sirve para versiones viejas o futuras). */
export function normalizeSettings(raw) {
  const s = mergeDeep(DEFAULT_SETTINGS, raw);

  s.page = sanitizePage(s.page);
  const sum = s.sections.top + s.sections.banner + s.sections.calendar;
  if (Math.abs(sum - 100) > 0.5) s.sections = { ...DEFAULT_SETTINGS.sections };
  // Asegura que las secciones respeten los límites de la hoja/margen actuales
  s.sections = setSectionPct(s.sections, 'calendar', s.sections.calendar, getGeometry(s.page).limits);

  const locs = Array.isArray(s.ad.locations) ? s.ad.locations : DEFAULT_SETTINGS.ad.locations;
  s.ad = {
    ...s.ad,
    locations: locs
      .filter((l) => l && typeof l === 'object')
      .map((l) => ({ id: typeof l.id === 'string' ? l.id : newId(), day: String(l.day ?? ''), place: String(l.place ?? '') })),
  };
  return s;
}

export function sanitizeHolidays(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_HOLIDAYS };
  return Object.fromEntries(Object.entries(raw).filter(([k, v]) => /^(1[0-2]|[1-9])-([1-9]|[12]\d|3[01])$/.test(k) && DAY_TYPES.includes(v)));
}

function sanitizeLogo(logo) {
  if (!logo || typeof logo !== 'object') return null;
  const name = String(logo.name ?? 'logo');
  if (logo.kind === 'svg' && typeof logo.markup === 'string') return { kind: 'svg', markup: sanitizeSvg(logo.markup), name };
  if (logo.kind === 'img' && isDataImage(logo.src)) return { kind: 'img', src: logo.src, name };
  return null;
}

export function buildConfig({ settings, holidays, images, includePhotos }) {
  return {
    app: CONFIG_APP,
    version: CONFIG_VERSION,
    exportedAt: new Date().toISOString(),
    settings,
    holidays,
    images: {
      logo: images.logo ?? null,
      ...(includePhotos ? { top: images.top ?? null, banner: images.banner ?? null } : {}),
    },
  };
}

/** Devuelve { settings, holidays, images } listos para aplicar, o lanza un Error con mensaje para el usuario. */
export function parseConfig(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  if (!data || data.app !== CONFIG_APP || typeof data.settings !== 'object') {
    throw new Error('Este archivo no es una configuración del Calendario 2027.');
  }
  const images = {};
  if (data.images && 'logo' in data.images) images.logo = sanitizeLogo(data.images.logo);
  for (const k of ['top', 'banner']) {
    if (data.images && k in data.images) images[k] = isDataImage(data.images[k]) ? data.images[k] : null;
  }
  return {
    settings: normalizeSettings(data.settings),
    holidays: 'holidays' in data ? sanitizeHolidays(data.holidays) : null,
    images,
    version: data.version,
  };
}

export function downloadJson(obj, filename) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
