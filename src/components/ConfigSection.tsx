import { useRef, useState, type ChangeEvent } from 'react';
import { Settings2, FileDown, FileUp, RotateCcw } from 'lucide-react';
import { Section, Toggle } from './ui';

/** Acciones de configuración (.json) que provee App. */
export interface ConfigActions {
  hasPhotos: boolean;
  onDownload: (includePhotos: boolean) => void;
  /** Aplica el archivo y devuelve un resumen ("con logo, con fotos"); lanza Error con mensaje para el usuario. */
  onLoad: (file: File) => Promise<string>;
  onResetAll: () => void;
}

export default function ConfigSection({ onDownload, onLoad, onResetAll, hasPhotos }: ConfigActions) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [includePhotos, setIncludePhotos] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const info = await onLoad(file);
      setMsg({ ok: true, text: `✔ Configuración cargada: ${file.name}${info ? ` · ${info}` : ''}` });
    } catch (err) {
      setMsg({ ok: false, text: `✖ ${err instanceof Error ? err.message : String(err)}` });
    }
  };

  const btn = 'flex flex-1 items-center justify-center gap-1.5 rounded-md bg-slate-800 px-2 py-2 text-[11px] font-medium text-slate-100 hover:bg-slate-700';

  return (
    <Section icon={Settings2} title="Configuración">
      <p className="text-[11px] leading-relaxed text-slate-400">
        Guarda todos los valores (proporciones, colores, bordes, feriados, banner y logo) en un archivo <b>.json</b> para reutilizarlos después o en
        futuras versiones.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className={btn}
          onClick={() => {
            onDownload(includePhotos);
            setMsg({ ok: true, text: '✔ Configuración descargada' });
          }}
        >
          <FileDown size={14} /> Descargar configuración
        </button>
        <button type="button" className={btn} onClick={() => fileRef.current?.click()}>
          <FileUp size={14} /> Cargar configuración
        </button>
        <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={handleFile} />
      </div>
      <Toggle label="Incluir fotos (imagen principal y banner)" checked={includePhotos} onChange={setIncludePhotos} />
      {includePhotos && !hasPhotos && <p className="text-[10px] text-slate-500">No hay fotos cargadas por ahora.</p>}
      {includePhotos && hasPhotos && <p className="text-[10px] text-slate-500">El archivo será más pesado porque incluye las imágenes.</p>}
      {msg && <div className={`text-[11px] ${msg.ok ? 'text-emerald-300' : 'text-red-300'}`}>{msg.text}</div>}

      <div className="border-t border-slate-800 pt-3">
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <span className="flex-1 text-[11px] text-amber-200">¿Volver todo a los valores iniciales?</span>
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
                setMsg({ ok: true, text: '✔ Todos los valores volvieron a su estado inicial' });
              }}
              className="rounded-md bg-red-700 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-red-600"
            >
              Sí, restablecer
            </button>
            <button type="button" onClick={() => setConfirmReset(false)} className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-slate-700">
              Cancelar
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmReset(true)} className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-red-300">
            <RotateCcw size={12} /> Restablecer TODO a los valores iniciales
          </button>
        )}
        <p className="mt-1 text-[10px] text-slate-600">Las imágenes y el logo cargados no se borran.</p>
      </div>
    </Section>
  );
}
