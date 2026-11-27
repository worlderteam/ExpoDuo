import { controlHeight, iconSize, opacity, radius, space, typography } from './tokens';

// Semantic color roles. Components ask for a role ("surface", "danger"), never a hue.
// Values are placeholders: replace them with your brand palette (handbook section 21.3).
export type ThemeColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  onPrimary: string;
  neutral: string;
  onNeutral: string;
  danger: string;
  dangerSoft: string;
  onDanger: string;
  success: string;
  successSoft: string;
  onSuccess: string;
  warning: string;
  warningSoft: string;
  onWarning: string;
};

export type ColorToken = keyof ThemeColors;

const lightColors: ThemeColors = {
  background: '#F5F6FA',
  surface: '#FFFFFF',
  surfaceMuted: '#ECEEF5',
  border: '#DCE0EA',
  text: '#151A2C',
  textMuted: '#596075',
  primary: '#3949D6',
  primarySoft: '#E5E8FC',
  onPrimary: '#FFFFFF',
  neutral: '#2A3042',
  onNeutral: '#FFFFFF',
  danger: '#C5221F',
  dangerSoft: '#FCE8E6',
  onDanger: '#FFFFFF',
  success: '#137333',
  successSoft: '#E3F4E8',
  onSuccess: '#FFFFFF',
  warning: '#9A5B00',
  warningSoft: '#FDF1DC',
  onWarning: '#FFFFFF',
};

const darkColors: ThemeColors = {
  background: '#0E1120',
  surface: '#171B2D',
  surfaceMuted: '#22273C',
  border: '#2C3249',
  text: '#ECEEF6',
  textMuted: '#9CA2BA',
  primary: '#98A6FF',
  primarySoft: '#262C55',
  onPrimary: '#10132B',
  neutral: '#E3E6F0',
  onNeutral: '#151A2C',
  danger: '#FF8A80',
  dangerSoft: '#3D1D1F',
  onDanger: '#2B0705',
  success: '#6DD58C',
  successSoft: '#16321F',
  onSuccess: '#0B2814',
  warning: '#F2B35B',
  warningSoft: '#3A2A12',
  onWarning: '#2B1A00',
};

function withTokens(colors: ThemeColors) {
  return { colors, space, radius, typography, controlHeight, iconSize, opacity };
}

export const lightTheme = withTokens(lightColors);
export const darkTheme = withTokens(darkColors);

// Width breakpoints in dp. Registering them turns off the built-in portrait/landscape keys:
// use rt.isLandscape for orientation (handbook section 10).
export const breakpoints = { xs: 0, sm: 380, md: 768, lg: 1024 } as const;

export type AppTheme = ReturnType<typeof withTokens>;

export const COLOR_TOKENS = Object.keys(lightColors) as ColorToken[];
