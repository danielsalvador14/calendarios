// Generador de prompts para crear el arte de la imagen principal con IA
// (pensado para Gemini / Nano Banana). El usuario solo escribe el tema.
import type { ArtStyle } from './types';

export const ART_STYLES: readonly { value: ArtStyle; label: string; text: string }[] = [
  {
    value: 'foto',
    label: 'Foto realista',
    text: 'Fotografía profesional hiperrealista de alta gama, como para portada de revista: lente de 50 mm, enfoque nítido en el sujeto, fondo con ligera profundidad de campo e iluminación natural dorada y envolvente.',
  },
  {
    value: 'ilustracion',
    label: 'Ilustración',
    text: 'Ilustración digital pintada a mano con mucho detalle, estilo cartel publicitario, formas limpias, volúmenes suaves y acabado pulido.',
  },
  {
    value: 'estampa',
    label: 'Estampa tradicional',
    text: 'Estilo de estampa tradicional mexicana de calendario clásico: pintura al óleo luminosa, resplandor y rayos dorados, flores y ornamentos delicados, atmósfera solemne, cálida y respetuosa.',
  },
  {
    value: 'acuarela',
    label: 'Acuarela',
    text: 'Acuarela artística con pigmentos intensos y luminosos, transiciones suaves, detalles finos en tinta y textura sutil de papel (sin bordes de papel visibles).',
  },
  {
    value: '3d',
    label: '3D animado',
    text: 'Render 3D estilo película de animación: personajes expresivos, materiales detallados, iluminación cinematográfica suave y colores alegres.',
  },
];

/** Relaciones de aspecto que acepta Nano Banana (Gemini 2.5 Flash Image / Gemini 3 Pro Image). */
const RATIOS: readonly [number, number][] = [
  [21, 9], [16, 9], [3, 2], [4, 3], [5, 4], [1, 1], [4, 5], [3, 4], [2, 3], [9, 16],
];

/** Relación soportada más cercana (comparando en escala logarítmica). */
export function nearestRatio(w: number, h: number): string {
  const target = Math.log(w / h);
  let best = RATIOS[0];
  for (const r of RATIOS) {
    if (Math.abs(Math.log(r[0] / r[1]) - target) < Math.abs(Math.log(best[0] / best[1]) - target)) best = r;
  }
  return `${best[0]}:${best[1]}`;
}

export interface ArtPromptInput {
  subject: string;
  style: ArtStyle;
  /** Medidas del área de la imagen en cm. */
  wCm: number;
  hCm: number;
  dpi: number;
}

export function buildArtPrompt({ subject, style, wCm, hCm, dpi }: ArtPromptInput): string {
  const tema = subject.trim().replace(/\s+/g, ' ') || '[escribe aquí el tema]';
  const styleText = (ART_STYLES.find((s) => s.value === style) ?? ART_STYLES[0]).text;
  const ratio = nearestRatio(wCm, hCm);
  const orient = wCm > hCm * 1.05 ? 'horizontal' : hCm > wCm * 1.05 ? 'vertical' : 'cuadrada';
  const px = (cm: number) => Math.round((cm / 2.54) * dpi);

  return [
    `Crea una imagen de: ${tema}.`,
    '',
    'USO: arte principal de un calendario promocional de pared que se imprimirá en alta calidad. Debe ser llamativa, bonita a simple vista y agradable para colgarse todo el año.',
    '',
    'FORMATO',
    `- Imagen ${orient} con relación de aspecto ${ratio} (área real de ${wCm.toFixed(1)} × ${hCm.toFixed(1)} cm; ideal ${px(wCm)} × ${px(hCm)} px o la mayor resolución disponible).`,
    '- La escena debe llenar todo el lienzo de borde a borde: sin marcos, sin bordes blancos, sin viñeta y sin márgenes.',
    '- Sujeto principal completo, centrado y protagonista, con un margen de seguridad de ~6 % en cada lado: nada importante pegado a los bordes, porque la imagen puede recortarse un poco.',
    '- Fondo rico y coherente con el tema, que complemente al sujeto sin competir con él.',
    '',
    'ESTILO',
    `- ${styleText}`,
    '- Colores vibrantes y saturados, alto contraste y luz brillante; ambiente alegre, cálido y familiar, apto para todo público.',
    '- Paleta armónica con 2 o 3 colores dominantes bien definidos (se usarán para combinar el resto del calendario).',
    '- Colores que se mantengan vivos al imprimir en CMYK: evita neones fluorescentes y negros aplastados.',
    '- Máximo detalle y nitidez, sin ruido, sin desenfoque de movimiento y sin artefactos.',
    '',
    'EVITAR',
    '- Cualquier texto, letras, números, fechas, logotipos, marcas de agua o firmas.',
    '- Manos, rostros o extremidades deformes o duplicados.',
    '- Aspecto de collage, fondos vacíos o planos, imagen oscura o deslavada.',
  ].join('\n');
}
