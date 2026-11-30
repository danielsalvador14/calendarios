import { useState, type ReactNode } from 'react';
import { ChevronDown, RotateCcw, type LucideIcon } from 'lucide-react';

type Primitive = string | number | boolean;

const same = (a: Primitive, b: Primitive): boolean =>
  typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-6 : String(a).toLowerCase() === String(b).toLowerCase();

interface ResetButtonProps<T extends Primitive> {
  value: T;
  /** Valor inicial; si es undefined no se muestra nada. */
  def?: T;
  onReset: (v: T) => void;
  title?: string;
}

/**
 * Botón ↺ para volver un valor a su estado inicial. Solo aparece si el valor cambió
 * (`def` = valor inicial; si es undefined no se muestra nada).
 */
export function ResetButton<T extends Primitive>({ value, def, onReset, title = 'Restablecer valor inicial' }: ResetButtonProps<T>) {
  if (def === undefined || same(value, def)) return null;
  return (
    <button
      type="button"
      title={title}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onReset(def);
      }}
      className="flex-none rounded p-0.5 text-slate-500 hover:bg-slate-800 hover:text-amber-300"
    >
      <RotateCcw size={11} />
    </button>
  );
}

interface SectionProps {
  icon?: LucideIcon;
  title: ReactNode;
  children?: ReactNode;
  defaultOpen?: boolean;
}

export function Section({ icon: Icon, title, children, defaultOpen = true }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b border-slate-800">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-5 py-3 text-left text-[13px] font-semibold text-slate-100 hover:bg-slate-800/40"
      >
        {Icon && <Icon size={16} className="text-amber-400" />}
        {title}
        <ChevronDown size={16} className={`ml-auto text-slate-500 transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && <div className="space-y-3 px-5 pb-5">{children}</div>}
    </section>
  );
}

interface SliderProps {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  display?: ReactNode;
  def?: number;
}

export function Slider({ label, value, min, max, step = 1, onChange, display, def }: SliderProps) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2 text-xs text-slate-400">
        <span>{label}</span>
        <span className="flex items-center gap-1">
          <ResetButton value={value} def={def} onReset={onChange} />
          <span className="font-mono text-[11px] text-slate-200">{display ?? value}</span>
        </span>
      </div>
      <input
        type="range"
        className="w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
}

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  def?: string;
}

export function ColorField({ label, value, onChange, def }: ColorFieldProps) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-slate-800 bg-slate-900 px-2 py-1.5">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-6 w-7 flex-none cursor-pointer rounded border-0 bg-transparent p-0"
        aria-label={label}
      />
      <span className="min-w-0 flex-1 truncate text-[11px] text-slate-300">{label}</span>
      <ResetButton value={value} def={def} onReset={onChange} />
      <span className="font-mono text-[10px] uppercase text-slate-500">{value}</span>
    </div>
  );
}

interface SegmentedProps<T extends string | number> {
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  def?: T;
}

export function Segmented<T extends string | number>({ options, value, onChange, def }: SegmentedProps<T>) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex flex-1 rounded-md border border-slate-700 bg-slate-900 p-0.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`flex-1 rounded px-2 py-1 text-[11px] font-medium transition ${
              value === o.value ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <ResetButton value={value} def={def} onReset={onChange} />
    </div>
  );
}

interface ToggleProps {
  label: ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
  def?: boolean;
}

export function Toggle({ label, checked, onChange, def }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs text-slate-300">
      <span className="flex items-center gap-1">
        {label}
        <ResetButton value={checked} def={def} onReset={onChange} />
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={typeof label === 'string' ? label : undefined}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 flex-none rounded-full transition ${checked ? 'bg-amber-500' : 'bg-slate-700'}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </button>
    </div>
  );
}

interface FieldLabelProps<T extends Primitive> {
  children: ReactNode;
  value?: T;
  def?: T;
  onReset?: (v: T) => void;
}

/** Etiqueta de campo; con `value`/`def`/`onReset` muestra el botón ↺. */
export function FieldLabel<T extends Primitive>({ children, value, def, onReset }: FieldLabelProps<T>) {
  return (
    <div className="mb-1 flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">
      <span>{children}</span>
      {onReset && value !== undefined && <ResetButton value={value} def={def} onReset={onReset} />}
    </div>
  );
}
