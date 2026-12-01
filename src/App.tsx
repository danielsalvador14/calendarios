import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, ZoomIn, ZoomOut, Eye, EyeOff } from 'lucide-react';
import Sheet from './components/Sheet';
import ControlPanel from './components/ControlPanel';
import PanelResizer from './components/PanelResizer';
import { DEFAULT_SETTINGS } from './lib/defaults';
import { DEFAULT_HOLIDAYS, dayKey, nextType } from './lib/holidays';
import type { ConfigActions } from './components/ConfigSection';
import { normalizeSettings, sanitizeHolidays, sanitizeLogo, buildConfig, parseConfig, downloadJson } from './lib/config';
import { isRecord } from './lib/defaults';
import { generatePalette } from './lib/colors';
import { generateAdPalette } from './lib/adDefaults';
import { CM_TO_PX, getGeometry, refitSections, setSectionPct } from './lib/dimensions';
import { exportSheetPng } from './lib/exportPng';
import type { ImageTheme } from './lib/imagePalette';
import type { DayType, Holidays, ImageKey, Images, Logo, Page, SectionKey, Settings } from './lib/types';

const STORAGE_KEY = 'calendario2027:v1';
const LOGO_KEY = 'calendario2027:logo';
const PANEL_KEY = 'calendario2027:panelWidth';
/** Ancho mínimo del panel izquierdo (px); el máximo es la mitad de la ventana. */
const PANEL_MIN = 380;

/** Lee y parsea JSON de localStorage; null si no existe, no es JSON o no hay almacenamiento. */
function readStorage(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadLogo(): Logo | null {
  try {
    return sanitizeLogo(readStorage(LOGO_KEY));
  } catch {
    return null;
  }
}

function loadPanelWidth(): number {
  const v = readStorage(PANEL_KEY);
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(PANEL_MIN, Math.round(v)) : PANEL_MIN;
}

function loadSaved(): { settings?: unknown; holidays?: unknown } | null {
  const saved = readStorage(STORAGE_KEY);
  return isRecord(saved) ? saved : null;
}

export default function App() {
  const [saved] = useState(loadSaved);
  const [settings, setSettings] = useState<Settings>(() => normalizeSettings(saved?.settings));
  const [holidays, setHolidays] = useState<Holidays>(() => (saved?.holidays ? sanitizeHolidays(saved.holidays) : { ...DEFAULT_HOLIDAYS }));
  const [images, setImages] = useState<Images>(() => ({ top: null, banner: null, logo: loadLogo() }));
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState('');
  const [zoom, setZoom] = useState<number | null>(null); // null = ajustar a la ventana
  const [viewport, setViewport] = useState({ width: 800, height: 900 });
  const [showGuides, setShowGuides] = useState(true);
  const [panelWidth, setPanelWidth] = useState(loadPanelWidth);
  const [windowW, setWindowW] = useState(() => window.innerWidth);

  const sheetRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ settings, holidays }));
    } catch {
      /* almacenamiento no disponible */
    }
  }, [settings, holidays]);

  // El logo suele ser pequeño: se guarda aparte (si no cabe, simplemente no se guarda)
  useEffect(() => {
    try {
      if (images.logo) localStorage.setItem(LOGO_KEY, JSON.stringify(images.logo));
      else localStorage.removeItem(LOGO_KEY);
    } catch {
      /* cuota excedida */
    }
  }, [images.logo]);

  useEffect(() => {
    try {
      localStorage.setItem(PANEL_KEY, JSON.stringify(panelWidth));
    } catch {
      /* almacenamiento no disponible */
    }
  }, [panelWidth]);

  useEffect(() => {
    const onResize = () => setWindowW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Si la ventana se achica, el panel se limita a la mitad sin perder el ancho elegido
  const panelMax = Math.max(PANEL_MIN, Math.floor(windowW / 2));
  const panelW = Math.min(panelWidth, panelMax);

  // Escala de vista previa para que la hoja completa quepa en el panel derecho
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setViewport({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geo = useMemo(() => getGeometry(settings.page, settings.exportDpi), [settings.page, settings.exportDpi]);
  const fitScale = Math.max(0.1, Math.min((viewport.width - 64) / geo.sheetPx.w, (viewport.height - 64) / geo.sheetPx.h));
  const scale = zoom ?? fitScale;

  const toggleDay = useCallback((month1: number, day: number) => {
    setHolidays((h) => {
      const k = dayKey(month1, day);
      const t: DayType | null = nextType(h[k]);
      const next = { ...h };
      if (t) next[k] = t;
      else delete next[k];
      return next;
    });
  }, []);

  const onSection = useCallback((key: SectionKey, value: number) => {
    setSettings((s) => ({ ...s, sections: setSectionPct(s.sections, key, value, getGeometry(s.page).limits) }));
  }, []);

  // Cambiar tamaño de hoja o margen conserva la altura del calendario en cm (dentro de 14–17 cm)
  const onPage = useCallback((page: Page) => {
    setSettings((s) => ({ ...s, page, sections: refitSections(s.sections, s.page, page) }));
  }, []);

  const onRandomPalette = useCallback((name?: string) => {
    const { name: paletteName, colors, radius } = generatePalette(name);
    setSettings((s) => ({
      ...s,
      paletteName,
      colors: { ...s.colors, ...colors },
      border: { ...s.border, radius },
    }));
  }, []);

  const onRandomAdPalette = useCallback((name?: string) => {
    const { name: paletteName, colors } = generateAdPalette(name);
    setSettings((s) => ({ ...s, ad: { ...s.ad, paletteName, colors } }));
  }, []);

  // Tema sugerido a partir de los colores de la imagen principal
  const onApplyTheme = useCallback((theme: ImageTheme, includeBanner: boolean) => {
    const paletteName = `Imagen · ${theme.name}`;
    setSettings((s) => ({
      ...s,
      paletteName,
      colors: { ...s.colors, ...theme.colors },
      border: { ...s.border, radius: theme.radius },
      ad: includeBanner ? { ...s.ad, paletteName, colors: theme.ad } : s.ad,
    }));
  }, []);

  // ---- Configuración (.json) ----
  const config: ConfigActions = {
    hasPhotos: Boolean(images.top || images.banner),
    onDownload: (includePhotos) => {
      const stamp = new Date().toISOString().slice(0, 10);
      downloadJson(buildConfig({ settings, holidays, images, includePhotos }), `calendario-2027-config-${stamp}.json`);
    },
    onLoad: async (file) => {
      const cfg = parseConfig(await file.text());
      setSettings(cfg.settings);
      if (cfg.holidays) setHolidays(cfg.holidays);
      if (Object.keys(cfg.images).length) setImages((im) => ({ ...im, ...cfg.images }));
      const parts = [];
      if (cfg.images.logo) parts.push('con logo');
      if (cfg.images.top || cfg.images.banner) parts.push('con fotos');
      return parts.join(', ');
    },
    onResetAll: () => {
      setSettings(DEFAULT_SETTINGS);
      setHolidays({ ...DEFAULT_HOLIDAYS });
    },
  };

  const onExport = async () => {
    if (!sheetRef.current) return;
    setExporting(true);
    setExportMsg('');
    // Espera un frame para desactivar los estilos interactivos (hover) antes de capturar
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    try {
      const { width, height } = await exportSheetPng(sheetRef.current, {
        exportPx: geo.exportPx,
        dpi: geo.exportDpi,
        filename: `calendario-2027-${Math.round(settings.page.w * 10)}x${Math.round(settings.page.h * 10)}mm-${geo.exportDpi}dpi.png`,
        backgroundColor: settings.colors.pageBg,
      });
      setExportMsg(`✔ Exportado: ${width} × ${height} px a ${geo.exportDpi} DPI`);
    } catch (err) {
      console.error(err);
      setExportMsg('✖ Error al exportar. Revisa la consola (imágenes muy grandes pueden fallar).');
    } finally {
      setExporting(false);
    }
  };

  const marginPx = settings.page.margin * CM_TO_PX;

  return (
    <div className="flex h-full overflow-hidden">
      <ControlPanel
        width={panelW}
        settings={settings}
        images={images}
        holidays={holidays}
        exporting={exporting}
        exportMsg={exportMsg}
        onImage={<K extends ImageKey>(key: K, v: Images[K]) => setImages((im) => ({ ...im, [key]: v }))}
        onSettings={setSettings}
        onSection={onSection}
        onPage={onPage}
        geo={geo}
        onRandomPalette={onRandomPalette}
        onRandomAdPalette={onRandomAdPalette}
        onApplyTheme={onApplyTheme}
        onResetHolidays={() => setHolidays({ ...DEFAULT_HOLIDAYS })}
        onClearHolidays={() => setHolidays({})}
        onResetDesign={() =>
          setSettings((s) => ({
            ...DEFAULT_SETTINGS,
            ad: s.ad,
            art: s.art,
            page: s.page,
            exportDpi: s.exportDpi,
            sections: setSectionPct(DEFAULT_SETTINGS.sections, 'calendar', DEFAULT_SETTINGS.sections.calendar, getGeometry(s.page).limits),
          }))
        }
        onExport={onExport}
        config={config}
      />
      <PanelResizer width={panelW} min={PANEL_MIN} max={panelMax} onWidth={setPanelWidth} />

      <main className="relative flex min-w-0 flex-1 flex-col bg-[#2a2f3a]">
        {/* Barra de vista */}
        <div className="flex items-center gap-2 border-b border-black/30 bg-slate-900/80 px-4 py-2 text-xs text-slate-300">
          <span className="font-medium">Vista previa</span>
          <span className="text-slate-500">· {Math.round(scale * 100)}%</span>
          <div className="ml-auto flex items-center gap-1">
            <button type="button" title="Mostrar/ocultar guías de margen" onClick={() => setShowGuides((g) => !g)} className="rounded p-1.5 hover:bg-slate-700">
              {showGuides ? <Eye size={15} /> : <EyeOff size={15} />}
            </button>
            <button type="button" title="Alejar" onClick={() => setZoom(Math.max(0.2, +(scale - 0.1).toFixed(2)))} className="rounded p-1.5 hover:bg-slate-700">
              <ZoomOut size={15} />
            </button>
            <button type="button" title="Acercar" onClick={() => setZoom(Math.min(2.5, +(scale + 0.1).toFixed(2)))} className="rounded p-1.5 hover:bg-slate-700">
              <ZoomIn size={15} />
            </button>
            <button type="button" title="Ajustar a pantalla" onClick={() => setZoom(null)} className="rounded p-1.5 hover:bg-slate-700">
              <Maximize2 size={15} />
            </button>
            <button type="button" onClick={() => setZoom(1)} className="rounded px-2 py-1 hover:bg-slate-700">
              100%
            </button>
          </div>
        </div>

        <div ref={viewportRef} className="flex-1 overflow-auto">
          <div className="flex min-h-full min-w-full items-start justify-center p-8" style={{ width: 'max-content' }}>
            <div
              className="relative shadow-[0_10px_40px_rgba(0,0,0,0.5)]"
              style={{ width: geo.sheetPx.w * scale, height: geo.sheetPx.h * scale, flex: 'none' }}
            >
              <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: geo.sheetPx.w, height: geo.sheetPx.h }}>
                <Sheet ref={sheetRef} settings={settings} geo={geo} images={images} holidays={holidays} onToggleDay={toggleDay} interactive={!exporting} />
              </div>
              {showGuides && (
                <div
                  className="pointer-events-none absolute border border-dashed border-cyan-400/80"
                  style={{ inset: marginPx * scale }}
                  title={`Área útil ${geo.usable.w.toFixed(2)} × ${geo.usable.h.toFixed(2)} cm`}
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
