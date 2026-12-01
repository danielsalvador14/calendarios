import { useRef, type ChangeEvent, type ReactNode } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { Slider, ColorField, Segmented, FieldLabel } from './ui';
import type { ImageCfg } from '../lib/types';

interface ImageControlsProps {
  image: string | null;
  cfg: ImageCfg;
  defaults: ImageCfg;
  onImage: (dataUrl: string | null) => void;
  onCfg: (cfg: ImageCfg) => void;
  heightCm: number;
  /** Si se da, muestra la línea "Área: ancho × alto". */
  usableW?: number;
  /** Contenido extra antes del botón de subir y después de la vista previa. */
  before?: ReactNode;
  after?: ReactNode;
}

/** Controles de una imagen (principal o banner): subir, encuadre, zoom, posición y fondo. */
export default function ImageControls({ image, cfg, defaults, onImage, onCfg, heightCm, usableW, before, after }: ImageControlsProps) {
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

  return (
    <>
      {usableW !== undefined && (
        <div className="text-[11px] text-slate-500">
          Área: {usableW.toFixed(2)} × {heightCm.toFixed(2)} cm
        </div>
      )}
      {before}
      <div className="flex gap-2" data-setting-label="Subir imagen">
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
      {image && <img src={image} alt="" className="h-20 w-full rounded border border-slate-800 bg-slate-900 object-contain" />}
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
}
