import { hsl, contrast, luminance, mix, pick, rand } from './colors';
import type { AdColors, AdSettings } from './types';

let seq = 0;
export const newId = (): string => `loc-${Date.now().toString(36)}-${(seq++).toString(36)}`;

export const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export const DEFAULT_AD: AdSettings = {
  mode: 'design',
  name: 'Semillas y Cereales Nacho',
  slogan: 'Hacemos clientes para hacer amigos.',
  locations: [
    { id: 'l1', day: 'Lunes', place: 'Hornos' },
    { id: 'l2', day: 'Martes', place: 'Insurgentes' },
    { id: 'l3', day: 'Miércoles', place: 'Rancho Nuevo' },
    { id: 'l4', day: 'Viernes', place: 'Jardines de los Poetas' },
    { id: 'l5', day: 'Domingo', place: 'Palmita' },
  ],
  logo: { source: 'preset', preset: 'brand', size: 100, position: 'left', recolor: false, color: '#000000' },
  type: {
    titleFont: 'Lobster',
    titleSize: 100,
    titleBold: true,
    titleUpper: false,
    bodyFont: 'Montserrat',
    bodySize: 100,
    sloganItalic: true,
  },
  spacing: { nameSlogan: 2, sloganInfo: 0 },
  frame: 'rounded',
  locStyle: 'columns',
  divider: true,
  colors: {
    bg: '#fbf3e1',
    title: '#7a2e0e',
    slogan: '#8a4b12',
    locations: '#3b2614',
    accent: '#b7791f',
  },
  paletteName: 'Tierra y trigo',
};

/** Ajusta `fg` hacia blanco o negro hasta alcanzar el contraste mínimo sobre `bg`. */
export function ensureContrast(fg: string, bg: string, min = 4.5): string {
  if (contrast(fg, bg) >= min) return fg;
  const target = luminance(bg) > 0.35 ? '#000000' : '#ffffff';
  for (let t = 0.1; t <= 1.001; t += 0.1) {
    const c = mix(fg, target, t);
    if (contrast(c, bg) >= min) return c;
  }
  return target;
}

const AD_GENERATORS: Record<string, () => AdColors> = {
  'Tierra y trigo': () => {
    const h = rand(30, 45);
    return { bg: hsl(h, rand(60, 80), rand(91, 95)), title: hsl(rand(12, 24), 70, 26), slogan: hsl(rand(22, 32), 65, 32), locations: hsl(25, 45, 18), accent: hsl(rand(32, 40), 80, 40) };
  },
  'Verde mercado': () =>
    Math.random() < 0.5
      ? { bg: hsl(rand(85, 120), rand(35, 55), rand(92, 95)), title: hsl(rand(135, 150), 65, 22), slogan: hsl(rand(95, 110), 55, 28), locations: hsl(140, 40, 15), accent: hsl(rand(30, 42), 85, 42) }
      : { bg: hsl(rand(135, 155), rand(45, 60), rand(18, 24)), title: hsl(rand(48, 56), 95, 62), slogan: hsl(rand(80, 95), 55, 82), locations: '#ffffff', accent: hsl(rand(42, 52), 92, 55) },
  'Tianguis vibrante': () =>
    Math.random() < 0.5
      ? { bg: hsl(rand(45, 52), 96, rand(56, 62)), title: hsl(rand(350, 360), 85, 36), slogan: hsl(rand(10, 20), 85, 28), locations: hsl(20, 60, 14), accent: hsl(rand(330, 345), 80, 40) }
      : { bg: hsl(rand(350, 358), 78, rand(36, 42)), title: hsl(rand(46, 54), 100, 62), slogan: '#ffffff', locations: '#ffffff', accent: hsl(rand(44, 52), 100, 58) },
  'Azul limpio': () => {
    const h = rand(200, 222);
    return { bg: pick(['#ffffff', hsl(h, 60, 97)]), title: hsl(h, 75, 28), slogan: hsl(h - 10, 70, 36), locations: hsl(h, 40, 18), accent: hsl(h, 80, 44) };
  },
  'Café y crema': () => ({ bg: hsl(rand(20, 30), rand(35, 45), rand(15, 20)), title: hsl(rand(38, 46), 85, 68), slogan: hsl(38, 50, 86), locations: '#f8f1e4', accent: hsl(rand(32, 40), 80, 55) }),
};

export const AD_PALETTE_NAMES: readonly string[] = Object.keys(AD_GENERATORS);

export function generateAdPalette(name: string = pick(AD_PALETTE_NAMES)): { name: string; colors: AdColors } {
  const c = (AD_GENERATORS[name] ?? AD_GENERATORS[AD_PALETTE_NAMES[0]])();
  return { name, colors: readableAdColors(c) };
}

/** Garantiza legibilidad para impresión ajustando cada color contra el fondo del banner. */
export function readableAdColors(c: AdColors): AdColors {
  return {
    bg: c.bg,
    title: ensureContrast(c.title, c.bg, 4.5),
    slogan: ensureContrast(c.slogan, c.bg, 4.5),
    locations: ensureContrast(c.locations, c.bg, 7),
    accent: ensureContrast(c.accent, c.bg, 3),
  };
}
