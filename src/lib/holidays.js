// Tipos de día y su ciclo al hacer clic.
export const DAY_TYPES = ['official', 'mexico', 'usa'];
export const CYCLE = [null, 'official', 'mexico', 'usa'];

export const TYPE_LABELS = {
  official: 'FERIADO OFICIAL - MÉXICO',
  mexico: 'FERIADO - MÉXICO',
  usa: 'OBSERVED HOLIDAY - USA',
};

export const dayKey = (month1, day) => `${month1}-${day}`;

export function nextType(current) {
  const i = CYCLE.indexOf(current ?? null);
  return CYCLE[(i + 1) % CYCLE.length];
}

const PRESET = {
  official: [[1, 1], [2, 1], [3, 15], [5, 1], [9, 16], [11, 15], [12, 25]],
  mexico: [[1, 6], [2, 14], [3, 25], [3, 26], [3, 27], [4, 30], [5, 5], [5, 10], [5, 15], [11, 2], [12, 12]],
  usa: [[1, 18], [2, 15], [5, 31], [6, 19], [7, 4], [9, 6], [10, 11], [11, 11], [11, 25]],
};

export const DEFAULT_HOLIDAYS = Object.freeze(
  Object.fromEntries(
    Object.entries(PRESET).flatMap(([type, list]) => list.map(([m, d]) => [dayKey(m, d), type])),
  ),
);
