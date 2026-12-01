// Índice del panel izquierdo: secciones de la galería, ajustes buscables y motor de búsqueda.
// Cada `label` de SETTINGS_INDEX debe coincidir con el texto de la etiqueta del control
// (atributo `data-setting-label`, ver `anchor` en components/ui.tsx) para poder saltar a él.

export type PanelSectionId = 'top' | 'banner' | 'page' | 'proportions' | 'colors' | 'borders' | 'holidays' | 'config';

/** Pestañas del editor del banner (AdPanel). */
export type AdTab = 'content' | 'logo' | 'type' | 'layout' | 'colors';

export const AD_TABS: readonly { value: AdTab; label: string }[] = [
  { value: 'content', label: 'Textos' },
  { value: 'logo', label: 'Logo' },
  { value: 'type', label: 'Fuentes' },
  { value: 'layout', label: 'Diseño' },
  { value: 'colors', label: 'Colores' },
];

export interface PanelSectionMeta {
  id: PanelSectionId;
  title: string;
  description: string;
  /** Sinónimos para el buscador. */
  keywords: string;
}

export const PANEL_SECTIONS: readonly PanelSectionMeta[] = [
  { id: 'top', title: 'Imagen principal', description: 'Foto o arte, encuadre y prompt para IA', keywords: 'arte foto imagen superior ia prompt gemini' },
  { id: 'banner', title: 'Banner publicitario', description: 'Negocio, lema, ubicaciones, logo y fuentes', keywords: 'publicidad anuncio negocio tianguis logo' },
  { id: 'page', title: 'Hoja y margen', description: 'Tamaño de papel y margen exterior', keywords: 'pagina papel carta oficio a4 tamaño margen impresion' },
  { id: 'proportions', title: 'Proporciones', description: 'Altura de imagen, banner y calendario', keywords: 'altura reparto secciones porcentaje cm separacion' },
  { id: 'colors', title: 'Colores del calendario', description: 'Paletas y colores de meses y feriados', keywords: 'paleta color tema calendario' },
  { id: 'borders', title: 'Bordes y estilo', description: 'Bordes, redondeo y barra del mes', keywords: 'borde linea grosor estilo cuadricula' },
  { id: 'holidays', title: 'Días feriados', description: 'Feriados oficiales, México y USA', keywords: 'feriado festivo holiday dias' },
  { id: 'config', title: 'Configuración', description: 'Guardar, cargar o restablecer todo', keywords: 'json guardar cargar respaldo importar exportar restablecer' },
];

export const sectionMeta = (id: PanelSectionId): PanelSectionMeta => PANEL_SECTIONS.find((s) => s.id === id) ?? PANEL_SECTIONS[0];

export interface SettingEntry {
  section: PanelSectionId;
  /** Texto exacto de la etiqueta del control en el panel. */
  label: string;
  /** Pestaña del banner donde vive el ajuste. */
  tab?: AdTab;
  /** Aclaración que se muestra en el resultado (ej. "solo en modo Editor dinámico"). */
  hint?: string;
  keywords?: string;
}

const t = (section: PanelSectionId, label: string, keywords?: string, extra?: Pick<SettingEntry, 'tab' | 'hint'>): SettingEntry => ({
  section,
  label,
  keywords,
  ...extra,
});

const ad = (tab: AdTab, label: string, keywords?: string): SettingEntry => t('banner', label, keywords, { tab, hint: `Editor dinámico · pestaña ${AD_TABS.find((x) => x.value === tab)?.label}` });

export const SETTINGS_INDEX: readonly SettingEntry[] = [
  // Imagen principal
  t('top', 'Subir imagen', 'foto cargar cambiar quitar archivo'),
  t('top', 'Generar arte con IA', 'prompt gemini nano banana estilo inteligencia artificial'),
  t('top', 'Temas sugeridos por la imagen', 'paleta colores detectados tema', { hint: 'Aparece al subir una imagen' }),
  t('top', 'Ajuste', 'cover contain cubrir contener encuadre'),
  t('top', 'Zoom', 'acercar escala'),
  t('top', 'Posición X', 'horizontal encuadre mover'),
  t('top', 'Posición Y', 'vertical encuadre mover'),
  t('top', 'Bordes redondeados', 'esquinas radio redondeo'),
  t('top', 'Fondo de la sección', 'color fondo'),

  // Banner
  t('banner', 'Tipo de banner', 'modo editor dinamico imagen propia foto'),
  ad('content', 'Nombre del negocio', 'titulo empresa texto'),
  ad('content', 'Espacio entre nombre y lema', 'separacion interlineado'),
  ad('content', 'Lema / Eslogan', 'slogan frase texto'),
  ad('content', 'Espacio entre lema y ubicaciones', 'separacion interlineado'),
  ad('content', 'Ubicaciones en tianguis', 'lugares dias direcciones agregar'),
  ad('logo', 'Íconos prediseñados', 'logo icono trigo semillas costal bascula canasta mazorca'),
  ad('logo', 'Logo propio (.svg o .png)', 'subir logo marca archivo'),
  ad('logo', 'Recolorear SVG con el color del logo', 'color logo'),
  ad('logo', 'Color del logo', 'color logo icono negro'),
  ad('logo', 'Tamaño del logo', 'escala'),
  ad('logo', 'Posición', 'logo izquierda derecha'),
  ad('type', 'Título del negocio', 'fuente tipografia letra'),
  ad('type', 'Tamaño del título', 'fuente letra'),
  ad('type', 'Negrita', 'bold fuente titulo'),
  ad('type', 'Mayúsculas', 'uppercase fuente titulo'),
  ad('type', 'Lema y ubicaciones', 'fuente tipografia letra'),
  ad('type', 'Tamaño del lema y ubicaciones', 'fuente letra'),
  ad('type', 'Lema en cursiva', 'italica fuente'),
  ad('layout', 'Marco / borde', 'doble linea esquinas sello etiqueta'),
  ad('layout', 'Ubicaciones', 'pastillas columnas lista pin estilo'),
  ad('layout', 'Separador decorativo', 'linea divisor'),
  ad('colors', 'Paletas del banner', 'paleta color tema'),
  ad('colors', 'Fondo del banner', 'color'),
  ad('colors', 'Color del título', 'color texto'),
  ad('colors', 'Color del lema', 'color texto'),
  ad('colors', 'Color de las ubicaciones', 'color texto'),
  ad('colors', 'Color de bordes y detalles', 'color acento borde dia ubicaciones divisor'),

  // Hoja
  t('page', 'Tamaño de hoja', 'papel carta oficio a4 tabloide medida personalizado'),
  t('page', 'Ancho', 'medida personalizado mm', { hint: 'Con tamaño personalizado' }),
  t('page', 'Alto', 'medida personalizado mm', { hint: 'Con tamaño personalizado' }),
  t('page', 'Margen exterior (4 lados)', 'margen borde impresion sangrado'),

  // Proporciones
  t('proportions', 'Altura: Imagen principal', 'proporcion porcentaje cm'),
  t('proportions', 'Altura: Banner publicidad', 'proporcion porcentaje cm'),
  t('proportions', 'Altura: Calendario', 'proporcion porcentaje cm'),
  t('proportions', 'Alturas rápidas del calendario', '14 15 16 17 cm preset'),
  t('proportions', 'Separación entre secciones', 'espacio gap'),

  // Colores
  t('colors', 'Paletas predefinidas', 'paleta tema combinacion'),
  t('colors', 'Fondo calendario', 'color'),
  t('colors', 'Texto / números', 'color dias'),
  t('colors', 'Barra de mes', 'color encabezado'),
  t('colors', 'Texto barra mes', 'color encabezado'),
  t('colors', 'Domingos', 'color'),
  t('colors', 'Bordes', 'color lineas'),
  t('colors', 'Año 2027', 'color titulo'),
  t('colors', 'Estaciones', 'color acento primavera verano otoño invierno'),
  t('colors', 'Feriado oficial', 'color festivo'),
  t('colors', 'Feriado México', 'color festivo'),
  t('colors', 'Holiday USA', 'color festivo'),
  t('colors', 'Fondo hoja/margen', 'color pagina'),

  // Bordes
  t('borders', 'Estilo de borde', 'solido guiones puntos linea'),
  t('borders', 'Grosor de borde', 'ancho linea'),
  t('borders', 'Redondeo de meses', 'esquinas radio'),
  t('borders', 'Cuadrícula entre días', 'lineas celdas'),
  t('borders', 'Barra del mes', 'arriba abajo posicion encabezado'),

  // Feriados
  t('holidays', 'Feriados marcados', 'conteo oficial mexico usa festivos'),

  // Configuración
  t('config', 'Archivo de configuración', 'json descargar cargar guardar respaldo'),
  t('config', 'Incluir fotos (imagen principal y banner)', 'json imagenes'),
];

/** Acción ejecutable desde el buscador (la define el panel con sus handlers). */
export interface QuickAction {
  id: string;
  label: string;
  keywords?: string;
  section?: PanelSectionId;
  run: () => void;
}

export type SearchResult =
  | { kind: 'action'; action: QuickAction; score: number }
  | { kind: 'section'; section: PanelSectionMeta; score: number }
  | { kind: 'setting'; entry: SettingEntry; score: number };

/** Minúsculas y sin acentos, para buscar "dias" y encontrar "Días". */
export const normalizeText = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

/**
 * Puntaje de coincidencia (menor = mejor) o null si no coincide.
 * Todas las palabras de la búsqueda deben aparecer en la etiqueta, la sección o los sinónimos.
 */
function score(query: string, words: string[], label: string, extra: string): number | null {
  const l = normalizeText(label);
  const hay = `${l} ${normalizeText(extra)}`;
  if (!words.every((w) => hay.includes(w))) return null;
  if (l.startsWith(query)) return 0;
  if (words.every((w) => l.includes(w))) return 1;
  return 2;
}

const MAX_RESULTS = 60;

/**
 * Busca secciones, acciones rápidas y ajustes. El orden de salida es el de presentación:
 * secciones, acciones y ajustes agrupados por sección (los grupos con mejor puntaje primero).
 */
export function searchPanel(rawQuery: string, actions: readonly QuickAction[]): SearchResult[] {
  const query = normalizeText(rawQuery);
  const words = query.split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  const byScore = <T extends { score: number }>(a: T, b: T) => a.score - b.score;

  const sections: SearchResult[] = PANEL_SECTIONS.flatMap((section) => {
    const s = score(query, words, section.title, `${section.description} ${section.keywords}`);
    return s === null ? [] : [{ kind: 'section' as const, section, score: s }];
  }).sort(byScore);

  const quick: SearchResult[] = actions
    .flatMap((action) => {
      // Solo etiqueta y sinónimos: con el título de la sección, "color" traería todas las paletas
      const s = score(query, words, action.label, action.keywords ?? '');
      return s === null ? [] : [{ kind: 'action' as const, action, score: s }];
    })
    .sort(byScore);

  const settings = SETTINGS_INDEX.flatMap((entry) => {
    const s = score(query, words, entry.label, `${entry.keywords ?? ''} ${sectionMeta(entry.section).title} ${entry.hint ?? ''}`);
    return s === null ? [] : [{ kind: 'setting' as const, entry, score: s }];
  });
  // Agrupa por sección, ordenando los grupos por su mejor puntaje (y por el orden del panel si empatan)
  const groupOrder = PANEL_SECTIONS.map((sec, i) => ({
    id: sec.id,
    i,
    best: Math.min(...settings.filter((r) => r.entry.section === sec.id).map((r) => r.score)),
  }))
    .filter((g) => Number.isFinite(g.best))
    .sort((a, b) => a.best - b.best || a.i - b.i);
  const grouped: SearchResult[] = groupOrder.flatMap((g) => settings.filter((r) => r.entry.section === g.id).sort(byScore));

  return [...sections, ...quick, ...grouped].slice(0, MAX_RESULTS);
}
