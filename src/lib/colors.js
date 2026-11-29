// Utilidades de color + generador de paletas armónicas.

export function hsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.min(100, Math.max(0, s)) / 100;
  l = Math.min(100, Math.max(0, l)) / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return '#' + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Texto blanco salvo que el fondo sea demasiado claro. */
export function readableText(bg, dark = '#111827') {
  return contrast(bg, '#ffffff') >= 2.6 ? '#ffffff' : dark;
}

/** Mezcla un color con otro (t = 0..1). */
export function mix(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const holidaySet = (l = 42) => ({
  official: hsl(rand(350, 360), rand(72, 82), l),
  mexico: hsl(rand(132, 150), rand(50, 62), l - 8),
  usa: hsl(rand(210, 224), rand(65, 78), l - 2),
});

const GENERATORS = {
  'Cálido': () => {
    const h = rand(0, 40);
    return {
      calBg: hsl(h + 25, 70, 97),
      calText: hsl(h, 35, 16),
      monthBar: hsl(h, rand(70, 85), rand(38, 46)),
      border: hsl(h + 10, 45, 78),
      sunday: hsl(rand(2, 14), 85, 46),
      year: hsl(h, 75, 34),
      accent: hsl(h + 32, 88, 48),
      ...holidaySet(),
    };
  },
  Corporativo: () => {
    const h = rand(195, 235);
    return {
      calBg: '#ffffff',
      calText: hsl(h, 25, 14),
      monthBar: hsl(h, rand(45, 70), rand(20, 30)),
      border: hsl(h, 15, 78),
      sunday: hsl(rand(0, 10), 75, 47),
      year: hsl(h, 60, 24),
      accent: hsl(h + rand(150, 200), 72, 48),
      ...holidaySet(),
    };
  },
  Pastel: () => {
    const h = rand(0, 360);
    return {
      calBg: hsl(h, 60, 97),
      calText: hsl(h, 30, 22),
      monthBar: hsl(h, rand(50, 65), rand(76, 82)),
      border: hsl(h, 35, 82),
      sunday: hsl(rand(0, 15), 70, 52),
      year: hsl(h, 45, 42),
      accent: hsl(h + 120, 55, 58),
      official: hsl(355, 62, 58),
      mexico: hsl(145, 40, 46),
      usa: hsl(215, 55, 55),
    };
  },
  'Alto contraste': () => {
    const h = rand(0, 360);
    if (Math.random() < 0.5) {
      return {
        calBg: '#111113',
        calText: '#ffffff',
        monthBar: hsl(h, 90, 50),
        border: '#3f3f46',
        sunday: hsl(8, 95, 60),
        year: hsl(h, 90, 60),
        accent: hsl(h + 180, 90, 60),
        ...holidaySet(46),
      };
    }
    return {
      calBg: '#ffffff',
      calText: '#000000',
      monthBar: '#000000',
      border: '#000000',
      sunday: hsl(4, 90, 45),
      year: '#000000',
      accent: hsl(h, 90, 45),
      ...holidaySet(),
    };
  },
  Complementario: () => {
    const h = rand(0, 360);
    return {
      calBg: hsl(h, 25, 98),
      calText: hsl(h, 30, 15),
      monthBar: hsl(h, 60, 34),
      border: hsl(h, 25, 80),
      sunday: hsl(4, 80, 48),
      year: hsl(h + 180, 65, 38),
      accent: hsl(h + 180, 70, 48),
      ...holidaySet(),
    };
  },
  Monocromático: () => {
    const h = rand(0, 360);
    return {
      calBg: hsl(h, 30, 98),
      calText: hsl(h, 40, 14),
      monthBar: hsl(h, 55, 28),
      border: hsl(h, 30, 76),
      sunday: hsl(5, 80, 47),
      year: hsl(h, 55, 28),
      accent: hsl(h, 60, 48),
      ...holidaySet(),
    };
  },
};

export const PALETTE_NAMES = Object.keys(GENERATORS);

export function generatePalette(name = pick(PALETTE_NAMES)) {
  const c = GENERATORS[name]();
  return {
    name,
    colors: {
      ...c,
      monthBarText: readableText(c.monthBar),
      radius: pick([0, 2, 4, 6]),
    },
  };
}
