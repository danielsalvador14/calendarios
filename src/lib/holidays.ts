import type { DayType, Holidays } from './types';

// Tipos de día y su ciclo al hacer clic.
export const DAY_TYPES: readonly DayType[] = ['official', 'mexico', 'usa'];
export const CYCLE: readonly (DayType | null)[] = [null, 'official', 'mexico', 'usa'];

export const isDayType = (v: unknown): v is DayType => (DAY_TYPES as readonly unknown[]).includes(v);

export const TYPE_LABELS: Record<DayType, string> = {
  official: 'FERIADO OFICIAL - MÉXICO',
  mexico: 'FERIADO - MÉXICO',
  usa: 'OBSERVED HOLIDAY - USA',
};

export const dayKey = (month1: number, day: number): string => `${month1}-${day}`;

export function nextType(current: DayType | null | undefined): DayType | null {
  const i = CYCLE.indexOf(current ?? null);
  return CYCLE[(i + 1) % CYCLE.length];
}

const PRESET: Record<DayType, [number, number][]> = {
  official: [[1, 1], [2, 1], [3, 15], [5, 1], [9, 16], [11, 15], [12, 25]],
  mexico: [[1, 6], [2, 14], [3, 25], [3, 26], [3, 27], [4, 30], [5, 5], [5, 10], [5, 15], [11, 2], [12, 12]],
  usa: [[1, 18], [2, 15], [5, 31], [6, 19], [7, 4], [9, 6], [10, 11], [11, 11], [11, 25]],
};

export const DEFAULT_HOLIDAYS: Readonly<Holidays> = Object.freeze(
  Object.fromEntries(
    (Object.entries(PRESET) as [DayType, [number, number][]][]).flatMap(([type, list]) => list.map(([m, d]) => [dayKey(m, d), type])),
  ),
);
