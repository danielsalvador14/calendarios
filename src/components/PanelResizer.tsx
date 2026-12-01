import { useRef, type KeyboardEvent, type PointerEvent } from 'react';

interface PanelResizerProps {
  width: number;
  min: number;
  max: number;
  onWidth: (width: number) => void;
}

const STEP = 20;

/**
 * Divisor vertical arrastrable entre el panel y la vista previa.
 * Doble clic vuelve al ancho mínimo; con el foco, ← → ajustan el ancho.
 */
export default function PanelResizer({ width, min, max, onWidth }: PanelResizerProps) {
  const drag = useRef<{ x: number; w: number } | null>(null);
  const clamp = (w: number) => Math.round(Math.min(max, Math.max(min, w)));

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, w: width };
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) onWidth(clamp(drag.current.w + e.clientX - drag.current.x));
  };
  const endDrag = () => {
    drag.current = null;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      onWidth(clamp(width + (e.key === 'ArrowRight' ? STEP : -STEP)));
    } else if (e.key === 'Home') onWidth(min);
    else if (e.key === 'End') onWidth(max);
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Ancho del panel"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={width}
      tabIndex={0}
      title="Arrastra para cambiar el ancho del panel · doble clic: ancho mínimo"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={() => onWidth(min)}
      onKeyDown={onKeyDown}
      className="group relative z-10 -mx-1 w-2 flex-none cursor-col-resize focus:outline-none"
    >
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-slate-800 transition group-hover:w-1 group-hover:bg-amber-500/70 group-focus-visible:w-1 group-focus-visible:bg-amber-500" />
    </div>
  );
}
