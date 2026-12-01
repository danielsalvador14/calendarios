// Navegación del panel izquierdo: galería de secciones, barra de la sección abierta,
// buscador y lista de resultados (ajustes y acciones rápidas).
import { forwardRef, useEffect, useRef, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  FileText,
  Image as ImageIcon,
  LayoutGrid,
  Megaphone,
  Palette,
  Ruler,
  Search,
  Settings2,
  Square,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { PANEL_SECTIONS, sectionMeta, type PanelSectionId, type SearchResult } from '../lib/panelIndex';

/** Ícono y color de cada sección (clases completas para que Tailwind las detecte). */
export const SECTION_LOOK: Record<PanelSectionId, { icon: LucideIcon; tile: string; text: string }> = {
  top: { icon: ImageIcon, tile: 'bg-sky-500/15 text-sky-300 ring-sky-500/30', text: 'text-sky-300' },
  banner: { icon: Megaphone, tile: 'bg-fuchsia-500/15 text-fuchsia-300 ring-fuchsia-500/30', text: 'text-fuchsia-300' },
  page: { icon: FileText, tile: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30', text: 'text-emerald-300' },
  proportions: { icon: Ruler, tile: 'bg-amber-500/15 text-amber-300 ring-amber-500/30', text: 'text-amber-300' },
  colors: { icon: Palette, tile: 'bg-rose-500/15 text-rose-300 ring-rose-500/30', text: 'text-rose-300' },
  borders: { icon: Square, tile: 'bg-violet-500/15 text-violet-300 ring-violet-500/30', text: 'text-violet-300' },
  holidays: { icon: CalendarDays, tile: 'bg-red-500/15 text-red-300 ring-red-500/30', text: 'text-red-300' },
  config: { icon: Settings2, tile: 'bg-slate-500/20 text-slate-300 ring-slate-500/30', text: 'text-slate-300' },
};

// ---------------------------------------------------------------- Galería

interface GalleryProps {
  /** Resumen del estado actual de cada sección (ej. "Carta · 216 × 279 mm"). */
  summaries: Partial<Record<PanelSectionId, string>>;
  onOpen: (id: PanelSectionId) => void;
}

export function SectionGallery({ summaries, onOpen }: GalleryProps) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2.5 p-4">
      {PANEL_SECTIONS.map((s) => {
        const look = SECTION_LOOK[s.id];
        const Icon = look.icon;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onOpen(s.id)}
            title={s.description}
            className="group flex flex-col items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-2 pb-3 pt-4 text-center transition hover:-translate-y-0.5 hover:border-slate-600 hover:bg-slate-800/70"
          >
            <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ring-1 transition group-hover:scale-105 ${look.tile}`}>
              <Icon size={28} />
            </span>
            <span className="text-[12px] font-semibold leading-tight text-slate-100">{s.title}</span>
            {summaries[s.id] && <span className="line-clamp-2 text-[10px] leading-snug text-slate-500">{summaries[s.id]}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- Barra de sección abierta

interface SectionBarProps {
  active: PanelSectionId;
  onOpen: (id: PanelSectionId) => void;
  onHome: () => void;
}

export function SectionBar({ active, onOpen, onHome }: SectionBarProps) {
  const meta = sectionMeta(active);
  const look = SECTION_LOOK[active];
  const Icon = look.icon;
  return (
    <div className="border-b border-slate-800 bg-slate-950">
      <div className="flex items-center gap-1 overflow-x-auto px-3 pt-2">
        <button
          type="button"
          onClick={onHome}
          title="Volver a todas las secciones"
          className="flex flex-none items-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <ArrowLeft size={14} /> <LayoutGrid size={14} />
        </button>
        <span className="mx-1 h-5 w-px flex-none bg-slate-800" />
        {PANEL_SECTIONS.map((s) => {
          const SIcon = SECTION_LOOK[s.id].icon;
          const on = s.id === active;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onOpen(s.id)}
              title={s.title}
              aria-current={on ? 'page' : undefined}
              className={`flex-none rounded-md p-1.5 transition ${on ? `bg-slate-800 ${SECTION_LOOK[s.id].text}` : 'text-slate-500 hover:bg-slate-800/60 hover:text-slate-200'}`}
            >
              <SIcon size={17} />
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-2 px-5 pb-2.5 pt-2">
        <Icon size={18} className={`flex-none ${look.text}`} />
        <h2 className="flex-none whitespace-nowrap text-[14px] font-semibold text-white">{meta.title}</h2>
        <span className="min-w-0 truncate text-[11px] text-slate-500" title={meta.description}>
          · {meta.description}
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Buscador

interface SearchBoxProps {
  query: string;
  onQuery: (q: string) => void;
  /** Teclas de navegación de resultados (↑ ↓ Enter Esc). */
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
}

export const SearchBox = forwardRef<HTMLInputElement, SearchBoxProps>(function SearchBox({ query, onQuery, onKeyDown }, ref) {
  return (
    <div className="relative">
      <Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
      <input
        ref={ref}
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Buscar ajuste o acción…"
        aria-label="Buscar ajuste o acción"
        className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-8 pr-14 text-[13px] text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
      />
      {query ? (
        <button
          type="button"
          onClick={() => onQuery('')}
          title="Limpiar búsqueda (Esc)"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-500 hover:text-slate-200"
        >
          <X size={14} />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-slate-700 px-1.5 font-sans text-[10px] text-slate-500">
          Ctrl K
        </kbd>
      )}
    </div>
  );
});

// ---------------------------------------------------------------- Resultados

interface SearchResultsProps {
  results: SearchResult[];
  selected: number;
  onHover: (i: number) => void;
  onPick: (r: SearchResult) => void;
}

const groupOf = (r: SearchResult): string =>
  r.kind === 'section' ? 'Secciones' : r.kind === 'action' ? 'Acciones rápidas' : sectionMeta(r.entry.section).title;

export function SearchResults({ results, selected, onHover, onPick }: SearchResultsProps) {
  const listRef = useRef<HTMLDivElement>(null);

  // Mantiene visible el resultado seleccionado con el teclado
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-result="${selected}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  if (!results.length)
    return (
      <div className="px-5 py-10 text-center text-[12px] text-slate-500">
        Sin resultados. Prueba con otra palabra (ej. “color”, “margen”, “logo”, “feriado”).
      </div>
    );

  return (
    <div ref={listRef} className="py-2" role="listbox" aria-label="Resultados de búsqueda">
      {results.map((r, i) => {
        const group = groupOf(r);
        const showHeader = i === 0 || groupOf(results[i - 1]) !== group;
        const on = i === selected;
        const sectionId = r.kind === 'section' ? r.section.id : r.kind === 'setting' ? r.entry.section : r.action.section;
        const look = sectionId ? SECTION_LOOK[sectionId] : null;
        const Icon = r.kind === 'action' ? Zap : (look?.icon ?? ChevronRight);
        const label = r.kind === 'section' ? r.section.title : r.kind === 'action' ? r.action.label : r.entry.label;
        const sub =
          r.kind === 'section'
            ? r.section.description
            : r.kind === 'action'
              ? r.action.section && sectionMeta(r.action.section).title
              : r.entry.hint;
        return (
          <div key={`${r.kind}-${label}-${i}`}>
            {showHeader && <div className="px-5 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">{group}</div>}
            <button
              type="button"
              role="option"
              aria-selected={on}
              data-result={i}
              onMouseMove={() => !on && onHover(i)}
              onClick={() => onPick(r)}
              className={`flex w-full items-center gap-2.5 px-5 py-1.5 text-left ${on ? 'bg-slate-800' : ''}`}
            >
              <Icon size={15} className={`flex-none ${r.kind === 'action' ? 'text-amber-400' : (look?.text ?? 'text-slate-400')}`} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] text-slate-100">{label}</span>
                {sub && <span className="block truncate text-[10.5px] text-slate-500">{sub}</span>}
              </span>
              {on && <span className="flex-none text-[10px] text-slate-500">{r.kind === 'action' ? 'Ejecutar ↵' : 'Ir ↵'}</span>}
            </button>
          </div>
        );
      })}
    </div>
  );
}
