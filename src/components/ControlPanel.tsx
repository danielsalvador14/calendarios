import { useRef, type ChangeEvent, type ReactNode } from 'react';
import {
  Image as ImageIcon,
  Ruler,
  Palette,
  Shuffle,
  Square,
  CalendarDays,
  Download,
  Upload,
  Trash2,
  RotateCcw,
  Loader2,
  type LucideIcon,
} from 'lucide-react';
import AdPanel from './AdPanel';
import ConfigSection, { type ConfigActions } from './ConfigSection';
import { DEFAULT_SETTINGS as D } from '../lib/defaults';
import { Section, Slider, ColorField, Segmented, Toggle, FieldLabel } from './ui';
import { CAL_MIN_CM, CAL_MAX_CM, EXPORT_DPI_OPTIONS, PAGE_PRESETS, exceedsCanvasLimit, type Geometry } from '../lib/dimensions';
import PageSection from './PageSection';
import { ArtPromptBuilder, ThemeSuggestions } from './ArtTools';
import type { ImageTheme } from '../lib/imagePalette';
import { PALETTE_NAMES } from '../lib/colors';
import { TYPE_LABELS, DAY_TYPES } from '../lib/holidays';
import type { BorderCfg, CalendarColors, DayType, Holidays, ImageCfg, ImageKey, Images, Page, SectionKey, Settings } from '../lib/types';

interface ImageControlsProps {
  title?: string;
  icon?: LucideIcon;
  image: string | null;
  cfg: ImageCfg;
  defaults: ImageCfg;
  onImage: (dataUrl: string | null) => void;
  onCfg: (cfg: ImageCfg) => void;
  heightCm: number;
  /** Requerido salvo con `bare` (sin encabezado ni medidas). */
  usableW?: number;
  bare?: boolean;
  /** Contenido extra antes del botón de subir y después de la vista previa. */
  before?: ReactNode;
  after?: ReactNode;
}

function ImageControls({ title, icon, image, cfg, defaults, onImage, onCfg, heightCm, usableW = 0, bare = false, before, after }: ImageControlsProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const set =
    <K extends keyof ImageCfg>(k: K) =>
    (v: ImageCfg[K]) =>
      onCfg({ ...cfg, [k]: v });

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onImage(typeof reader.result === 'string' ? reader.result : null);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const body = (
    <>
      {!bare && (
        <div className="text-[11px] text-slate-500">
          Área: {usableW.toFixed(2)} × {heightCm.toFixed(2)} cm
        </div>
      )}
      {before}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex flex-1 items-center justify-center gap-2 rounded-md bg-slate-800 px-3 py-2 text-xs font-medium text-slate-100 hover:bg-slate-700"
        >
          <Upload size={14} /> {image ? 'Cambiar imagen' : 'Subir imagen'}
        </button>
        {image && (
          <button
            type="button"
            onClick={() => onImage(null)}
            className="rounded-md bg-slate-800 px-3 text-slate-300 hover:bg-red-900/60 hover:text-red-200"
            title="Quitar imagen"
          >
            <Trash2 size={14} />
          </button>
        )}
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
      {image && <img src={image} alt="" className="h-20 w-full rounded border border-slate-800 object-contain bg-slate-900" />}
      {after}

      <div>
        <FieldLabel>Ajuste</FieldLabel>
        <Segmented<ImageCfg['fit']>
          value={cfg.fit}
          def={defaults.fit}
          onChange={set('fit')}
          options={[
            { value: 'cover', label: 'Cubrir (cover)' },
            { value: 'contain', label: 'Contener (contain)' },
          ]}
        />
      </div>
      <Slider label="Zoom" min={1} max={3} step={0.01} value={cfg.zoom} def={defaults.zoom} onChange={set('zoom')} display={`${Math.round(cfg.zoom * 100)}%`} />
      <div className="grid grid-cols-2 gap-3">
        <Slider label="Posición X" min={0} max={100} value={cfg.x} def={defaults.x} onChange={set('x')} display={`${cfg.x}%`} />
        <Slider label="Posición Y" min={0} max={100} value={cfg.y} def={defaults.y} onChange={set('y')} display={`${cfg.y}%`} />
      </div>
      <Slider label="Bordes redondeados" min={0} max={1.5} step={0.05} value={cfg.radius} def={defaults.radius} onChange={set('radius')} display={`${cfg.radius.toFixed(2)} cm`} />
      <ColorField label="Fondo de la sección" value={cfg.bg} def={defaults.bg} onChange={set('bg')} />
    </>
  );
  return bare ? body : (
    <Section icon={icon} title={title}>
      {body}
    </Section>
  );
}

interface ControlPanelProps {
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

export default function ControlPanel({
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
  const setColor = (k: keyof CalendarColors) => (v: string) => onSettings({ ...settings, colors: { ...colors, [k]: v }, paletteName: 'Personalizado' });
  const setBorder =
    <K extends keyof BorderCfg>(k: K) =>
    (v: BorderCfg[K]) =>
      onSettings({ ...settings, border: { ...border, [k]: v } });

  const counts = Object.fromEntries(DAY_TYPES.map((t) => [t, Object.values(holidays).filter((v) => v === t).length])) as Record<DayType, number>;

  const sectionRows: { key: SectionKey; label: string; color: string }[] = [
    { key: 'top', label: 'Imagen principal', color: 'bg-sky-500' },
    { key: 'banner', label: 'Banner publicidad', color: 'bg-fuchsia-500' },
    { key: 'calendar', label: 'Calendario', color: 'bg-amber-500' },
  ];

  return (
    <aside className="flex h-full w-[380px] flex-none flex-col border-r border-slate-800 bg-slate-950">
      <header className="border-b border-slate-800 px-5 py-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="text-amber-400" size={20} />
          <h1 className="font-display text-lg font-semibold tracking-wide text-white">Calendario 2027</h1>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          {PAGE_PRESETS.find((x) => x.id === settings.page.preset)?.label} · {+(settings.page.w * 10).toFixed(1)} × {+(settings.page.h * 10).toFixed(1)} mm · margen{' '}
          {settings.page.margin.toFixed(2)} cm · {exportDpi} DPI
        </p>
      </header>

      <div className="panel-scroll flex-1 overflow-y-auto">
        <ImageControls
          title="Imagen principal / Arte"
          icon={ImageIcon}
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
        <AdPanel
          ad={settings.ad}
          logo={images.logo}
          heightCm={pctToCm(sections.banner)}
          usableW={usable.w}
          gapCm={settings.gapCm}
          onAd={(ad) => onSettings({ ...settings, ad })}
          onLogo={(v) => onImage('logo', v)}
          onRandom={onRandomAdPalette}
          imageControls={
            <ImageControls
              bare
              image={images.banner}
              cfg={settings.banner}
              defaults={D.banner}
              heightCm={pctToCm(sections.banner)}
              onImage={(v) => onImage('banner', v)}
              onCfg={(v) => onSettings({ ...settings, banner: v })}
            />
          }
        />

        <PageSection page={settings.page} geo={geo} onPage={onPage} />

        <Section icon={Ruler} title="Proporciones de la hoja">
          <div className="flex h-3 overflow-hidden rounded-full">
            {sectionRows.map((s) => (
              <div key={s.key} className={s.color} style={{ width: `${sections[s.key]}%` }} />
            ))}
          </div>
          {sectionRows.map((s) => (
            <Slider
              key={s.key}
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
          ))}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-500">Calendario:</span>
            {[CAL_MIN_CM, 14.85, 15.5, 16, CAL_MAX_CM].filter((cm) => cmToPct(cm) <= limits.calendar.max + 1e-6).map((cm) => (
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

        <Section icon={Palette} title="Colores del calendario">
          <button
            type="button"
            onClick={() => onRandomPalette()}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-gradient-to-r from-amber-500 via-rose-500 to-violet-500 px-3 py-2.5 text-sm font-semibold text-white shadow hover:brightness-110"
          >
            <Shuffle size={16} /> Generar Combinación Aleatoria
          </button>
          <div className="flex flex-wrap gap-1.5">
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
          <div className="grid grid-cols-2 gap-1.5">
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

        <Section icon={Square} title="Bordes y estilo">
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
          <button
            type="button"
            onClick={onResetDesign}
            className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-amber-300"
          >
            <RotateCcw size={12} /> Restablecer diseño del calendario
          </button>
        </Section>

        <Section icon={CalendarDays} title="Días feriados">
          <p className="text-[11px] leading-relaxed text-slate-400">
            Haz clic sobre cualquier número del calendario para ciclar su estado:
            <br />
            <span className="text-slate-300">Normal → Feriado Oficial → Feriado México → Holiday USA</span>
          </p>
          <div className="space-y-1">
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

        <ConfigSection {...config} />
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
              Ojo: {exportPx.w} × {exportPx.h} px puede exceder el límite del navegador y fallar; prueba una resolución menor.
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
