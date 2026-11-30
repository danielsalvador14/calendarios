import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { MapPin } from 'lucide-react';
import { PresetIcon } from './AdIcons';
import { getFont } from '../lib/fonts';
import { CM_TO_PX } from '../lib/dimensions';
import { mix, readableText } from '../lib/colors';
import { ensureContrast } from '../lib/adDefaults';
import { recolorSvg } from '../lib/svg';
import type { FontDef } from '../lib/fonts';
import type { AdFrame, AdSettings, Logo as LogoData } from '../lib/types';

// Altura de referencia del diseño (px CSS). Todo se expresa en unidades u = altura / BASE.
const BASE_H = 180;

/**
 * Factor de ajuste (≤ 1) que se recalcula tras cada render hasta que el contenido cabe.
 * measure() devuelve espacio_disponible / tamaño_contenido con el factor actual.
 */
function useFit(measure: () => number | null | undefined): number {
  const [k, setK] = useState(1);
  useLayoutEffect(() => {
    const r = measure();
    if (!r || !Number.isFinite(r)) return;
    const next = Math.max(0.2, Math.min(1, k * r * 0.985));
    if (Math.abs(next - k) / k > 0.01) setK(next);
  });
  return k;
}

/** Fuerza un nuevo render cuando terminan de cargar fuentes (cambian las medidas del texto). */
function useFontsTick() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const fonts = document.fonts;
    if (!fonts) return;
    const bump = () => setTick((t) => t + 1);
    fonts.ready.then(bump);
    fonts.addEventListener?.('loadingdone', bump);
    return () => fonts.removeEventListener?.('loadingdone', bump);
  }, []);
}

function Logo({ ad, logo, color }: { ad: AdSettings; logo: LogoData | null; color: string }) {
  const markup = useMemo(() => {
    if (logo?.kind !== 'svg') return null;
    return ad.logo.recolor ? recolorSvg(logo.markup, color) : logo.markup;
  }, [logo, ad.logo.recolor, color]);

  if (ad.logo.source === 'upload' && logo) {
    if (logo.kind === 'svg') return <div style={{ width: '100%', height: '100%' }} dangerouslySetInnerHTML={{ __html: markup ?? '' }} />;
    return <img src={logo.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', maxWidth: 'none' }} />;
  }
  return <PresetIcon name={ad.logo.preset} color={color} style={{ width: '100%', height: '100%', display: 'block' }} />;
}

interface LocationsProps {
  ad: AdSettings;
  /** Unidad de diseño (px) ya ajustada. */
  L: number;
  bodyStack: string;
  font: FontDef;
  extraTop?: number;
}

function Locations({ ad, L, bodyStack, font, extraTop = 0 }: LocationsProps) {
  const { colors, locStyle, type } = ad;
  const bs = type.bodySize / 100;
  const locs = ad.locations.filter((l) => l.day.trim() || l.place.trim());
  if (!locs.length) return null;

  if (locStyle === 'columns') {
    const dayBg = colors.accent;
    const dayText = readableText(dayBg);
    const sep = mix(colors.accent, colors.bg, 0.55);
    return (
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${locs.length}, minmax(0, 1fr))`, width: '100%', marginTop: (7 + extraTop) * L }}>
        {locs.map((l, i) => (
          <div
            key={l.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3 * L,
              padding: `0 ${4 * L}px`,
              borderLeft: i ? `${1.2 * L}px solid ${sep}` : 'none',
              minWidth: 0,
            }}
          >
            <span
              style={{
                background: dayBg,
                color: dayText,
                fontWeight: font.strong,
                fontSize: 9.5 * L * bs,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                padding: `${2 * L}px ${7 * L}px`,
                borderRadius: 3 * L,
                lineHeight: 1.15,
                whiteSpace: 'nowrap',
              }}
            >
              {l.day}
            </span>
            <span style={{ color: colors.locations, fontSize: 11.5 * L * bs, fontWeight: 500, lineHeight: 1.15, textAlign: 'center', overflowWrap: 'anywhere' }}>
              {l.place}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (locStyle === 'list') {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 13 * L, rowGap: 3 * L, marginTop: (6 + extraTop) * L }}>
        {locs.map((l) => (
          <span key={l.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 3 * L, whiteSpace: 'nowrap', color: colors.locations, lineHeight: 1.2 }}>
            <MapPin size={12 * L * bs} color={colors.accent} strokeWidth={2.4} style={{ flex: 'none' }} />
            <b style={{ fontWeight: font.strong, fontSize: 11 * L * bs }}>{l.day}:</b>
            <span style={{ fontSize: 11.5 * L * bs }}>{l.place}</span>
          </span>
        ))}
      </div>
    );
  }

  // Pastillas (badges)
  const badgeBg = mix(colors.accent, colors.bg, 0.86);
  const text = ensureContrast(colors.locations, badgeBg, 4.5);
  const dayColor = ensureContrast(colors.accent, badgeBg, 3);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 5 * L, marginTop: (7 + extraTop) * L, fontFamily: bodyStack }}>
      {locs.map((l) => (
        <span
          key={l.id}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 3.5 * L,
            padding: `${3 * L}px ${9 * L}px ${3 * L}px ${6 * L}px`,
            borderRadius: 999,
            background: badgeBg,
            border: `${1.2 * L}px solid ${colors.accent}`,
            color: text,
            lineHeight: 1.15,
            whiteSpace: 'nowrap',
          }}
        >
          <MapPin size={12 * L * bs} color={dayColor} strokeWidth={2.4} style={{ flex: 'none' }} />
          <b style={{ fontWeight: font.strong, fontSize: 9.5 * L * bs, letterSpacing: '0.07em', textTransform: 'uppercase', color: dayColor }}>{l.day}</b>
          <span style={{ fontSize: 11.5 * L * bs, fontWeight: 500 }}>{l.place}</span>
        </span>
      ))}
    </div>
  );
}

interface AdBannerProps {
  heightCm: number;
  gapCm: number;
  ad: AdSettings;
  logo: LogoData | null;
  pageBg: string;
}

const FRAME_PAD: Record<AdFrame, { x: number; y: number }> = {
  none: { x: 8, y: 6 },
  double: { x: 12, y: 8 },
  rounded: { x: 14, y: 9 },
  stamp: { x: 22, y: 12 },
};

export default function AdBanner({ heightCm, gapCm, ad, logo, pageBg }: AdBannerProps) {
  useFontsTick();
  const { colors, type, frame } = ad;
  const u = ((heightCm - gapCm) * CM_TO_PX) / BASE_H;

  const titleFont = getFont(type.titleFont);
  const bodyFont = getFont(type.bodyFont);

  const colOuter = useRef<HTMLDivElement>(null);
  const colInner = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);

  // Ajuste vertical de toda la columna de texto
  const vk = useFit(() => colOuter.current && colInner.current && colOuter.current.clientHeight / colInner.current.offsetHeight);
  // Ajuste horizontal solo del título (una línea)
  const tk = useFit(() => colOuter.current && titleRef.current && colOuter.current.clientWidth / titleRef.current.offsetWidth);
  // (si algún nodo aún no existe, la medida es null y el factor no cambia)

  const L = u * vk;

  // ---- Marco ----
  const frameStyles: Record<AdFrame, CSSProperties> = {
    none: {},
    double: { border: `${4.5 * u}px double ${colors.accent}` },
    rounded: { border: `${2.2 * u}px solid ${colors.accent}`, borderRadius: 18 * u },
    stamp: { borderRadius: 7 * u },
  };
  const frameStyle = frameStyles[frame];
  const padX = FRAME_PAD[frame].x * u;
  const padY = FRAME_PAD[frame].y * u;

  const showLogo = ad.logo.source !== 'none' && !(ad.logo.source === 'upload' && !logo);

  return (
    <div style={{ height: `${heightCm}cm`, paddingBottom: `${gapCm}cm`, flex: 'none', boxSizing: 'border-box' }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', boxSizing: 'border-box', background: colors.bg, ...frameStyle }}>
        {frame === 'stamp' && (
          <>
            <div style={{ position: 'absolute', inset: 5 * u, border: `${1.6 * u}px dashed ${colors.accent}`, borderRadius: 5 * u }} />
            {(['left', 'right'] as const).map((side) => (
              <div
                key={side}
                style={{
                  position: 'absolute',
                  top: '50%',
                  [side]: -13 * u,
                  width: 26 * u,
                  height: 26 * u,
                  marginTop: -13 * u,
                  borderRadius: '50%',
                  background: pageBg,
                }}
              />
            ))}
          </>
        )}

        <div
          style={{
            position: 'absolute',
            inset: `${padY}px ${padX}px`,
            display: 'flex',
            flexDirection: ad.logo.position === 'right' ? 'row-reverse' : 'row',
            alignItems: 'center',
            gap: 16 * u,
          }}
        >
          {showLogo && (
            <div style={{ height: `${ad.logo.size}%`, aspectRatio: '1 / 1', maxWidth: '34%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Logo ad={ad} logo={logo} color={colors.accent} />
            </div>
          )}

          <div ref={colOuter} style={{ flex: 1, minWidth: 0, height: '100%', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
            <div ref={colInner} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', fontFamily: bodyFont.stack }}>
              <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                <span
                  ref={titleRef}
                  style={{
                    display: 'inline-block',
                    whiteSpace: 'nowrap',
                    fontFamily: titleFont.stack,
                    fontWeight: type.titleBold && titleFont.bold ? titleFont.bold : titleFont.regular,
                    fontSize: 40 * L * (type.titleSize / 100) * tk,
                    lineHeight: 1.12,
                    letterSpacing: type.titleUpper ? '0.03em' : 'normal',
                    textTransform: type.titleUpper ? 'uppercase' : 'none',
                    color: colors.title,
                    padding: `0 ${2 * L}px`,
                  }}
                >
                  {ad.name}
                </span>
              </div>

              {ad.slogan.trim() && (
                <div
                  style={{
                    marginTop: ad.spacing.nameSlogan * L,
                    color: colors.slogan,
                    fontSize: 15 * L * (type.bodySize / 100),
                    fontStyle: type.sloganItalic ? 'italic' : 'normal',
                    fontWeight: bodyFont.regular,
                    lineHeight: 1.25,
                  }}
                >
                  {ad.slogan}
                </div>
              )}

              {ad.divider && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 * L, width: '46%', marginTop: (6 + ad.spacing.sloganInfo) * L }}>
                  <span style={{ flex: 1, height: 1.3 * L, background: colors.accent }} />
                  <span style={{ width: 5 * L, height: 5 * L, background: colors.accent, transform: 'rotate(45deg)' }} />
                  <span style={{ flex: 1, height: 1.3 * L, background: colors.accent }} />
                </div>
              )}

              <Locations ad={ad} L={L} bodyStack={bodyFont.stack} font={bodyFont} extraTop={ad.divider ? 0 : ad.spacing.sloganInfo} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
