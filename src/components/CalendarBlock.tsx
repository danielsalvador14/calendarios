import { memo, useMemo, type CSSProperties } from 'react';
import { Flower2, Sun, Leaf, Snowflake, type LucideIcon } from 'lucide-react';
import { MONTHS, WEEK_ES, WEEK_EN, SEASONS, YEAR, buildYear, type DayCellDays, type MonthGrid, type SeasonKey } from '../lib/calendar';
import { TYPE_LABELS, DAY_TYPES, dayKey } from '../lib/holidays';
import { readableText, mix } from '../lib/colors';
import type { BorderCfg, CalendarColors, DayType, Holidays, MonthBarPos, Settings } from '../lib/types';

type ToggleDay = (month1: number, day: number) => void;

const SEASON_ICONS: Record<SeasonKey, LucideIcon> = { spring: Flower2, summer: Sun, autumn: Leaf, winter: Snowflake };

function Header({ colors }: { colors: CalendarColors }) {
  return (
    <div className="flex items-center justify-between gap-3" style={{ height: '1.3cm', flex: 'none', padding: '0 0.08cm' }}>
      {/* Leyenda */}
      <div className="flex flex-col justify-center gap-[3px]">
        {DAY_TYPES.map((t) => (
          <div key={t} className="flex items-center gap-[5px]">
            <span style={{ width: 11, height: 11, borderRadius: 2, background: colors[t], flex: 'none' }} />
            <span className="whitespace-nowrap text-[8.5px] font-bold tracking-[0.04em]" style={{ color: colors.calText }}>
              {TYPE_LABELS[t]}
            </span>
          </div>
        ))}
      </div>

      {/* Estaciones */}
      <div className="flex items-center gap-[14px]">
        {SEASONS.map((s) => {
          const Icon = SEASON_ICONS[s.key];
          return (
            <div key={s.key} className="flex items-center gap-[4px]">
              <Icon size={20} strokeWidth={1.8} color={colors.accent} />
              <div className="leading-[1.1]">
                <div className="font-display text-[13px] font-semibold tracking-[0.06em]" style={{ color: colors.accent }}>
                  {s.date}
                </div>
                <div className="whitespace-nowrap text-[8.5px] font-medium" style={{ color: colors.calText }}>
                  {s.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Año */}
      <div className="font-display text-[58px] font-bold leading-none tracking-[0.02em]" style={{ color: colors.year }}>
        {YEAR}
      </div>
    </div>
  );
}

interface DayCellProps {
  days: DayCellDays;
  month1: number;
  col: number;
  row: number;
  holidays: Holidays;
  colors: CalendarColors;
  line: string;
  cellGrid: boolean;
  onToggle: ToggleDay;
  interactive: boolean;
}

function DayCell({ days, month1, col, row, holidays, colors, line, cellGrid, onToggle, interactive }: DayCellProps) {
  const cellStyle: CSSProperties = {
    position: 'relative',
    minWidth: 0,
    minHeight: 0,
    borderRight: cellGrid && col < 6 ? line : 'none',
    borderBottom: cellGrid && row < 4 ? line : 'none',
  };
  const baseColor = col === 0 ? colors.sunday : colors.calText;
  const hover = interactive ? 'cursor-pointer hover:outline hover:outline-2 hover:outline-amber-400 hover:z-10' : '';

  if (days.length === 0) return <div style={cellStyle} />;

  if (days.length === 1) {
    const d = days[0];
    const t = holidays[dayKey(month1, d)];
    return (
      <div style={{ ...cellStyle, padding: 1.2 }}>
        <div
          onClick={() => onToggle(month1, d)}
          title={interactive ? 'Clic para cambiar tipo de día' : undefined}
          className={`flex h-full w-full items-center justify-center rounded-[2px] text-[11.5px] font-semibold leading-none ${hover}`}
          style={t ? { background: colors[t], color: readableText(colors[t]) } : { color: baseColor }}
        >
          {d}
        </div>
      </div>
    );
  }

  // Celda dividida en diagonal: ej. 24 / 31
  const [a, b] = days;
  const ta = holidays[dayKey(month1, a)];
  const tb = holidays[dayKey(month1, b)];
  const half = (day: number, t: DayType | undefined, clip: string, pos: CSSProperties) => (
    <div
      onClick={() => onToggle(month1, day)}
      title={interactive ? 'Clic para cambiar tipo de día' : undefined}
      className={interactive ? 'cursor-pointer hover:brightness-95' : ''}
      style={{ position: 'absolute', inset: 1.2, clipPath: clip, background: t ? colors[t] : 'transparent', borderRadius: 2 }}
    >
      <span
        className="absolute text-[9.5px] font-bold leading-none"
        style={{ ...pos, color: t ? readableText(colors[t]) : baseColor }}
      >
        {day}
      </span>
    </div>
  );

  return (
    <div style={cellStyle}>
      {half(a, ta, 'polygon(0 0, 100% 0, 0 100%)', { left: 2, top: 2 })}
      {half(b, tb, 'polygon(100% 0, 100% 100%, 0 100%)', { right: 2, bottom: 2 })}
      <svg
        className="pointer-events-none absolute"
        style={{ inset: 1.2, width: 'calc(100% - 2.4px)', height: 'calc(100% - 2.4px)' }}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <line x1="100" y1="0" x2="0" y2="100" stroke={colors.border} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

interface MonthProps {
  index: number;
  rows: MonthGrid;
  holidays: Holidays;
  colors: CalendarColors;
  border: BorderCfg;
  barPos: MonthBarPos;
  onToggle: ToggleDay;
  interactive: boolean;
}

function Month({ index, rows, holidays, colors, border, barPos, onToggle, interactive }: MonthProps) {
  const month1 = index + 1;
  const bw = border.style === 'none' ? 0 : border.width;
  const line = bw ? `${bw}px ${border.style} ${colors.border}` : 'none';
  const muted = mix(colors.calText, colors.calBg, 0.45);

  const bar = (
    <div
      className="grid items-center font-display"
      style={{
        gridTemplateColumns: '1fr auto 1fr',
        height: '0.56cm',
        flex: 'none',
        padding: '0 6px',
        background: colors.monthBar,
        color: colors.monthBarText,
      }}
    >
      <span className="text-[10px] font-medium">{String(month1).padStart(2, '0')}</span>
      <span className="text-[13px] font-bold tracking-[0.14em]">{MONTHS[index].es}</span>
      <span className="text-right text-[10px] font-normal lowercase">{MONTHS[index].en}</span>
    </div>
  );

  return (
    <div
      className="flex flex-col overflow-hidden"
      style={{ border: line, borderRadius: border.radius, background: colors.calBg, minHeight: 0, minWidth: 0 }}
    >
      {barPos === 'top' && bar}

      <div style={{ flex: 'none', borderBottom: line }}>
        <div className="grid grid-cols-7 pt-[2px] text-center text-[9.5px] font-bold leading-[1.25]">
          {WEEK_ES.map((d, i) => (
            <span key={i} style={{ color: i === 0 ? colors.sunday : colors.calText }}>
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 pb-[1px] text-center text-[6.5px] font-medium leading-[1.2]">
          {WEEK_EN.map((d, i) => (
            <span key={i} style={{ color: i === 0 ? colors.sunday : muted }}>
              {d}
            </span>
          ))}
        </div>
      </div>

      <div className="grid flex-1" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gridTemplateRows: 'repeat(5, minmax(0, 1fr))', minHeight: 0 }}>
        {rows.map((week, r) =>
          week.map((days, c) => (
            <DayCell
              key={`${r}-${c}`}
              days={days}
              month1={month1}
              col={c}
              row={r}
              holidays={holidays}
              colors={colors}
              line={line}
              cellGrid={border.cellGrid}
              onToggle={onToggle}
              interactive={interactive}
            />
          )),
        )}
      </div>

      {barPos === 'bottom' && bar}
    </div>
  );
}

interface CalendarBlockProps {
  heightCm: number;
  settings: Settings;
  holidays: Holidays;
  onToggleDay: ToggleDay;
  interactive: boolean;
}

function CalendarBlock({ heightCm, settings, holidays, onToggleDay, interactive }: CalendarBlockProps) {
  const year = useMemo(() => buildYear(), []);
  const { colors, border, monthBarPos } = settings;

  return (
    <div
      className="flex flex-col overflow-hidden"
      style={{
        height: `${heightCm}cm`,
        flex: 'none',
        background: colors.calBg,
        color: colors.calText,
        padding: '0.12cm 0.12cm 0.15cm',
        boxSizing: 'border-box',
      }}
    >
      <Header colors={colors} />
      <div
        className="grid flex-1"
        style={{
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
          gap: '0.18cm',
          marginTop: '0.1cm',
          minHeight: 0,
        }}
      >
        {year.map((rows, i) => (
          <Month
            key={i}
            index={i}
            rows={rows}
            holidays={holidays}
            colors={colors}
            border={border}
            barPos={monthBarPos}
            onToggle={onToggleDay}
            interactive={interactive}
          />
        ))}
      </div>
    </div>
  );
}

export default memo(CalendarBlock);
