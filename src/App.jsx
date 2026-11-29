import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Maximize2, ZoomIn, ZoomOut, Eye, EyeOff } from 'lucide-react';
import Sheet from './components/Sheet';
import ControlPanel from './components/ControlPanel';
import { DEFAULT_SETTINGS, mergeDeep } from './lib/defaults';
import { DEFAULT_HOLIDAYS, dayKey, nextType } from './lib/holidays';
import { generatePalette } from './lib/colors';
import { generateAdPalette } from './lib/adDefaults';
import { SHEET, SHEET_PX, setSectionPct } from './lib/dimensions';
import { exportSheetPng } from './lib/exportPng';

const STORAGE_KEY = 'calendario2027:v1';
const LOGO_KEY = 'calendario2027:logo';

function loadLogo() {
  try {
    const raw = localStorage.getItem(LOGO_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [saved] = useState(loadSaved);
  const [settings, setSettings] = useState(() => mergeDeep(DEFAULT_SETTINGS, saved?.settings));
  const [holidays, setHolidays] = useState(() => saved?.holidays ?? { ...DEFAULT_HOLIDAYS });
  const [images, setImages] = useState(() => ({ top: null, banner: null, logo: loadLogo() }));
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState('');
  const [zoom, setZoom] = useState(null); // null = ajustar a la ventana
  const [fitScale, setFitScale] = useState(0.5);
  const [showGuides, setShowGuides] = useState(true);

  const sheetRef = useRef(null);
  const viewportRef = useRef(null);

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

  // Escala de vista previa para que la hoja completa quepa en el panel derecho
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setFitScale(Math.max(0.1, Math.min((width - 64) / SHEET_PX.w, (height - 64) / SHEET_PX.h)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = zoom ?? fitScale;

  const toggleDay = useCallback((month1, day) => {
    setHolidays((h) => {
      const k = dayKey(month1, day);
      const t = nextType(h[k]);
      const next = { ...h };
      if (t) next[k] = t;
      else delete next[k];
      return next;
    });
  }, []);

  const onSection = useCallback((key, value) => {
    setSettings((s) => ({ ...s, sections: setSectionPct(s.sections, key, value) }));
  }, []);

  const onRandomPalette = useCallback((name) => {
    const { name: paletteName, colors: generated } = generatePalette(name);
    const { radius, ...colors } = generated;
    setSettings((s) => ({
      ...s,
      paletteName,
      colors: { ...s.colors, ...colors },
      border: { ...s.border, radius },
    }));
  }, []);

  const onRandomAdPalette = useCallback((name) => {
    const { name: paletteName, colors } = generateAdPalette(name);
    setSettings((s) => ({ ...s, ad: { ...s.ad, paletteName, colors } }));
  }, []);

  const onExport = async () => {
    if (!sheetRef.current) return;
    setExporting(true);
    setExportMsg('');
    // Espera un frame para desactivar los estilos interactivos (hover) antes de capturar
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      const { width, height } = await exportSheetPng(sheetRef.current, {
        dpi: 300,
        filename: 'calendario-2027-oficio-300dpi.png',
        backgroundColor: settings.colors.pageBg,
      });
      setExportMsg(`✔ Exportado: ${width} × ${height} px a 300 DPI`);
    } catch (err) {
      console.error(err);
      setExportMsg('✖ Error al exportar. Revisa la consola (imágenes muy grandes pueden fallar).');
    } finally {
      setExporting(false);
    }
  };

  const marginPx = (SHEET.margin / SHEET.w) * SHEET_PX.w;

  return (
    <div className="flex h-full overflow-hidden">
      <ControlPanel
        settings={settings}
        images={images}
        holidays={holidays}
        exporting={exporting}
        exportMsg={exportMsg}
        onImage={(key, v) => setImages((im) => ({ ...im, [key]: v }))}
        onSettings={setSettings}
        onSection={onSection}
        onRandomPalette={onRandomPalette}
        onRandomAdPalette={onRandomAdPalette}
        onResetHolidays={() => setHolidays({ ...DEFAULT_HOLIDAYS })}
        onClearHolidays={() => setHolidays({})}
        onResetDesign={() => setSettings((s) => ({ ...DEFAULT_SETTINGS, ad: s.ad }))}
        onExport={onExport}
      />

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
              style={{ width: SHEET_PX.w * scale, height: SHEET_PX.h * scale, flex: 'none' }}
            >
              <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: SHEET_PX.w, height: SHEET_PX.h }}>
                <Sheet ref={sheetRef} settings={settings} images={images} holidays={holidays} onToggleDay={toggleDay} interactive={!exporting} />
              </div>
              {showGuides && (
                <div
                  className="pointer-events-none absolute border border-dashed border-cyan-400/80"
                  style={{ inset: marginPx * scale }}
                  title="Área útil 20.59 × 33 cm"
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
