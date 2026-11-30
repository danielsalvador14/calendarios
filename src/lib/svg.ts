// Limpieza y recoloreado de SVG subidos por el usuario.

const BAD_TAGS = 'script, foreignObject, iframe, object, embed';

/** Elimina scripts/handlers, asegura viewBox y devuelve el markup listo para insertar en línea. */
export function sanitizeSvg(text: string): string {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const svg = doc.documentElement;
  if (!svg || svg.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) {
    throw new Error('El archivo no es un SVG válido');
  }
  svg.querySelectorAll(BAD_TAGS).forEach((n) => n.remove());
  [svg, ...svg.querySelectorAll('*')].forEach((el) => {
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith('on')) el.removeAttribute(attr.name);
      else if ((name === 'href' || name === 'xlink:href') && !val.startsWith('#') && !val.startsWith('data:image/')) el.removeAttribute(attr.name);
    }
  });
  if (!svg.getAttribute('viewBox')) {
    const w = parseFloat(svg.getAttribute('width') ?? '');
    const h = parseFloat(svg.getAttribute('height') ?? '');
    if (w && h) svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  }
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  return new XMLSerializer().serializeToString(svg);
}

const PAINT_RE = /((?:fill|stroke|stop-color)\s*:\s*)(?!none\b|transparent\b)([^;}"']+)/gi;

/** Reemplaza todos los rellenos/trazos (excepto "none") por un solo color. */
export function recolorSvg(markup: string, color: string): string {
  const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
  const svg = doc.documentElement;
  svg.setAttribute('fill', color);
  [svg, ...svg.querySelectorAll('*')].forEach((el) => {
    for (const a of ['fill', 'stroke', 'stop-color']) {
      const v = el.getAttribute(a);
      if (v && !/^(none|transparent)$/i.test(v.trim())) el.setAttribute(a, color);
    }
    const style = el.getAttribute('style');
    if (style) el.setAttribute('style', style.replace(PAINT_RE, `$1${color}`));
    if (el.nodeName.toLowerCase() === 'style') el.textContent = (el.textContent ?? '').replace(PAINT_RE, `$1${color}`);
  });
  return new XMLSerializer().serializeToString(svg);
}
