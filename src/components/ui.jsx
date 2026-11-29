import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function Section({ icon: Icon, title, children, defaultOpen = true }) {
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

export function Slider({ label, value, min, max, step = 1, onChange, display }) {
  return (
    <label className="block">
      <div className="mb-1 flex items-baseline justify-between gap-2 text-xs text-slate-400">
        <span>{label}</span>
        <span className="font-mono text-[11px] text-slate-200">{display ?? value}</span>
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
    </label>
  );
}

export function ColorField({ label, value, onChange }) {
  return (
    <label className="flex items-center gap-2 rounded-md border border-slate-800 bg-slate-900 px-2 py-1.5">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-6 w-7 flex-none cursor-pointer rounded border-0 bg-transparent p-0"
      />
      <span className="min-w-0 flex-1 truncate text-[11px] text-slate-300">{label}</span>
      <span className="font-mono text-[10px] uppercase text-slate-500">{value}</span>
    </label>
  );
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="flex rounded-md border border-slate-700 bg-slate-900 p-0.5">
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
  );
}

export function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-slate-300">
      <span>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 flex-none rounded-full transition ${checked ? 'bg-amber-500' : 'bg-slate-700'}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </button>
    </label>
  );
}

export function FieldLabel({ children }) {
  return <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-slate-500">{children}</div>;
}
