// Extrae la paleta de una imagen y propone temas de color para el calendario y el banner.
//
// Cómo elige un diseñador (y cómo lo hace este código):
// 1. Toma los colores de la propia imagen, no inventados: así el calendario "pertenece" al arte.
// 2. Aplica la regla 60-30-10: 60 % un fondo neutro/claro, 30 % el color dominante (barras de mes,
//    año) y 10 % un acento (estaciones, detalles), que es lo que guía la vista.
// 3. Regula la luminosidad, no el tono: el tono sale de la imagen; la claridad y saturación se
//    ajustan para que el texto sea legible (contraste WCAG) y el color aguante la impresión.
// 4. Los feriados conservan su significado (rojo / verde / azul) para no confundir al lector.
import { contrast, hsl, readableText } from './colors';
import { ensureContrast, readableAdColors } from './adDefaults';
import type { AdColors, CalendarColors } from './types';

// ---------- Espacio de color OKLab (perceptual: distancias ≈ diferencias que ve el ojo) ----------
type Vec3 = [number, number, number];

const toLinear = (v: number) => {
  v /= 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (v: number) => {
  const s = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, s)) * 255);
};

function rgbToOklab(r: number, g: number, b: number): Vec3 {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToRgb([L, a, b]: Vec3): Vec3 {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

const dist2 = (p: Vec3, q: Vec3) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l: l * 100 };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: s * 100, l: l * 100 };
}

const toHex = ([r, g, b]: Vec3) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');

// ---------- Extracción ----------
export interface Swatch {
  hex: string;
  /** Proporción de la imagen que ocupa (0–1). */
  weight: number;
  /** Croma OKLab (0 = gris; ~0.3 = muy saturado). */
  chroma: number;
  h: number;
  s: number;
  l: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    img.src = src;
  });
}

/**
 * Obtiene los colores principales de una imagen (k-means en OKLab sobre una miniatura).
 * Determinista: la misma imagen siempre da la misma paleta.
 */
export async function extractPalette(src: string, k = 7): Promise<Swatch[]> {
  const img = await loadImage(src);
  const side = 128;
  const sc = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * sc));
  const h = Math.max(1, Math.round(img.naturalHeight * sc));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('El navegador no permite leer la imagen.');
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  // Píxeles opacos en OKLab + histograma grueso (4 bits por canal) para sembrar el k-means
  const pts: Vec3[] = [];
  const buckets = new Map<number, { n: number; sum: Vec3 }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const p = rgbToOklab(data[i], data[i + 1], data[i + 2]);
    pts.push(p);
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const b = buckets.get(key) ?? { n: 0, sum: [0, 0, 0] };
    b.n++;
    b.sum[0] += p[0];
    b.sum[1] += p[1];
    b.sum[2] += p[2];
    buckets.set(key, b);
  }
  if (!pts.length) return [];

  const centers: Vec3[] = [];
  for (const b of [...buckets.values()].sort((x, y) => y.n - x.n)) {
    const c: Vec3 = [b.sum[0] / b.n, b.sum[1] / b.n, b.sum[2] / b.n];
    if (centers.every((o) => dist2(o, c) > 0.07 ** 2)) centers.push(c);
    if (centers.length === k) break;
  }

  // Lloyd
  const assign = new Uint8Array(pts.length);
  for (let it = 0; it < 12; it++) {
    const sums = centers.map((): Vec3 => [0, 0, 0]);
    const counts = new Array<number>(centers.length).fill(0);
    pts.forEach((p, i) => {
      let best = 0;
      let bd = Infinity;
      centers.forEach((c, j) => {
        const d = dist2(p, c);
        if (d < bd) {
          bd = d;
          best = j;
        }
      });
      assign[i] = best;
      counts[best]++;
      sums[best][0] += p[0];
      sums[best][1] += p[1];
      sums[best][2] += p[2];
    });
    centers.forEach((c, j) => {
      if (counts[j]) centers[j] = [sums[j][0] / counts[j], sums[j][1] / counts[j], sums[j][2] / counts[j]];
      else centers[j] = c;
    });
  }

  const counts = new Array<number>(centers.length).fill(0);
  assign.forEach((j) => counts[j]++);
  return centers
    .map((c, j) => {
      const rgb = oklabToRgb(c);
      return { hex: toHex(rgb), weight: counts[j] / pts.length, chroma: Math.hypot(c[1], c[2]), ...rgbToHsl(...rgb) };
    })
    .filter((s) => s.weight > 0.005)
    .sort((a, b) => b.weight - a.weight);
}

// ---------- Temas ----------
interface Hsl {
  h: number;
  s: number;
  l: number;
}

export interface ImageTheme {
  name: string;
  /** Explicación breve del criterio de diseño. */
  hint: string;
  colors: Omit<CalendarColors, 'pageBg'>;
  ad: AdColors;
  /** Redondeo de meses sugerido (px). */
  radius: number;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const hueDist = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};
const maxBy = <T>(arr: readonly T[], score: (x: T) => number): T | undefined =>
  arr.reduce<T | undefined>((best, x) => (best === undefined || score(x) > score(best) ? x : best), undefined);

/** Colores con suficiente "color" para usarse como protagonistas (ni grises ni casi blanco/negro). */
const isChromatic = (s: Swatch) => s.chroma >= 0.045 && s.l > 10 && s.l < 92;

/** Feriados: mismo significado en todos los temas (rojo / verde / azul), listos para imprimir. */
const HOLIDAYS = { official: hsl(354, 76, 45), mexico: hsl(142, 55, 33), usa: hsl(218, 72, 44) };

function finishCalendar(c: Omit<CalendarColors, 'pageBg' | 'monthBarText'>): Omit<CalendarColors, 'pageBg'> {
  return {
    ...c,
    calText: ensureContrast(c.calText, c.calBg, 7),
    sunday: ensureContrast(c.sunday, c.calBg, 4.5),
    year: ensureContrast(c.year, c.calBg, 3),
    accent: ensureContrast(c.accent, c.calBg, 3),
    monthBarText: readableText(c.monthBar),
  };
}

/** Propone 3 temas (armonía, contraste y vibrante) a partir de la paleta de la imagen. */
export function suggestThemes(swatches: readonly Swatch[]): ImageTheme[] {
  const chroma = swatches.filter(isChromatic);

  // Dominante: mucha presencia y algo de color. Si la imagen es gris, se usa un azul pizarra neutro.
  const P: Hsl = maxBy(chroma, (x) => x.weight * (0.4 + x.chroma * 5)) ?? { h: 215, s: 25, l: 35 };
  // Secundario: el siguiente color importante con un tono distinto al dominante.
  const S: Hsl =
    maxBy(
      chroma.filter((x) => hueDist(x.h, P.h) >= 30),
      (x) => x.weight * x.chroma,
    ) ?? { h: P.h + 35, s: Math.max(P.s, 55), l: 45 };
  // Complementario: el color de la imagen más alejado en el círculo cromático (o el opuesto teórico).
  const C: Hsl =
    maxBy(
      chroma.filter((x) => hueDist(x.h, P.h) >= 90),
      (x) => Math.sqrt(x.weight) * x.chroma * hueDist(x.h, P.h),
    ) ?? { h: P.h + 180, s: Math.max(P.s, 70), l: 50 };
  // Vibrantes: los más saturados aunque ocupen poco.
  const V: Hsl = maxBy(chroma, (x) => x.chroma * Math.sqrt(x.weight)) ?? P;
  const V2: Hsl =
    maxBy(
      chroma.filter((x) => hueDist(x.h, V.h) >= 30),
      (x) => x.chroma * Math.sqrt(x.weight),
    ) ?? { h: V.h + 40, s: Math.max(V.s, 75), l: 50 };

  // 1) Armonía: tonos de la imagen, sereno y elegante (60 % fondo tintado, 30 % dominante, 10 % secundario)
  const hBar = hsl(P.h, clamp(P.s, 45, 85), clamp(P.l, 28, 40));
  const hAccent = hsl(S.h, clamp(S.s, 55, 90), clamp(S.l, 38, 50));
  const hText = hsl(P.h, 35, 14);
  const armonia: ImageTheme = {
    name: 'Armonía',
    hint: 'Los mismos tonos de la imagen. Fondo tintado, barras en el color dominante y el secundario como acento.',
    radius: 6,
    colors: finishCalendar({
      calBg: hsl(P.h, clamp(P.s * 0.6, 20, 55), 97),
      calText: hText,
      monthBar: hBar,
      border: hsl(P.h, clamp(P.s * 0.5, 20, 40), 80),
      sunday: hsl(4, 80, 46),
      year: hBar,
      accent: hAccent,
      ...HOLIDAYS,
    }),
    ad: readableAdColors({
      bg: hsl(P.h, clamp(P.s * 0.7, 30, 70), 93),
      title: hBar,
      slogan: hsl(S.h, clamp(S.s, 45, 80), 30),
      locations: hText,
      accent: hAccent,
    }),
  };

  // 2) Contraste: dominante muy profundo + su complementario como acento. Máximo impacto y lectura.
  const cBar = hsl(P.h, clamp(P.s, 50, 80), 22);
  const cAccent = hsl(C.h, clamp(C.s, 70, 95), 45);
  const contraste: ImageTheme = {
    name: 'Contraste',
    hint: 'Color dominante oscuro con su complementario de la imagen como acento. Fondo blanco: máxima legibilidad.',
    radius: 2,
    colors: finishCalendar({
      calBg: '#ffffff',
      calText: hsl(P.h, 30, 12),
      monthBar: cBar,
      border: hsl(P.h, 15, 78),
      sunday: hsl(4, 82, 45),
      year: cAccent,
      accent: cAccent,
      ...HOLIDAYS,
    }),
    ad: readableAdColors({
      bg: cBar,
      title: hsl(C.h, clamp(C.s, 75, 100), 62),
      slogan: '#ffffff',
      locations: hsl(P.h, 30, 94),
      accent: hsl(C.h, clamp(C.s, 75, 100), 58),
    }),
  };

  // 3) Vibrante: los colores más intensos de la imagen, saturados al máximo imprimible.
  const vBar = hsl(V.h, clamp(V.s, 80, 100), clamp(V.l, 42, 50));
  const vAdBg = hsl(V.h, clamp(V.s, 75, 100), 50);
  const vInk = contrast(vAdBg, '#ffffff') >= 3 ? '#ffffff' : hsl(V.h, 60, 12);
  const vibrante: ImageTheme = {
    name: 'Vibrante',
    hint: 'Los colores más intensos de la imagen, saturados. Festivo y llamativo; ideal para arte muy colorido.',
    radius: 10,
    colors: finishCalendar({
      calBg: hsl(V2.h, 65, 97),
      calText: hsl(V.h, 45, 15),
      monthBar: vBar,
      border: hsl(V.h, 60, 72),
      sunday: hsl(4, 85, 46),
      year: hsl(V.h, clamp(V.s, 80, 100), 40),
      accent: hsl(V2.h, clamp(V2.s, 75, 100), 46),
      ...HOLIDAYS,
    }),
    ad: readableAdColors({
      bg: vAdBg,
      title: vInk,
      slogan: vInk,
      locations: vInk,
      accent: hsl(V2.h, clamp(V2.s, 80, 100), vInk === '#ffffff' ? 80 : 30),
    }),
  };

  return [armonia, contraste, vibrante];
}
