import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from '@/shared/storage/storage';

import { deviceLanguage, i18n } from './i18n';

import type { Language } from './i18n';

export type LanguagePreference = 'system' | Language;

type LanguageSettingsState = {
  preference: LanguagePreference;
  actions: {
    chooseLanguage: (preference: LanguagePreference) => void;
  };
};

const useLanguageSettingsStore = create<LanguageSettingsState>()(
  persist(
    (set) => ({
      preference: 'system',
      actions: {
        chooseLanguage: (preference) => {
          set({ preference });
          void i18n.changeLanguage(resolveLanguage(preference));
        },
      },
    }),
    {
      name: 'language-settings',
      version: 1,
      storage: createJSONStorage(() => zustandStorage),
      partialize: (state) => ({ preference: state.preference }),
    },
  ),
);

export function useLanguagePreference() {
  return useLanguageSettingsStore((state) => state.preference);
}

export function useLanguageSettingsActions() {
  return useLanguageSettingsStore((state) => state.actions);
}

export function resolveLanguage(preference: LanguagePreference): Language {
  return preference === 'system' ? deviceLanguage() : preference;
}

export function getStartupLanguage(): Language {
  return resolveLanguage(useLanguageSettingsStore.getState().preference);
}
