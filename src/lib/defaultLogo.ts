import logoMarkup from '../assets/logo.svg?raw';
import { recolorSvg, sanitizeSvg } from './svg';

let clean: string | null = null;

/** Logo de la marca (`src/assets/logo.svg`) saneado y pintado de un solo color. */
export function brandLogoMarkup(color: string): string {
  clean ??= sanitizeSvg(logoMarkup);
  return recolorSvg(clean, color);
}
