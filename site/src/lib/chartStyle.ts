// Shared Observable Plot styling (SPEC §9.4): mono 12 px muted axes, minimal --line gridlines.
export const COLORS = {
  focus: '#EF4B45', // --coral: the 1–5 MW band is always coral
  mid: '#9CA3AF',
  large: '#D1D5DB',
  commercial: '#B8C4CE',
  home: '#4FBFF5', // solar-output blue
  blue: '#4FBFF5',
  blueStrong: '#0870A6',
  muted: '#6B7280',
  line: '#E5E7EB',
  ink: '#0B0B0C',
};

export const BAND_LABEL: Record<string, string> = {
  focus: '1–5 MW',
  mid: '5–10 MW',
  large: '10 MW+',
  commercial: '36 kW–1 MW',
  home: 'Homes <36 kW',
};

export const plotStyle = {
  fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
  fontSize: '12px',
  color: COLORS.muted,
  background: 'transparent',
  overflow: 'visible',
};
