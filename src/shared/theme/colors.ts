import { Platform } from 'react-native';

import type { AppTheme, ColorToken } from './themes';

/**
 * A color prop accepts a theme token ('primary', 'textMuted'...) or any color string
 * ('#E91E63', 'rgb(0 128 255)', 'tomato'). The `string & {}` keeps editor autocomplete
 * for the tokens while still allowing free strings.
 */
export type ColorProp = ColorToken | (string & {});

/** A color computed from the active theme, for cases that need more than a lookup. */
export type ThemeColorFn = (theme: AppTheme) => string;

export function isColorToken(theme: AppTheme, value: string): value is ColorToken {
  return Object.prototype.hasOwnProperty.call(theme.colors, value);
}

export function resolveColor(theme: AppTheme, color: ColorProp | ThemeColorFn): string {
  if (typeof color === 'function') return color(theme);
  return isColorToken(theme, color) ? theme.colors[color] : color;
}

type Rgb = { r: number; g: number; b: number };

/** Parses #RGB, #RRGGBB and rgb()/rgba() strings. Named colors return undefined. */
export function parseColor(color: string): Rgb | undefined {
  const value = color.trim().toLowerCase();
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(value);
  if (short) {
    const [, r = '0', g = '0', b = '0'] = short;
    return { r: parseInt(r + r, 16), g: parseInt(g + g, 16), b: parseInt(b + b, 16) };
  }
  const long = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/.exec(value);
  if (long) {
    const [, r = '00', g = '00', b = '00'] = long;
    return { r: parseInt(r, 16), g: parseInt(g, 16), b: parseInt(b, 16) };
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(value);
  if (rgb) {
    const [, r = '0', g = '0', b = '0'] = rgb;
    return { r: Number(r), g: Number(g), b: Number(b) };
  }
  return undefined;
}

/**
 * Same color with transparency. On web, theme values arrive as CSS variables
 * (Unistyles' CSSVars), which JS cannot parse, so the browser mixes them with color-mix().
 * On native, an unparseable value (a named color) is returned unchanged.
 */
export function withAlpha(color: string, alpha: number): string {
  const rgb = parseColor(color);
  if (rgb) return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
  if (Platform.OS === 'web')
    return `color-mix(in srgb, ${color} ${Math.round(alpha * 100)}%, transparent)`;
  return color;
}

const SOFT_ALPHA = 0.16;

/**
 * Tinted background for a color. Tokens with a designed pair use it ('success' ->
 * 'successSoft'); anything else gets a computed 16% tint.
 */
export function softColor(theme: AppTheme, color: ColorProp): string {
  const pair = isColorToken(theme, color) ? `${color}Soft` : undefined;
  if (pair && isColorToken(theme, pair)) return theme.colors[pair];
  return withAlpha(resolveColor(theme, color), SOFT_ALPHA);
}

/**
 * Text or icon color on top of a solid fill. Tokens with a designed pair use it
 * ('success' -> 'onSuccess'); anything else gets black or white by contrast.
 */
export function contentColorOn(theme: AppTheme, color: ColorProp): string {
  const pair = isColorToken(theme, color) ? `on${capitalize(color)}` : undefined;
  if (pair && isColorToken(theme, pair)) return theme.colors[pair];
  return readableTextOn(resolveColor(theme, color));
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const DARK_TEXT = '#111318';
const LIGHT_TEXT = '#FFFFFF';

/** Black or white text, whichever has more contrast on `background` (WCAG relative luminance). */
export function readableTextOn(background: string): string {
  const rgb = parseColor(background);
  if (!rgb) return LIGHT_TEXT;
  const luminance =
    0.2126 * linearChannel(rgb.r) + 0.7152 * linearChannel(rgb.g) + 0.0722 * linearChannel(rgb.b);
  const contrastWithWhite = 1.05 / (luminance + 0.05);
  const contrastWithBlack = (luminance + 0.05) / 0.05;
  return contrastWithBlack > contrastWithWhite ? DARK_TEXT : LIGHT_TEXT;
}

// sRGB channel (0-255) to linear light, as defined for WCAG relative luminance.
function linearChannel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
