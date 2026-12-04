import { DEFAULT_SETTINGS, isRecord, mergeDeep } from './defaults';
import { DEFAULT_HOLIDAYS, isDayType } from './holidays';
import { newId } from './adDefaults';
import { sanitizeSvg } from './svg';
import { getGeometry, isExportDpi, sanitizePage, setSectionPct } from './dimensions';
import type { Holidays, ImageCfg, Images, Logo, Settings } from './types';

export const CONFIG_APP = 'calendario-2027';
export const CONFIG_VERSION = 1;

const isDataImage = (v: unknown): v is string =>
  typeof v === 'string' && /^data:image\/(png|jpe?g|gif|webp|svg\+xml|avif|bmp);base64,/i.test(v);

/** Devuelve `v` si pertenece al conjunto permitido; si no, el valor por defecto. */
function oneOf<T extends string>(v: string, allowed: readonly T[], def: T): T {
  return (allowed as readonly string[]).includes(v) ? (v as T) : def;
}

const FITS: readonly ImageCfg['fit'][] = ['cover', 'contain'];

function sanitizeImageCfg(cfg: ImageCfg, def: ImageCfg): ImageCfg {
  return { ...cfg, fit: oneOf(cfg.fit, FITS, def.fit) };
}

/** Completa con valores por defecto y corrige datos inválidos (sirve para versiones viejas o futuras). */
export function normalizeSettings(raw: unknown): Settings {
  const D = DEFAULT_SETTINGS;
  const s = mergeDeep(D, raw);

  s.page = sanitizePage(s.page);
  // Configuraciones anteriores (300 DPI fijo, 1440 DPI) o valores fuera de la lista vuelven al valor por defecto
  if (!isExportDpi(s.exportDpi)) s.exportDpi = D.exportDpi;
  const sum = s.sections.top + s.sections.banner + s.sections.calendar;
  if (Math.abs(sum - 100) > 0.5) s.sections = { ...D.sections };
  // Asegura que las secciones respeten los límites de la hoja/margen actuales
  s.sections = setSectionPct(s.sections, 'calendar', s.sections.calendar, getGeometry(s.page).limits);

  // Valores de conjunto cerrado: mergeDeep solo garantiza que sean texto
  s.top = sanitizeImageCfg(s.top, D.top);
  s.banner = sanitizeImageCfg(s.banner, D.banner);
  s.border = { ...s.border, style: oneOf(s.border.style, ['solid', 'dashed', 'dotted', 'none'], D.border.style) };
  s.monthBarPos = oneOf(s.monthBarPos, ['top', 'bottom'], D.monthBarPos);
  s.art = {
    subject: s.art.subject.slice(0, 500),
    style: oneOf(s.art.style, ['foto', 'ilustracion', 'estampa', 'acuarela', '3d'], D.art.style),
  };

  const ad = s.ad;
  const locs: unknown = ad.locations;
  s.ad = {
    ...ad,
    mode: oneOf(ad.mode, ['design', 'image'], D.ad.mode),
    frame: oneOf(ad.frame, ['none', 'double', 'rounded', 'stamp'], D.ad.frame),
    locStyle: oneOf(ad.locStyle, ['badges', 'columns', 'list'], D.ad.locStyle),
    logo: {
      ...ad.logo,
      source: oneOf(ad.logo.source, ['preset', 'upload', 'none'], D.ad.logo.source),
      position: oneOf(ad.logo.position, ['left', 'right'], D.ad.logo.position),
    },
    locations: (Array.isArray(locs) ? (locs as unknown[]) : D.ad.locations).filter(isRecord).map((l) => ({
      id: typeof l.id === 'string' ? l.id : newId(),
      day: String(l.day ?? ''),
      place: String(l.place ?? ''),
    })),
  };
  return s;
}

export function sanitizeHolidays(raw: unknown): Holidays {
  if (!isRecord(raw)) return { ...DEFAULT_HOLIDAYS };
  const out: Holidays = {};
  for (const [k, v] of Object.entries(raw)) {
    if (/^(1[0-2]|[1-9])-([1-9]|[12]\d|3[01])$/.test(k) && isDayType(v)) out[k] = v;
  }
  return out;
}

/** Valida un logo guardado (archivo .json o localStorage); el SVG se vuelve a limpiar (lanza si es inválido). */
export function sanitizeLogo(logo: unknown): Logo | null {
  if (!isRecord(logo)) return null;
  const name = String(logo.name ?? 'logo');
  if (logo.kind === 'svg' && typeof logo.markup === 'string') return { kind: 'svg', markup: sanitizeSvg(logo.markup), name };
  if (logo.kind === 'img' && isDataImage(logo.src)) return { kind: 'img', src: logo.src, name };
  return null;
}

export interface ConfigFile {
  app: typeof CONFIG_APP;
  version: number;
  exportedAt: string;
  settings: Settings;
  holidays: Holidays;
  images: Partial<Images>;
}

export function buildConfig({
  settings,
  holidays,
  images,
  includePhotos,
}: {
  settings: Settings;
  holidays: Holidays;
  images: Images;
  includePhotos: boolean;
}): ConfigFile {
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

export interface ParsedConfig {
  settings: Settings;
  holidays: Holidays | null;
  images: Partial<Images>;
  version: unknown;
}

/** Devuelve { settings, holidays, images } listos para aplicar, o lanza un Error con mensaje para el usuario. */
export function parseConfig(text: string): ParsedConfig {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  if (!isRecord(data) || data.app !== CONFIG_APP || typeof data.settings !== 'object') {
    throw new Error('Este archivo no es una configuración del Calendario 2027.');
  }
  const images: Partial<Images> = {};
  const rawImages = isRecord(data.images) ? data.images : null;
  if (rawImages && 'logo' in rawImages) images.logo = sanitizeLogo(rawImages.logo);
  for (const k of ['top', 'banner'] as const) {
    if (rawImages && k in rawImages) {
      const v = rawImages[k];
      images[k] = isDataImage(v) ? v : null;
    }
  }
  return {
    settings: normalizeSettings(data.settings),
    holidays: 'holidays' in data ? sanitizeHolidays(data.holidays) : null,
    images,
    version: data.version,
  };
}

export function downloadJson(obj: unknown, filename: string): void {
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
