import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Shuffle, CalendarDays, Download, RotateCcw, Loader2, Info } from 'lucide-react';
import AdPanel from './AdPanel';
import ConfigSection, { type ConfigActions } from './ConfigSection';
import ImageControls from './ImageControls';
import PageSection from './PageSection';
import { ArtPromptBuilder, ThemeSuggestions } from './ArtTools';
import { SearchBox, SearchResults, SectionBar, SectionGallery } from './PanelNav';
import { DEFAULT_SETTINGS as D } from '../lib/defaults';
import { Section, Slider, ColorField, Segmented, Toggle, FieldLabel } from './ui';
import { CAL_MIN_CM, CAL_MAX_CM, EXPORT_DPI_OPTIONS, MAX_EXPORT_SIDE, PAGE_PRESETS, exceedsCanvasLimit, type Geometry } from '../lib/dimensions';
import type { ImageTheme } from '../lib/imagePalette';
import { PALETTE_NAMES } from '../lib/colors';
import { AD_PALETTE_NAMES } from '../lib/adDefaults';
import { TYPE_LABELS, DAY_TYPES } from '../lib/holidays';
import { searchPanel, type AdTab, type PanelSectionId, type QuickAction, type SearchResult } from '../lib/panelIndex';
import type { BorderCfg, CalendarColors, DayType, Holidays, ImageKey, Images, Page, SectionKey, Settings } from '../lib/types';

interface ControlPanelProps {
  /** Ancho del panel en px (lo controla App con el divisor arrastrable). */
  width: number;
  settings: Settings;
  images: Images;
  holidays: Holidays;
  exporting: boolean;
  exportMsg: string;
  onImage: <K extends ImageKey>(key: K, value: Images[K]) => void;
  onSettings: (settings: Settings) => void;
  onSection: (key: SectionKey, pct: number) => void;
  onPage: (page: Page) => void;
  geo: Geometry;
  onRandomPalette: (name?: string) => void;
  onRandomAdPalette: (name?: string) => void;
  onApplyTheme: (theme: ImageTheme, includeBanner: boolean) => void;
  onResetHolidays: () => void;
  onClearHolidays: () => void;
  onResetDesign: () => void;
  onExport: () => void;
  config: ConfigActions;
}

/** Solicitud de saltar a un ajuste concreto (`n` distingue dos saltos seguidos al mismo ajuste). */
interface FocusRequest {
  label: string;
  hint?: string;
  n: number;
}

const BORDER_STYLE_LABELS: Record<BorderCfg['style'], string> = { solid: 'Sólido', dashed: 'Guiones', dotted: 'Puntos', none: 'Sin borde' };

export default function ControlPanel({
  width,
  settings,
  images,
  holidays,
  exporting,
  exportMsg,
  onImage,
  onSettings,
  onSection,
  onPage,
  geo,
  onRandomPalette,
  onRandomAdPalette,
  onApplyTheme,
  onResetHolidays,
  onClearHolidays,
  onResetDesign,
  onExport,
  config,
}: ControlPanelProps) {
  const { sections, colors, border } = settings;
  const { pctToCm, cmToPct, limits, exportPx, exportDpi, usable } = geo;
  const tooBig = exceedsCanvasLimit(exportPx);

  // ---- Navegación ----
  const [active, setActive] = useState<PanelSectionId | null>(null);
  const [adTab, setAdTab] = useState<AdTab>('content');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [focus, setFocus] = useState<FocusRequest | null>(null);
  const [notice, setNotice] = useState('');
  const contentRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const openSection = (id: PanelSectionId | null) => {
    setActive(id);
    setNotice('');
  };
  const goTo = (section: PanelSectionId, label: string, tab?: AdTab, hint?: string) => {
    openSection(section);
    if (tab) setAdTab(tab);
    setFocus({ label, hint, n: Date.now() });
  };

  // Al cambiar de vista, el contenido empieza arriba (el salto a un ajuste se encarga de su propio scroll)
  useLayoutEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [active, query]);

  // Salto a un ajuste: scroll hasta el control y destello de resaltado
  useEffect(() => {
    const root = contentRef.current;
    if (!focus || !root) return;
    const el = Array.from(root.querySelectorAll<HTMLElement>('[data-setting-label]')).find((e) => e.dataset.settingLabel === focus.label);
    if (!el) {
      setNotice(`“${focus.label}” no está visible ahora${focus.hint ? ` (${focus.hint})` : ''}.`);
      return;
    }
    const target = el.dataset.settingScope === 'parent' && el.parentElement ? el.parentElement : el;
    target.scrollIntoView({ block: 'center', behavior: 'smooth' });
    target.classList.remove('setting-flash');
    void target.offsetWidth; // reinicia la animación si ya estaba resaltado
    target.classList.add('setting-flash');
    const t = setTimeout(() => target.classList.remove('setting-flash'), 1800);
    return () => {
      clearTimeout(t);
      target.classList.remove('setting-flash');
    };
  }, [focus]);

  // Atajos globales: Ctrl/Cmd+K o "/" enfocan el buscador
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName));
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ---- Acciones rápidas (buscables) ----
  const actions: QuickAction[] = [
    { id: 'export', label: `Descargar PNG alta resolución (${exportDpi} DPI)`, keywords: 'exportar imprimir guardar imagen png', run: onExport },
    ...EXPORT_DPI_OPTIONS.map((dpi) => ({
      id: `dpi-${dpi}`,
      label: `Calidad de exportación: ${dpi} DPI`,
      keywords: 'resolucion calidad exportar dpi',
      run: () => onSettings({ ...settings, exportDpi: dpi }),
    })),
    { id: 'top-upload', label: 'Subir imagen principal', keywords: 'foto cargar arte', section: 'top', run: () => goTo('top', 'Subir imagen') },
    { id: 'palette-random', label: 'Generar combinación aleatoria de colores', keywords: 'paleta aleatoria random colores calendario', section: 'colors', run: () => onRandomPalette() },
    ...PALETTE_NAMES.map((n) => ({ id: `palette-${n}`, label: `Paleta del calendario: ${n}`, keywords: 'paleta tema aplicar calendario', section: 'colors' as const, run: () => onRandomPalette(n) })),
    { id: 'ad-random', label: 'Combinación aleatoria del banner', keywords: 'paleta aleatoria random colores banner', section: 'banner', run: () => onRandomAdPalette() },
    ...AD_PALETTE_NAMES.map((n) => ({ id: `ad-palette-${n}`, label: `Paleta del banner: ${n}`, keywords: 'paleta tema aplicar banner', section: 'banner' as const, run: () => onRandomAdPalette(n) })),
    { id: 'ad-design', label: 'Banner: usar editor dinámico', keywords: 'modo diseño texto', section: 'banner', run: () => onSettings({ ...settings, ad: { ...settings.ad, mode: 'design' } }) },
    { id: 'ad-image', label: 'Banner: usar imagen propia', keywords: 'modo foto subir', section: 'banner', run: () => onSettings({ ...settings, ad: { ...settings.ad, mode: 'image' } }) },
    { id: 'design-reset', label: 'Restablecer diseño del calendario', keywords: 'colores bordes reiniciar', section: 'borders', run: onResetDesign },
    { id: 'holidays-reset', label: 'Restaurar feriados 2027', keywords: 'festivos reiniciar', section: 'holidays', run: onResetHolidays },
    { id: 'holidays-clear', label: 'Limpiar todos los feriados', keywords: 'festivos borrar quitar', section: 'holidays', run: onClearHolidays },
    { id: 'config-download', label: 'Descargar configuración (.json)', keywords: 'guardar respaldo exportar json', section: 'config', run: () => config.onDownload(false) },
    { id: 'config-load', label: 'Cargar configuración (.json)', keywords: 'abrir importar json', section: 'config', run: () => goTo('config', 'Archivo de configuración') },
  ];

  const results = searchPanel(query, actions);
  const searching = query.trim().length > 0;

  const onQuery = (q: string) => {
    setQuery(q);
    setSelected(0);
  };

  const pick = (r: SearchResult) => {
    setQuery('');
    searchRef.current?.blur();
    if (r.kind === 'section') return openSection(r.section.id);
    if (r.kind === 'setting') return goTo(r.entry.section, r.entry.label, r.entry.tab, r.entry.hint);
    r.action.run();
    if (r.action.section) setActive(r.action.section);
  };

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!results.length) return;
      const d = e.key === 'ArrowDown' ? 1 : -1;
      setSelected((i) => (i + d + results.length) % results.length);
    } else if (e.key === 'Enter' && results[selected]) {
      e.preventDefault();
      pick(results[selected]);
    } else if (e.key === 'Escape') {
      if (query) onQuery('');
      else e.currentTarget.blur();
    }
  };

  // ---- Ajustes del calendario ----
  const setColor = (k: keyof CalendarColors) => (v: string) => onSettings({ ...settings, colors: { ...colors, [k]: v }, paletteName: 'Personalizado' });
  const setBorder =
    <K extends keyof BorderCfg>(k: K) =>
    (v: BorderCfg[K]) =>
      onSettings({ ...settings, border: { ...border, [k]: v } });

  const counts = Object.fromEntries(DAY_TYPES.map((t) => [t, Object.values(holidays).filter((v) => v === t).length])) as Record<DayType, number>;
  const preset = PAGE_PRESETS.find((x) => x.id === settings.page.preset)?.label;
  const pageMm = `${+(settings.page.w * 10).toFixed(1)} × ${+(settings.page.h * 10).toFixed(1)} mm`;

  const sectionRows: { key: SectionKey; label: string; color: string }[] = [
    { key: 'top', label: 'Imagen principal', color: 'bg-sky-500' },
    { key: 'banner', label: 'Banner publicidad', color: 'bg-fuchsia-500' },
    { key: 'calendar', label: 'Calendario', color: 'bg-amber-500' },
  ];

  const summaries: Partial<Record<PanelSectionId, string>> = {
    top: images.top ? 'Con imagen' : 'Sin imagen',
    banner: settings.ad.mode === 'image' ? 'Imagen propia' : settings.ad.name,
    page: `${preset} · ${pageMm}`,
    proportions: `Calendario ${pctToCm(sections.calendar).toFixed(1)} cm`,
    colors: settings.paletteName,
    borders: `${BORDER_STYLE_LABELS[border.style]} · ${border.width}px`,
    holidays: `${Object.keys(holidays).length} días marcados`,
    config: 'Guardar o cargar .json',
  };

  const renderSection = (id: PanelSectionId): ReactNode => {
    switch (id) {
      case 'top':
        return (
          <Section>
            <ImageControls
              image={images.top}
              cfg={settings.top}
              defaults={D.top}
              heightCm={pctToCm(sections.top)}
              usableW={usable.w}
              onImage={(v) => onImage('top', v)}
              onCfg={(v) => onSettings({ ...settings, top: v })}
              before={
                <ArtPromptBuilder
                  art={settings.art}
                  onArt={(art) => onSettings({ ...settings, art })}
                  wCm={usable.w}
                  hCm={pctToCm(sections.top)}
                  dpi={exportDpi}
                />
              }
              after={<ThemeSuggestions image={images.top} current={settings.paletteName} onApply={onApplyTheme} />}
            />
          </Section>
        );

      case 'banner':
        return (
          <AdPanel
            ad={settings.ad}
            logo={images.logo}
            heightCm={pctToCm(sections.banner)}
            usableW={usable.w}
            gapCm={settings.gapCm}
            onAd={(ad) => onSettings({ ...settings, ad })}
            onLogo={(v) => onImage('logo', v)}
            onRandom={onRandomAdPalette}
            tab={adTab}
            onTab={setAdTab}
            imageControls={
              <ImageControls
                image={images.banner}
                cfg={settings.banner}
                defaults={D.banner}
                heightCm={pctToCm(sections.banner)}
                onImage={(v) => onImage('banner', v)}
                onCfg={(v) => onSettings({ ...settings, banner: v })}
              />
            }
          />
        );

      case 'page':
        return <PageSection page={settings.page} geo={geo} onPage={onPage} />;

      case 'proportions':
        return (
          <Section>
            <div className="flex h-3 overflow-hidden rounded-full">
              {sectionRows.map((s) => (
                <div key={s.key} className={s.color} style={{ width: `${sections[s.key]}%` }} />
              ))}
            </div>
            {sectionRows.map((s) => (
              <div key={s.key} data-setting-label={`Altura: ${s.label}`}>
                <Slider
                  label={
                    <span className="flex items-center gap-1.5">
                      <span className={`inline-block h-2 w-2 rounded-full ${s.color}`} />
                      {s.label}
                    </span>
                  }
                  min={limits[s.key].min}
                  max={limits[s.key].max}
                  step={0.1}
                  value={sections[s.key]}
                  def={D.sections[s.key]}
                  onChange={(v) => onSection(s.key, v)}
                  display={`${sections[s.key].toFixed(1)}% · ${pctToCm(sections[s.key]).toFixed(2)} cm`}
                />
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-1.5" data-setting-label="Alturas rápidas del calendario">
              <span className="text-[11px] text-slate-500">Calendario:</span>
              {[CAL_MIN_CM, 14.85, 15.5, 16, CAL_MAX_CM]
                .filter((cm) => cmToPct(cm) <= limits.calendar.max + 1e-6)
                .map((cm) => (
                  <button
                    key={cm}
                    type="button"
                    onClick={() => onSection('calendar', cmToPct(cm))}
                    className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300 hover:bg-slate-700"
                  >
                    {cm} cm
                  </button>
                ))}
            </div>
            <div className="text-[11px] text-slate-500">
              Total: {(sections.top + sections.banner + sections.calendar).toFixed(1)}% ={' '}
              {pctToCm(sections.top + sections.banner + sections.calendar).toFixed(2)} cm de área útil
            </div>
            <Slider
              label="Separación entre secciones"
              min={0}
              max={0.5}
              step={0.05}
              value={settings.gapCm}
              def={D.gapCm}
              onChange={(v) => onSettings({ ...settings, gapCm: v })}
              display={`${settings.gapCm.toFixed(2)} cm`}
            />
          </Section>
        );

      case 'colors':
        return (
          <Section>
            <button
              type="button"
              onClick={() => onRandomPalette()}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-gradient-to-r from-amber-500 via-rose-500 to-violet-500 px-3 py-2.5 text-sm font-semibold text-white shadow hover:brightness-110"
            >
              <Shuffle size={16} /> Generar Combinación Aleatoria
            </button>
            <div className="flex flex-wrap gap-1.5" data-setting-label="Paletas predefinidas">
              {PALETTE_NAMES.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onRandomPalette(n)}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] ${
                    settings.paletteName === n ? 'border-amber-500 text-amber-300' : 'border-slate-700 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="text-[11px] text-slate-500">Paleta actual: {settings.paletteName}</div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-1.5">
              <ColorField label="Fondo calendario" value={colors.calBg} def={D.colors.calBg} onChange={setColor('calBg')} />
              <ColorField label="Texto / números" value={colors.calText} def={D.colors.calText} onChange={setColor('calText')} />
              <ColorField label="Barra de mes" value={colors.monthBar} def={D.colors.monthBar} onChange={setColor('monthBar')} />
              <ColorField label="Texto barra mes" value={colors.monthBarText} def={D.colors.monthBarText} onChange={setColor('monthBarText')} />
              <ColorField label="Domingos" value={colors.sunday} def={D.colors.sunday} onChange={setColor('sunday')} />
              <ColorField label="Bordes" value={colors.border} def={D.colors.border} onChange={setColor('border')} />
              <ColorField label="Año 2027" value={colors.year} def={D.colors.year} onChange={setColor('year')} />
              <ColorField label="Estaciones" value={colors.accent} def={D.colors.accent} onChange={setColor('accent')} />
              <ColorField label="Feriado oficial" value={colors.official} def={D.colors.official} onChange={setColor('official')} />
              <ColorField label="Feriado México" value={colors.mexico} def={D.colors.mexico} onChange={setColor('mexico')} />
              <ColorField label="Holiday USA" value={colors.usa} def={D.colors.usa} onChange={setColor('usa')} />
              <ColorField label="Fondo hoja/margen" value={colors.pageBg} def={D.colors.pageBg} onChange={setColor('pageBg')} />
            </div>
          </Section>
        );

      case 'borders':
        return (
          <Section>
            <div>
              <FieldLabel>Estilo de borde</FieldLabel>
              <Segmented
                value={border.style}
                def={D.border.style}
                onChange={setBorder('style')}
                options={[
                  { value: 'solid', label: 'Sólido' },
                  { value: 'dashed', label: 'Guiones' },
                  { value: 'dotted', label: 'Puntos' },
                  { value: 'none', label: 'Ninguno' },
                ]}
              />
            </div>
            <Slider label="Grosor de borde" min={0.25} max={3} step={0.25} value={border.width} def={D.border.width} onChange={setBorder('width')} display={`${border.width}px`} />
            <Slider label="Redondeo de meses" min={0} max={12} step={1} value={border.radius} def={D.border.radius} onChange={setBorder('radius')} display={`${border.radius}px`} />
            <Toggle label="Cuadrícula entre días" checked={border.cellGrid} def={D.border.cellGrid} onChange={setBorder('cellGrid')} />
            <div>
              <FieldLabel>Barra del mes</FieldLabel>
              <Segmented
                value={settings.monthBarPos}
                def={D.monthBarPos}
                onChange={(v) => onSettings({ ...settings, monthBarPos: v })}
                options={[
                  { value: 'top', label: 'Arriba' },
                  { value: 'bottom', label: 'Abajo' },
                ]}
              />
            </div>
            <button type="button" onClick={onResetDesign} className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-amber-300">
              <RotateCcw size={12} /> Restablecer diseño del calendario
            </button>
          </Section>
        );

      case 'holidays':
        return (
          <Section>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Haz clic sobre cualquier número del calendario para ciclar su estado:
              <br />
              <span className="text-slate-300">Normal → Feriado Oficial → Feriado México → Holiday USA</span>
            </p>
            <div className="space-y-1" data-setting-label="Feriados marcados">
              {DAY_TYPES.map((t) => (
                <div key={t} className="flex items-center gap-2 text-[11px] text-slate-300">
                  <span className="h-3 w-3 rounded-sm" style={{ background: colors[t] }} />
                  <span className="flex-1">{TYPE_LABELS[t]}</span>
                  <span className="font-mono text-slate-500">{counts[t]}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={onResetHolidays} className="flex-1 rounded-md bg-slate-800 px-2 py-1.5 text-[11px] text-slate-200 hover:bg-slate-700">
                Restaurar feriados 2027
              </button>
              <button type="button" onClick={onClearHolidays} className="flex-1 rounded-md bg-slate-800 px-2 py-1.5 text-[11px] text-slate-200 hover:bg-slate-700">
                Limpiar todos
              </button>
            </div>
          </Section>
        );

      case 'config':
        return <ConfigSection {...config} />;
    }
  };

  return (
    <aside className="flex h-full flex-none flex-col border-r border-slate-800 bg-slate-950" style={{ width }}>
      <header className="space-y-3 border-b border-slate-800 px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="text-amber-400" size={20} />
            <h1 className="font-display text-lg font-semibold tracking-wide text-white">Calendario 2027</h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {preset} · {pageMm} · margen {settings.page.margin.toFixed(2)} cm · {exportDpi} DPI
          </p>
        </div>
        <SearchBox ref={searchRef} query={query} onQuery={onQuery} onKeyDown={onSearchKey} />
      </header>

      {!searching && active && <SectionBar active={active} onOpen={openSection} onHome={() => openSection(null)} />}

      <div ref={contentRef} className="panel-scroll flex-1 overflow-y-auto">
        {searching ? (
          <SearchResults results={results} selected={selected} onHover={setSelected} onPick={pick} />
        ) : active ? (
          <>
            {notice && (
              <div className="mx-5 mt-3 flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                <Info size={13} className="mt-px flex-none" />
                {notice}
              </div>
            )}
            {renderSection(active)}
          </>
        ) : (
          <SectionGallery summaries={summaries} onOpen={openSection} />
        )}
      </div>

      <footer className="border-t border-slate-800 bg-slate-950 p-4">
        <div className="mb-3 space-y-1">
          <div className="text-[11px] text-slate-400">Calidad de exportación</div>
          <Segmented
            options={EXPORT_DPI_OPTIONS.map((dpi) => ({ value: dpi, label: `${dpi} DPI` }))}
            value={settings.exportDpi}
            def={D.exportDpi}
            onChange={(exportDpi) => onSettings({ ...settings, exportDpi })}
          />
          {tooBig && (
            <div className="text-[11px] text-amber-300/90">
              Ojo: {exportPx.w} × {exportPx.h} px supera el límite de {MAX_EXPORT_SIDE} px por lado; el PNG saldría reducido y no a tamaño real. Usa una resolución menor.
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onExport}
          disabled={exporting}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-3 py-3 text-sm font-semibold text-white shadow hover:bg-emerald-500 disabled:cursor-wait disabled:opacity-70"
        >
          {exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          {exporting ? 'Generando PNG…' : `Descargar PNG Alta Resolución (${exportDpi} DPI)`}
        </button>
        <div className="mt-2 text-center text-[11px] text-slate-500">
          {exportMsg || `${exportPx.w} × ${exportPx.h} px · ${exportDpi} DPI · incluye margen de ${settings.page.margin.toFixed(2)} cm`}
        </div>
      </footer>
    </aside>
  );
}
