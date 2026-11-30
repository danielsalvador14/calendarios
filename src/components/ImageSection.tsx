import { ImageIcon } from 'lucide-react';
import type { ImageCfg } from '../lib/types';

interface ImageSectionProps {
  heightCm: number;
  gapCm: number;
  image: string | null;
  cfg: ImageCfg;
  placeholder: string;
}

export default function ImageSection({ heightCm, gapCm, image, cfg, placeholder }: ImageSectionProps) {
  return (
    <div style={{ height: `${heightCm}cm`, paddingBottom: `${gapCm}cm`, flex: 'none', boxSizing: 'border-box' }}>
      <div
        style={{
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          position: 'relative',
          borderRadius: `${cfg.radius}cm`,
          background: cfg.bg,
        }}
      >
        {image ? (
          <img
            src={image}
            alt=""
            draggable={false}
            style={{
              display: 'block',
              width: '100%',
              height: '100%',
              maxWidth: 'none',
              objectFit: cfg.fit,
              objectPosition: `${cfg.x}% ${cfg.y}%`,
              transform: `scale(${cfg.zoom})`,
              transformOrigin: `${cfg.x}% ${cfg.y}%`,
            }}
          />
        ) : (
          <div
            data-export-ignore
            className="absolute inset-[6px] flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-slate-400/70 text-slate-500"
          >
            <ImageIcon size={34} strokeWidth={1.5} />
            <span className="text-[13px] font-semibold uppercase tracking-wider">{placeholder}</span>
            <span className="text-[11px]">Sube una imagen desde el panel izquierdo</span>
          </div>
        )}
      </div>
    </div>
  );
}
