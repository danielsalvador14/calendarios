// Modelo de dominio del calendario. Los valores que llegan de fuera (.json,
// localStorage, SVG) se sanean en config.ts antes de tomar estas formas.

// ---- Hoja ----
export type PagePresetId = 'oficio-mx' | '215x315' | 'folio' | 'legal' | 'carta' | 'custom';

/** Medidas de la hoja en cm. */
export interface Page {
  preset: PagePresetId;
  w: number;
  h: number;
  margin: number;
}

export type SectionKey = 'top' | 'banner' | 'calendar';
/** Porcentaje del área útil que ocupa cada sección (suman 100). */
export type Sections = Record<SectionKey, number>;
export type SectionLimits = Record<SectionKey, { min: number; max: number }>;

// ---- Imágenes ----
export type ImageFit = 'cover' | 'contain';

export interface ImageCfg {
  fit: ImageFit;
  zoom: number;
  x: number;
  y: number;
  radius: number;
  bg: string;
}

/** Logo subido por el usuario (ya saneado). */
export type Logo = { kind: 'svg'; markup: string; name: string } | { kind: 'img'; src: string; name: string };

export interface Images {
  top: string | null;
  banner: string | null;
  logo: Logo | null;
}

export type ImageKey = keyof Images;

// ---- Calendario ----
export type DayType = 'official' | 'mexico' | 'usa';
/** Clave `mes-día` (mes 1–12) → tipo de día. */
export type Holidays = Record<string, DayType>;

export interface CalendarColors {
  pageBg: string;
  calBg: string;
  calText: string;
  monthBar: string;
  monthBarText: string;
  sunday: string;
  border: string;
  official: string;
  mexico: string;
  usa: string;
  year: string;
  accent: string;
}

export type BorderStyle = 'solid' | 'dashed' | 'dotted' | 'none';

export interface BorderCfg {
  width: number;
  style: BorderStyle;
  cellGrid: boolean;
  radius: number;
}

export type MonthBarPos = 'top' | 'bottom';

// ---- Banner publicitario ----
export type AdMode = 'design' | 'image';
export type AdFrame = 'none' | 'double' | 'rounded' | 'stamp';
export type LocStyle = 'badges' | 'columns' | 'list';
export type LogoSource = 'preset' | 'upload' | 'none';
export type LogoPosition = 'left' | 'right';

export interface AdLocation {
  id: string;
  day: string;
  place: string;
}

export interface AdLogoCfg {
  source: LogoSource;
  preset: string;
  size: number;
  position: LogoPosition;
  /** Solo SVG subido: true lo pinta de `color`; false lo deja tal cual se subió. */
  recolor: boolean;
  /** Color del logo, independiente de los colores del banner (íconos prediseñados y SVG recoloreado). */
  color: string;
}

export interface AdType {
  titleFont: string;
  titleSize: number;
  titleBold: boolean;
  titleUpper: boolean;
  bodyFont: string;
  bodySize: number;
  sloganItalic: boolean;
}

export interface AdColors {
  bg: string;
  title: string;
  slogan: string;
  locations: string;
  accent: string;
}

export interface AdSettings {
  mode: AdMode;
  name: string;
  slogan: string;
  locations: AdLocation[];
  logo: AdLogoCfg;
  type: AdType;
  /** Espaciado vertical extra (en unidades del diseño; escala con la altura del banner). */
  spacing: { nameSlogan: number; sloganInfo: number };
  frame: AdFrame;
  locStyle: LocStyle;
  divider: boolean;
  colors: AdColors;
  paletteName: string;
}

// ---- Arte de la imagen principal (generador de prompts) ----
export type ArtStyle = 'foto' | 'ilustracion' | 'estampa' | 'acuarela' | '3d';

export interface ArtPromptCfg {
  /** Tema que escribe el usuario, ej. "Virgen de Guadalupe". */
  subject: string;
  style: ArtStyle;
}

// ---- Exportación ----
/** Resoluciones de exportación permitidas: 360 DPI y sus múltiplos. */
export type ExportDpi = 360 | 720 | 1440;

// ---- Ajustes completos ----
export interface Settings {
  page: Page;
  exportDpi: ExportDpi;
  sections: Sections;
  gapCm: number;
  top: ImageCfg;
  banner: ImageCfg;
  colors: CalendarColors;
  border: BorderCfg;
  monthBarPos: MonthBarPos;
  paletteName: string;
  ad: AdSettings;
  art: ArtPromptCfg;
}
