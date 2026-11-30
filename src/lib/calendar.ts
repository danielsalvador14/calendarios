export const YEAR = 2027;

export const MONTHS: readonly { es: string; en: string }[] = [
  { es: 'ENERO', en: 'jan' },
  { es: 'FEBRERO', en: 'feb' },
  { es: 'MARZO', en: 'mar' },
  { es: 'ABRIL', en: 'apr' },
  { es: 'MAYO', en: 'may' },
  { es: 'JUNIO', en: 'jun' },
  { es: 'JULIO', en: 'jul' },
  { es: 'AGOSTO', en: 'aug' },
  { es: 'SEPTIEMBRE', en: 'sep' },
  { es: 'OCTUBRE', en: 'oct' },
  { es: 'NOVIEMBRE', en: 'nov' },
  { es: 'DICIEMBRE', en: 'dec' },
];

export const WEEK_ES = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
export const WEEK_EN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export type SeasonKey = 'spring' | 'summer' | 'autumn' | 'winter';

export const SEASONS: readonly { date: string; label: string; key: SeasonKey }[] = [
  { date: 'MAR 20', label: 'Inicia Primavera', key: 'spring' },
  { date: 'JUN 21', label: 'Inicia Verano', key: 'summer' },
  { date: 'SEP 23', label: 'Inicia Otoño', key: 'autumn' },
  { date: 'DIC 21', label: 'Inicia Invierno', key: 'winter' },
];

/** Días de una celda: [] vacía, [d] un día, [d, d+7] celda dividida. */
export type DayCellDays = number[];
/** 5 filas × 7 columnas. */
export type MonthGrid = DayCellDays[][];

/**
 * Genera la cuadrícula de un mes con objetos Date reales.
 * Devuelve siempre 5 filas x 7 columnas. Cada celda es un arreglo de días:
 *   []        -> celda vacía
 *   [d]       -> un día
 *   [d, d+7]  -> celda dividida (la 6ª semana se pliega sobre la 5ª, ej. 24/31)
 * monthIndex: 0-11
 */
export function buildMonth(year: number, monthIndex: number): MonthGrid {
  const firstWeekday = new Date(year, monthIndex, 1).getDay(); // 0 = domingo
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = Array<number | null>(42).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells[firstWeekday + d - 1] = d;

  const rows: MonthGrid = [];
  for (let r = 0; r < 5; r++) {
    rows.push(cells.slice(r * 7, r * 7 + 7).map((d) => (d ? [d] : [])));
  }
  for (let c = 0; c < 7; c++) {
    const extra = cells[35 + c];
    if (extra) rows[4][c].push(extra);
  }
  return rows;
}

export const buildYear = (year: number = YEAR): MonthGrid[] => MONTHS.map((_, i) => buildMonth(year, i));
