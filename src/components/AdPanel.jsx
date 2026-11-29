import { useRef, useState } from 'react';
import { Megaphone, Plus, Trash2, ChevronUp, ChevronDown, Shuffle, Upload, Ban } from 'lucide-react';
import { Section, Slider, ColorField, Segmented, Toggle, FieldLabel } from './ui';
import { PRESET_ICONS, PresetIcon } from './AdIcons';
import { FONTS } from '../lib/fonts';
import { AD_PALETTE_NAMES, WEEKDAYS, newId } from '../lib/adDefaults';
import { sanitizeSvg } from '../lib/svg';

const inputCls =
  'w-full min-w-0 rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-100 placeholder:text-slate-600 focus:border-amber-500 focus:outline-none';

function FontSelect({ value, onChange }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} style={{ fontFamily: FONTS.find((f) => f.name === value)?.stack }}>
      {FONTS.map((f) => (
        <option key={f.name} value={f.name} style={{ fontFamily: f.stack }}>
          {f.name}
          {f.bold ? '' : ' (un solo peso)'}
        </option>
      ))}
    </select>
  );
}

function LocationsEditor({ locations, onChange }) {
  const update = (i, patch) => onChange(locations.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= locations.length) return;
    const next = [...locations];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const iconBtn = 'rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 disabled:opacity-30 disabled:hover:bg-transparent';

  return (
    <div className="space-y-1.5">
      <datalist id="weekdays">
        {WEEKDAYS.map((d) => (
          <option key={d} value={d} />
        ))}
      </datalist>
      <div className="grid grid-cols-[88px_1fr_auto] gap-1.5 px-0.5 text-[10px] uppercase tracking-wider text-slate-500">
        <span>Día</span>
        <span>Lugar / Tianguis</span>
        <span />
      </div>
      {locations.map((l, i) => (
        <div key={l.id} className="grid grid-cols-[88px_1fr_auto] items-center gap-1.5">
          <input list="weekdays" value={l.day} onChange={(e) => update(i, { day: e.target.value })} className={inputCls} placeholder="Día" />
          <input value={l.place} onChange={(e) => update(i, { place: e.target.value })} className={inputCls} placeholder="Tianguis" />
          <div className="flex">
            <button type="button" title="Subir" className={iconBtn} disabled={i === 0} onClick={() => move(i, -1)}>
              <ChevronUp size={14} />
            </button>
            <button type="button" title="Bajar" className={iconBtn} disabled={i === locations.length - 1} onClick={() => move(i, 1)}>
              <ChevronDown size={14} />
            </button>
            <button type="button" title="Eliminar fila" className={`${iconBtn} hover:!text-red-300`} onClick={() => onChange(locations.filter((_, j) => j !== i))}>
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...locations, { id: newId(), day: '', place: '' }])}
        className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-slate-700 py-1.5 text-xs text-slate-300 hover:border-amber-500 hover:text-amber-300"
      >
        <Plus size={14} /> Agregar ubicación
      </button>
    </div>
  );
}

function LogoTab({ ad, logo, setAd, onLogo }) {
  const fileRef = useRef(null);
  const [error, setError] = useState('');
  const setLogo = (patch) => setAd({ logo: { ...ad.logo, ...patch } });

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (isSvg) onLogo({ kind: 'svg', markup: sanitizeSvg(reader.result), name: file.name });
        else onLogo({ kind: 'img', src: reader.result, name: file.name });
        setLogo({ source: 'upload' });
      } catch (err) {
        setError(err.message);
      }
    };
    if (isSvg) reader.readAsText(file);
    else reader.readAsDataURL(file);
  };

  const tile = (active) =>
    `flex aspect-square flex-col items-center justify-center gap-1 rounded-md border p-1.5 text-[9px] leading-tight ${
      active ? 'border-amber-500 bg-amber-500/10 text-amber-200' : 'border-slate-700 text-slate-400 hover:border-slate-500'
    }`;

  return (
    <>
      <FieldLabel>Íconos prediseñados</FieldLabel>
      <div className="grid grid-cols-4 gap-1.5">
        {Object.entries(PRESET_ICONS).map(([key, { label }]) => (
          <button key={key} type="button" title={label} className={tile(ad.logo.source === 'preset' && ad.logo.preset === key)} onClick={() => setLogo({ source: 'preset', preset: key })}>
            <PresetIcon name={key} color={ad.colors.accent} style={{ width: 30, height: 30 }} />
            <span className="text-center">{label}</span>
          </button>
        ))}
        <button type="button" className={tile(ad.logo.source === 'none')} onClick={() => setLogo({ source: 'none' })}>
          <Ban size={22} />
          <span>Sin logo</span>
        </button>
      </div>

      <FieldLabel>Logo propio (.svg o .png)</FieldLabel>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex flex-1 items-center justify-center gap-2 rounded-md bg-slate-800 px-3 py-2 text-xs font-medium text-slate-100 hover:bg-slate-700"
        >
          <Upload size={14} /> {logo ? 'Cambiar logo' : 'Subir logo'}
        </button>
        {logo && (
          <button
            type="button"
            onClick={() => {
              onLogo(null);
              if (ad.logo.source === 'upload') setLogo({ source: 'preset' });
            }}
            className="rounded-md bg-slate-800 px-3 text-slate-300 hover:bg-red-900/60 hover:text-red-200"
            title="Quitar logo"
          >
            <Trash2 size={14} />
          </button>
        )}
        <input ref={fileRef} type="file" accept=".svg,.png,image/svg+xml,image/png" className="hidden" onChange={handleFile} />
      </div>
      {error && <div className="text-[11px] text-red-300">{error}</div>}
      {logo && (
        <button type="button" onClick={() => setLogo({ source: 'upload' })} className={`w-full rounded-md border px-2 py-1.5 text-left text-[11px] ${ad.logo.source === 'upload' ? 'border-amber-500 text-amber-200' : 'border-slate-700 text-slate-400'}`}>
          {ad.logo.source === 'upload' ? '✔ Usando: ' : 'Usar: '}
          {logo.name} {logo.kind === 'svg' ? '(SVG)' : '(PNG)'}
        </button>
      )}
      {logo?.kind === 'svg' && ad.logo.source === 'upload' && (
        <Toggle label="Recolorear SVG con el color del logo" checked={ad.logo.recolor} onChange={(v) => setLogo({ recolor: v })} />
      )}

      <ColorField label="Color del logo SVG / bordes" value={ad.colors.accent} onChange={(v) => setAd({ colors: { ...ad.colors, accent: v }, paletteName: 'Personalizado' })} />
      <Slider label="Tamaño del logo" min={30} max={100} value={ad.logo.size} onChange={(v) => setLogo({ size: v })} display={`${ad.logo.size}% de la altura`} />
      <div>
        <FieldLabel>Posición</FieldLabel>
        <Segmented
          value={ad.logo.position}
          onChange={(v) => setLogo({ position: v })}
          options={[
            { value: 'left', label: 'Izquierda del texto' },
            { value: 'right', label: 'Derecha del texto' },
          ]}
        />
      </div>
    </>
  );
}

const TABS = [
  { value: 'content', label: 'Textos' },
  { value: 'logo', label: 'Logo' },
  { value: 'type', label: 'Fuentes' },
  { value: 'layout', label: 'Diseño' },
  { value: 'colors', label: 'Colores' },
];

export default function AdPanel({ ad, logo, heightCm, onAd, onLogo, onRandom, imageControls }) {
  const [tab, setTab] = useState('content');
  const setAd = (patch) => onAd({ ...ad, ...patch });
  const setType = (patch) => setAd({ type: { ...ad.type, ...patch } });
  const setColor = (k) => (v) => setAd({ colors: { ...ad.colors, [k]: v }, paletteName: 'Personalizado' });

  return (
    <Section icon={Megaphone} title="Banner Publicitario">
      <div className="text-[11px] text-slate-500">Área: 20.59 × {heightCm.toFixed(2)} cm · el diseño escala con la altura</div>
      <Segmented
        value={ad.mode}
        onChange={(v) => setAd({ mode: v })}
        options={[
          { value: 'design', label: 'Editor dinámico' },
          { value: 'image', label: 'Imagen propia' },
        ]}
      />

      {ad.mode === 'image' ? (
        imageControls
      ) : (
        <>
          <button
            type="button"
            onClick={() => onRandom()}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 px-3 py-2 text-[13px] font-semibold text-white shadow hover:brightness-110"
          >
            <Shuffle size={15} /> Combinación Aleatoria del Banner
          </button>

          <div className="flex flex-wrap gap-1 border-b border-slate-800 pb-2">
            {TABS.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTab(t.value)}
                className={`rounded px-2.5 py-1 text-[11px] font-medium ${tab === t.value ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'content' && (
            <>
              <label className="block">
                <FieldLabel>Nombre del negocio</FieldLabel>
                <input value={ad.name} onChange={(e) => setAd({ name: e.target.value })} className={inputCls} />
              </label>
              <label className="block">
                <FieldLabel>Lema / Eslogan</FieldLabel>
                <input value={ad.slogan} onChange={(e) => setAd({ slogan: e.target.value })} className={inputCls} />
              </label>
              <FieldLabel>Ubicaciones en tianguis</FieldLabel>
              <LocationsEditor locations={ad.locations} onChange={(locations) => setAd({ locations })} />
            </>
          )}

          {tab === 'logo' && <LogoTab ad={ad} logo={logo} setAd={setAd} onLogo={onLogo} />}

          {tab === 'type' && (
            <>
              <div>
                <FieldLabel>Título del negocio</FieldLabel>
                <FontSelect value={ad.type.titleFont} onChange={(v) => setType({ titleFont: v })} />
              </div>
              <Slider label="Tamaño del título" min={50} max={150} value={ad.type.titleSize} onChange={(v) => setType({ titleSize: v })} display={`${ad.type.titleSize}%`} />
              <Toggle label="Negrita" checked={ad.type.titleBold} onChange={(v) => setType({ titleBold: v })} />
              <Toggle label="Mayúsculas" checked={ad.type.titleUpper} onChange={(v) => setType({ titleUpper: v })} />
              <div className="pt-1">
                <FieldLabel>Lema y ubicaciones</FieldLabel>
                <FontSelect value={ad.type.bodyFont} onChange={(v) => setType({ bodyFont: v })} />
              </div>
              <Slider label="Tamaño del lema y ubicaciones" min={70} max={140} value={ad.type.bodySize} onChange={(v) => setType({ bodySize: v })} display={`${ad.type.bodySize}%`} />
              <Toggle label="Lema en cursiva" checked={ad.type.sloganItalic} onChange={(v) => setType({ sloganItalic: v })} />
              <p className="text-[10px] leading-relaxed text-slate-500">Si el texto no cabe, el tamaño se reduce solo para que nada se desborde.</p>
            </>
          )}

          {tab === 'layout' && (
            <>
              <div>
                <FieldLabel>Marco / borde</FieldLabel>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    ['none', 'Sin borde'],
                    ['double', 'Doble línea clásica'],
                    ['rounded', 'Esquinas redondeadas'],
                    ['stamp', 'Etiqueta / sello'],
                  ].map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setAd({ frame: v })}
                      className={`rounded-md border px-2 py-1.5 text-[11px] ${ad.frame === v ? 'border-amber-500 bg-amber-500/10 text-amber-200' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <FieldLabel>Ubicaciones</FieldLabel>
                <Segmented
                  value={ad.locStyle}
                  onChange={(v) => setAd({ locStyle: v })}
                  options={[
                    { value: 'badges', label: 'Pastillas' },
                    { value: 'columns', label: 'Columnas' },
                    { value: 'list', label: 'Lista con pin' },
                  ]}
                />
              </div>
              <Toggle label="Separador decorativo" checked={ad.divider} onChange={(v) => setAd({ divider: v })} />
            </>
          )}

          {tab === 'colors' && (
            <>
              <div className="flex flex-wrap gap-1.5">
                {AD_PALETTE_NAMES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => onRandom(n)}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] ${ad.paletteName === n ? 'border-amber-500 text-amber-300' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <div className="text-[11px] text-slate-500">Paleta actual: {ad.paletteName}</div>
              <div className="grid grid-cols-1 gap-1.5">
                <ColorField label="Fondo del banner" value={ad.colors.bg} onChange={setColor('bg')} />
                <ColorField label="Color del título" value={ad.colors.title} onChange={setColor('title')} />
                <ColorField label="Color del lema" value={ad.colors.slogan} onChange={setColor('slogan')} />
                <ColorField label="Color de las ubicaciones" value={ad.colors.locations} onChange={setColor('locations')} />
                <ColorField label="Color del logo SVG / bordes" value={ad.colors.accent} onChange={setColor('accent')} />
              </div>
            </>
          )}
        </>
      )}
    </Section>
  );
}
