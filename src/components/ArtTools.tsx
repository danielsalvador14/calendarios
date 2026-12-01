// Herramientas de la imagen principal: generador de prompts para IA y temas de color sugeridos.
import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { FieldLabel, Toggle } from './ui';
import { ART_STYLES, buildArtPrompt, nearestRatio } from '../lib/artPrompt';
import { extractPalette, suggestThemes, type ImageTheme, type Swatch } from '../lib/imagePalette';
import { readableText } from '../lib/colors';
import type { ArtPromptCfg } from '../lib/types';

const inputCls =
  'w-full min-w-0 rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 placeholder:text-slate-600 focus:border-amber-500 focus:outline-none';

interface ArtPromptBuilderProps {
  art: ArtPromptCfg;
  onArt: (art: ArtPromptCfg) => void;
  wCm: number;
  hCm: number;
  dpi: number;
}

export function ArtPromptBuilder({ art, onArt, wCm, hCm, dpi }: ArtPromptBuilderProps) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const prompt = useMemo(() => buildArtPrompt({ ...art, wCm, hCm, dpi }), [art, wCm, hCm, dpi]);
  const ready = art.subject.trim().length > 0;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setOpen(true); // sin portapapeles: muestra el texto para copiarlo a mano
    }
  };

  return (
    <div className="space-y-2 rounded-md border border-violet-500/30 bg-violet-500/5 p-2.5" data-setting-label="Generar arte con IA">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-violet-200">
        <Wand2 size={13} /> Generar arte con IA (Gemini · Nano Banana)
      </div>
      <input
        value={art.subject}
        maxLength={500}
        onChange={(e) => onArt({ ...art, subject: e.target.value })}
        onKeyDown={(e) => e.key === 'Enter' && ready && void copy()}
        className={inputCls}
        placeholder='¿Qué quieres en la imagen? ej. "Virgen de Guadalupe"'
      />
      <div>
        <FieldLabel value={art.style} def="foto" onReset={(style) => onArt({ ...art, style })}>
          Estilo
        </FieldLabel>
        <div className="flex flex-wrap gap-1.5">
          {ART_STYLES.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => onArt({ ...art, style: s.value })}
              className={`rounded-full border px-2.5 py-0.5 text-[11px] ${
                art.style === s.value ? 'border-violet-400 text-violet-200' : 'border-slate-700 text-slate-400 hover:border-slate-500'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div className="text-[11px] text-slate-500">
        Formato {nearestRatio(wCm, hCm)} · {wCm.toFixed(1)} × {hCm.toFixed(1)} cm · se ajusta solo al tamaño de la sección
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={!ready}
          onClick={() => void copy()}
          className="flex flex-1 items-center justify-center gap-2 rounded-md bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? '¡Prompt copiado!' : 'Copiar prompt'}
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="rounded-md bg-slate-800 px-3 text-[11px] text-slate-300 hover:bg-slate-700"
        >
          {open ? 'Ocultar' : 'Ver'}
        </button>
      </div>
      {open && <textarea readOnly value={prompt} rows={12} className={`${inputCls} font-mono text-[10.5px] leading-snug`} onFocus={(e) => e.target.select()} />}
    </div>
  );
}

/** Mini vista previa de un tema: barra de mes, días, feriado y banner. */
function ThemePreview({ t }: { t: ImageTheme }) {
  const c = t.colors;
  return (
    <div className="overflow-hidden rounded border border-slate-700">
      <div className="flex items-center justify-between px-1.5 py-0.5 text-[9px] font-bold" style={{ background: c.monthBar, color: c.monthBarText }}>
        <span>ENERO</span>
        <span style={{ color: c.year === c.monthBar ? c.monthBarText : c.year }}>2027</span>
      </div>
      <div className="flex items-center gap-1 px-1.5 py-1 text-[9px] font-semibold" style={{ background: c.calBg, borderBottom: `1px solid ${c.border}` }}>
        <span style={{ color: c.sunday }}>3</span>
        <span style={{ color: c.calText }}>4 5</span>
        <span className="rounded-[2px] px-0.5" style={{ background: c.official, color: readableText(c.official) }}>6</span>
        <span style={{ color: c.calText }}>7</span>
        <span className="ml-auto h-2 w-2 rounded-full" style={{ background: c.accent }} />
      </div>
      <div className="flex items-center gap-1 px-1.5 py-0.5 text-[9px]" style={{ background: t.ad.bg }}>
        <span className="font-bold" style={{ color: t.ad.title }}>
          Banner
        </span>
        <span style={{ color: t.ad.slogan }}>lema</span>
        <span className="ml-auto h-1.5 w-4 rounded-sm" style={{ background: t.ad.accent }} />
      </div>
    </div>
  );
}

interface ThemeSuggestionsProps {
  image: string | null;
  current: string;
  onApply: (theme: ImageTheme, includeBanner: boolean) => void;
}

export function ThemeSuggestions({ image, current, onApply }: ThemeSuggestionsProps) {
  const [result, setResult] = useState<{ src: string; swatches: Swatch[] } | { src: string; error: string } | null>(null);
  const [includeBanner, setIncludeBanner] = useState(false);

  useEffect(() => {
    if (!image) return;
    let cancelled = false;
    extractPalette(image)
      .then((swatches) => !cancelled && setResult({ src: image, swatches }))
      .catch((err: unknown) => !cancelled && setResult({ src: image, error: err instanceof Error ? err.message : 'No se pudo analizar la imagen.' }));
    return () => {
      cancelled = true;
    };
  }, [image]);

  const swatches = result && result.src === image && 'swatches' in result ? result.swatches : null;
  const themes = useMemo(() => (swatches ? suggestThemes(swatches) : []), [swatches]);

  if (!image) return null;
  if (result?.src === image && 'error' in result) return <div className="text-[11px] text-red-300">{result.error}</div>;
  if (!swatches)
    return (
      <div className="flex items-center gap-2 text-[11px] text-slate-400">
        <Loader2 size={12} className="animate-spin" /> Analizando colores de la imagen…
      </div>
    );

  return (
    <div className="space-y-2 rounded-md border border-amber-500/30 bg-amber-500/5 p-2.5" data-setting-label="Temas sugeridos por la imagen">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200">
        <Sparkles size={13} /> Temas sugeridos por la imagen
      </div>
      <div>
        <FieldLabel>Colores detectados</FieldLabel>
        <div className="flex h-4 overflow-hidden rounded">
          {swatches.map((s, i) => (
            <div key={i} title={`${s.hex} · ${Math.round(s.weight * 100)} %`} style={{ background: s.hex, flex: Math.max(s.weight, 0.04) }} />
          ))}
        </div>
      </div>
      <div className="space-y-2">
        {themes.map((t) => (
          <button
            key={t.name}
            type="button"
            onClick={() => onApply(t, includeBanner)}
            className={`block w-full space-y-1 rounded-md border p-1.5 text-left hover:border-amber-400 ${
              current === `Imagen · ${t.name}` ? 'border-amber-500 bg-amber-500/10' : 'border-slate-700 bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-100">
              {t.name}
              <span className="text-[10px] font-normal text-amber-300">Aplicar</span>
            </div>
            <ThemePreview t={t} />
            <div className="text-[10px] leading-snug text-slate-400">{t.hint}</div>
          </button>
        ))}
      </div>
      <Toggle label="Aplicar también al banner" checked={includeBanner} onChange={setIncludeBanner} />
    </div>
  );
}
