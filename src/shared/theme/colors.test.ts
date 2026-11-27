import {
  contentColorOn,
  parseColor,
  readableTextOn,
  resolveColor,
  softColor,
  withAlpha,
} from './colors';
import { darkTheme as dark, lightTheme as light } from './themes';

describe('resolveColor', () => {
  it('resolves a token per theme', () => {
    expect(resolveColor(light, 'text')).toBe(light.colors.text);
    expect(resolveColor(dark, 'text')).toBe(dark.colors.text);
    expect(resolveColor(light, 'text')).not.toBe(resolveColor(dark, 'text'));
  });

  it('passes custom color strings through unchanged', () => {
    expect(resolveColor(light, '#E91E63')).toBe('#E91E63');
    expect(resolveColor(dark, 'tomato')).toBe('tomato');
  });

  it('calls theme functions with the active theme', () => {
    expect(resolveColor(dark, (theme) => theme.colors.primary)).toBe(dark.colors.primary);
  });
});

describe('color helpers', () => {
  it('parses hex and rgb strings, not named colors', () => {
    expect(parseColor('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseColor('#E91E63')).toEqual({ r: 233, g: 30, b: 99 });
    expect(parseColor('rgb(255, 152, 0)')).toEqual({ r: 255, g: 152, b: 0 });
    expect(parseColor('tomato')).toBeUndefined();
  });

  it('adds transparency, or returns the input when it cannot', () => {
    expect(withAlpha('#E91E63', 0.16)).toBe('rgba(233, 30, 99, 0.16)');
    expect(withAlpha('tomato', 0.16)).toBe('tomato');
  });

  it('picks readable text for a background', () => {
    expect(readableTextOn('#FFC107')).toBe('#111318'); // amber: dark text
    expect(readableTextOn('#3949D6')).toBe('#FFFFFF'); // indigo: white text
  });
});

describe('paired tokens', () => {
  it('uses the designed Soft and on pairs for tokens', () => {
    expect(softColor(dark, 'success')).toBe(dark.colors.successSoft);
    expect(contentColorOn(dark, 'success')).toBe(dark.colors.onSuccess);
    expect(contentColorOn(light, 'primary')).toBe(light.colors.onPrimary);
  });

  it('computes a tint and contrast for custom colors and unpaired tokens', () => {
    expect(softColor(light, '#E91E63')).toBe('rgba(233, 30, 99, 0.16)');
    expect(contentColorOn(light, '#FFC107')).toBe('#111318');
    expect(softColor(light, 'textMuted')).toBe(withAlpha(light.colors.textMuted, 0.16));
  });
});
