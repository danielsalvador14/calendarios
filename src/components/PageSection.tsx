import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import { Section, Slider, FieldLabel } from './ui';
import { PAGE_PRESETS, PAGE_LIMITS, DEFAULT_PAGE, type Geometry } from '../lib/dimensions';
import type { Page } from '../lib/types';

const mm = (cm: number): string => `${+(cm * 10).toFixed(1)}`;
const inch = (cm: number): string => (cm / 2.54).toFixed(2);

const inputCls =
  'w-full min-w-0 rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none';

/** Campo numérico en mm que solo aplica el valor al salir del campo o con Enter (para poder escribir libremente). */
interface MmFieldProps {
  label: string;
  valueCm: number;
  minCm: number;
  maxCm: number;
  onCommit: (cm: number) => void;
}

function MmField({ label, valueCm, minCm, maxCm, onCommit }: MmFieldProps) {
  const [draft, setDraft] = useState(mm(valueCm));
  useEffect(() => setDraft(mm(valueCm)), [valueCm]);
  const commit = () => {
    const v = parseFloat(String(draft).replace(',', '.'));
    if (!Number.isFinite(v)) return setDraft(mm(valueCm));
    const cm = Math.min(maxCm, Math.max(minCm, v / 10));
    onCommit(cm);
    setDraft(mm(cm));
  };
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] text-slate-400">{label}</span>
      <div className="flex items-center gap-1">
        <input
          type="number"
          step="0.5"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          className={inputCls}
        />
        <span className="text-[11px] text-slate-500">mm</span>
      </div>
    </label>
  );
}

interface PageSectionProps {
  page: Page;
  geo: Geometry;
  onPage: (page: Page) => void;
}

export default function PageSection({ page, geo, onPage }: PageSectionProps) {
  const maxMargin = Math.min(PAGE_LIMITS.maxMargin, page.w / 4, page.h / 4);
  const isDefault = page.preset === DEFAULT_PAGE.preset && page.w === DEFAULT_PAGE.w && page.h === DEFAULT_PAGE.h;

  const choosePreset = (id: string) => {
    const p = PAGE_PRESETS.find((x) => x.id === id);
    if (!p || p.w === null || p.h === null) return onPage({ ...page, preset: 'custom' });
    onPage({ ...page, preset: p.id, w: p.w, h: p.h, margin: Math.min(page.margin, p.w / 4, p.h / 4) });
  };

  return (
    <Section icon={FileText} title="Tamaño de hoja y margen">
      <div>
        <FieldLabel value={isDefault ? 'd' : 'x'} def="d" onReset={() => onPage({ ...page, preset: DEFAULT_PAGE.preset, w: DEFAULT_PAGE.w, h: DEFAULT_PAGE.h })}>
          Tamaño de hoja
        </FieldLabel>
        <select value={page.preset} onChange={(e) => choosePreset(e.target.value)} className={inputCls}>
          {PAGE_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
              {p.w && p.h ? ` — ${mm(p.w)} × ${mm(p.h)} mm (${inch(p.w)}″ × ${inch(p.h)}″)` : ''}
            </option>
          ))}
        </select>
      </div>

      {page.preset === 'custom' && (
        <div className="grid grid-cols-2 gap-2">
          <MmField label="Ancho" valueCm={page.w} minCm={PAGE_LIMITS.minW} maxCm={PAGE_LIMITS.maxW} onCommit={(w) => onPage({ ...page, w, margin: Math.min(page.margin, w / 4) })} />
          <MmField label="Alto" valueCm={page.h} minCm={PAGE_LIMITS.minH} maxCm={PAGE_LIMITS.maxH} onCommit={(h) => onPage({ ...page, h, margin: Math.min(page.margin, h / 4) })} />
        </div>
      )}

      <div className="rounded-md bg-slate-900 px-3 py-2 text-[11px] leading-relaxed text-slate-400">
        Hoja: <b className="text-slate-200">{mm(page.w)} × {mm(page.h)} mm</b> · {inch(page.w)}″ × {inch(page.h)}″
        <br />
        Exportación: {geo.exportPx.w} × {geo.exportPx.h} px a {geo.exportDpi} DPI
      </div>

      <Slider
        label="Margen exterior (4 lados)"
        min={0}
        max={maxMargin}
        step={0.05}
        value={page.margin}
        def={DEFAULT_PAGE.margin}
        onChange={(margin) => onPage({ ...page, margin })}
        display={`${page.margin.toFixed(2)} cm · ${mm(page.margin)} mm`}
      />
      <div className="text-[11px] text-slate-500">
        Área útil: {geo.usable.w.toFixed(2)} × {geo.usable.h.toFixed(2)} cm
        {page.margin < 0.3 && <span className="text-amber-300/90"> · Ojo: muchas impresoras no imprimen a menos de 3–5 mm del borde.</span>}
      </div>
    </Section>
  );
}
