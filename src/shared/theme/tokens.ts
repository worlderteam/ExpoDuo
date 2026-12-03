// Theme-independent tokens. Colors live in themes.ts because they change per theme.

export const space = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  none: 0,
  sm: 6,
  md: 10,
  lg: 16,
  full: 999,
} as const;

export const typography = {
  display: { fontSize: 32, lineHeight: 40, fontWeight: '700' },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  bodyStrong: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '400' },
  labelStrong: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  small: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
} as const;

// Buttons and icons share one size scale so they always line up.
export const controlHeight = { sm: 36, md: 44, lg: 52 } as const;
export const iconSize = { sm: 16, md: 20, lg: 24 } as const;

export const opacity = {
  disabled: 0.45,
  pressed: 0.82,
} as const;

export const maxWidth = { text: 640, form: 560 } as const;

export type SpaceToken = keyof typeof space;
export type RadiusToken = keyof typeof radius;
export type TypographyToken = keyof typeof typography;
export type ControlSize = keyof typeof controlHeight;
