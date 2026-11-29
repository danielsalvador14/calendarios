import { forwardRef } from 'react';
import ImageSection from './ImageSection';
import CalendarBlock from './CalendarBlock';
import AdBanner from './AdBanner';
import { SHEET, pctToCm } from '../lib/dimensions';

/** Hoja Oficio México a tamaño real (unidades cm). Es el nodo que se exporta a PNG. */
const Sheet = forwardRef(function Sheet({ settings, images, holidays, onToggleDay, interactive }, ref) {
  const { sections, gapCm, colors } = settings;

  return (
    <div
      ref={ref}
      className="sheet font-sans"
      style={{
        width: `${SHEET.w}cm`,
        height: `${SHEET.h}cm`,
        padding: `${SHEET.margin}cm`,
        background: colors.pageBg,
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <ImageSection heightCm={pctToCm(sections.top)} gapCm={gapCm} image={images.top} cfg={settings.top} placeholder="Imagen principal / Arte" />
        {settings.ad.mode === 'image' ? (
          <ImageSection heightCm={pctToCm(sections.banner)} gapCm={gapCm} image={images.banner} cfg={settings.banner} placeholder="Banner de publicidad" />
        ) : (
          <AdBanner heightCm={pctToCm(sections.banner)} gapCm={gapCm} ad={settings.ad} logo={images.logo} pageBg={colors.pageBg} />
        )}
        <CalendarBlock
          heightCm={pctToCm(sections.calendar)}
          settings={settings}
          holidays={holidays}
          onToggleDay={onToggleDay}
          interactive={interactive}
        />
      </div>
    </div>
  );
});

export default Sheet;
