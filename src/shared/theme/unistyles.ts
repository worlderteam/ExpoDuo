// Imported once from the app entry (index.ts), before any route renders.
import { StyleSheet, UnistylesRuntime } from 'react-native-unistyles';

import { breakpoints, darkTheme, lightTheme } from './themes';
import { getThemePreference, resolveInitialTheme } from './themeSettings';

const themes = { light: lightTheme, dark: darkTheme };

type AppThemes = typeof themes;
type AppBreakpoints = typeof breakpoints;

declare module 'react-native-unistyles' {
  // Module augmentation requires `interface`: the one allowed exception to TS-1.
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions, @typescript-eslint/no-empty-object-type
  export interface UnistylesThemes extends AppThemes {}
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions, @typescript-eslint/no-empty-object-type
  export interface UnistylesBreakpoints extends AppBreakpoints {}
}

StyleSheet.configure({
  themes,
  breakpoints,
  settings: { initialTheme: resolveInitialTheme },
});

if (getThemePreference() === 'system') {
  UnistylesRuntime.setAdaptiveThemes(true);
}
