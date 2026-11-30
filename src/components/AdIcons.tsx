// Íconos SVG prediseñados del giro (semillas y cereales). Todos usan `fill` = color elegido.

import { useMemo, type ComponentType, type CSSProperties } from 'react';
import { brandLogoMarkup } from '../lib/defaultLogo';

interface IconProps {
  color: string;
}

/** Logo de la marca: el SVG saneado ocupa todo el lienzo 64×64 (anidado, con su propio viewBox). */
function Brand({ color }: IconProps) {
  const markup = useMemo(() => brandLogoMarkup(color), [color]);
  return <g dangerouslySetInnerHTML={{ __html: markup }} />;
}

const grain ='M0,-12 C7,-6 7,6 0,12 C-7,6 -7,-6 0,-12Z';

function Wheat({ color }: IconProps) {
  return (
    <g fill={color}>
      <rect x="30.6" y="16" width="2.8" height="46" rx="1.4" />
      <ellipse cx="32" cy="9" rx="4" ry="7.5" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <ellipse cx="25.5" cy={19 + i * 9} rx="4" ry="7.5" transform={`rotate(-38 25.5 ${19 + i * 9})`} />
          <ellipse cx="38.5" cy={19 + i * 9} rx="4" ry="7.5" transform={`rotate(38 38.5 ${19 + i * 9})`} />
        </g>
      ))}
      <path d="M32 60 C24 54 18 52 12 53 C18 57 24 59 32 62Z" />
    </g>
  );
}

function Seeds({ color }: IconProps) {
  const seeds = [
    [21, 18, -30],
    [43, 16, 28],
    [32, 34, 0],
    [16, 44, 50],
    [48, 43, -42],
    [31, 54, 85],
  ];
  return (
    <g fill={color}>
      {seeds.map(([x, y, r], i) => (
        <path key={i} d={grain} transform={`translate(${x} ${y}) rotate(${r}) scale(${i === 2 ? 1.1 : 0.95})`} />
      ))}
    </g>
  );
}

function Sack({ color }: IconProps) {
  return (
    <g fill={color}>
      <path d="M25 6 C28 9 30 10 32 8 C34 10 36 9 39 6 L41 17 L23 17 Z" />
      <rect x="21" y="18.5" width="22" height="4.5" rx="2.25" />
      <path
        fillRule="evenodd"
        d="M23 25 L41 25 C52 32 56 46 51 56 C49 60 46 61 42 61 L22 61 C18 61 15 60 13 56 C8 46 12 32 23 25 Z M22 40 h20 v2.5 h-20z M24 46 h16 v2.5 h-16z"
      />
      <ellipse cx="56" cy="60" rx="2.4" ry="3.4" transform="rotate(40 56 60)" />
      <ellipse cx="60.5" cy="56" rx="2.2" ry="3.2" transform="rotate(-20 60.5 56)" />
    </g>
  );
}

function Scale({ color }: IconProps) {
  return (
    <g fill={color} stroke={color}>
      <circle cx="32" cy="9" r="4" stroke="none" />
      <rect x="30.5" y="12" width="3" height="44" stroke="none" />
      <rect x="20" y="55" width="24" height="5" rx="2.5" stroke="none" />
      <rect x="8" y="16" width="48" height="3.2" rx="1.6" stroke="none" />
      <g strokeWidth="1.4" fill="none">
        <path d="M12 19 L5 38 M12 19 L19 38" />
        <path d="M52 19 L45 38 M52 19 L59 38" />
      </g>
      <path d="M2 38 H22 C21 45 17 48 12 48 C7 48 3 45 2 38 Z" stroke="none" />
      <path d="M42 38 H62 C61 45 57 48 52 48 C47 48 43 45 42 38 Z" stroke="none" />
    </g>
  );
}

function Basket({ color }: IconProps) {
  return (
    <g fill={color} fillRule="evenodd">
      <path d="M13 30 C13 5 51 5 51 30 L46 30 C46 12 18 12 18 30 Z" />
      <rect x="5" y="28" width="54" height="6.5" rx="3.25" />
      <path d="M9 37 L55 37 L49 61 L15 61 Z M16 42 h32 v3 h-32z M18 49 h28 v3 h-28z M20 56 h24 v2.5 h-24z" />
    </g>
  );
}

function Corn({ color }: IconProps) {
  return (
    <g fill={color} fillRule="evenodd">
      <path d="M32 4 C40 4 43 16 43 30 C43 42 39 50 32 52 C25 50 21 42 21 30 C21 16 24 4 32 4 Z M27 12 h10 v2 h-10z M25.5 19 h13 v2 h-13z M25 26 h14 v2 h-14z M25 33 h14 v2 h-14z M25.5 40 h13 v2 h-13z M31 8 v40 h2 v-40z" />
      <path d="M32 62 C22 58 15 48 12 32 C20 38 26 46 32 54 Z" />
      <path d="M32 62 C42 58 49 48 52 32 C44 38 38 46 32 54 Z" />
    </g>
  );
}

export const PRESET_ICONS: Record<string, { label: string; Comp: ComponentType<IconProps> }> = {
  brand: { label: 'Logo de la marca', Comp: Brand },
  wheat: { label: 'Espiga de trigo', Comp: Wheat },
  seeds: { label: 'Semillas', Comp: Seeds },
  sack: { label: 'Costal de granos', Comp: Sack },
  scale: { label: 'Báscula', Comp: Scale },
  basket: { label: 'Canasta', Comp: Basket },
  corn: { label: 'Mazorca', Comp: Corn },
};

interface PresetIconProps {
  /** Clave de PRESET_ICONS; si no existe se usa la espiga. */
  name: string;
  color: string;
  className?: string;
  style?: CSSProperties;
}

export function PresetIcon({ name, color, className, style }: PresetIconProps) {
  const Comp = PRESET_ICONS[name]?.Comp ?? Wheat;
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
      <Comp color={color} />
    </svg>
  );
}
