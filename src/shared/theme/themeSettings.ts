import { Appearance } from 'react-native';

import { UnistylesRuntime } from 'react-native-unistyles';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from '@/shared/storage/storage';

export type ThemePreference = 'system' | 'light' | 'dark';

type ThemeSettingsState = {
  preference: ThemePreference;
  actions: {
    choosePreference: (preference: ThemePreference) => void;
  };
};

// In shared/ because the theme is configured at startup, before any feature loads (ZS-1).
const useThemeSettingsStore = create<ThemeSettingsState>()(
  persist(
    (set) => ({
      preference: 'system',
      actions: {
        choosePreference: (preference) => {
          set({ preference });
          applyThemePreference(preference);
        },
      },
    }),
    {
      name: 'theme-settings',
      version: 1,
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({ preference: state.preference }),
    },
  ),
);

export function useThemePreference() {
  return useThemeSettingsStore((state) => state.preference);
}

export function useThemeSettingsActions() {
  return useThemeSettingsStore((state) => state.actions);
}

export function getThemePreference(): ThemePreference {
  return useThemeSettingsStore.getState().preference;
}

export function resetThemeSettings() {
  useThemeSettingsStore.getState().actions.choosePreference('system');
}

// Theme changes go through the Unistyles runtime: native views update without React re-renders.
export function applyThemePreference(preference: ThemePreference) {
  if (preference === 'system') {
    UnistylesRuntime.setAdaptiveThemes(true);
    return;
  }
  UnistylesRuntime.setAdaptiveThemes(false);
  UnistylesRuntime.setTheme(preference);
}

export function resolveInitialTheme(): 'light' | 'dark' {
  const preference = getThemePreference();
  if (preference !== 'system') return preference;
  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}
