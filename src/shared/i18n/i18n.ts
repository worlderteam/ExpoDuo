import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import enAuth from './locales/en/auth.json';
import enCommon from './locales/en/common.json';
import enOrders from './locales/en/orders.json';
import enSettings from './locales/en/settings.json';
import enValidation from './locales/en/validation.json';
import idAuth from './locales/id/auth.json';
import idCommon from './locales/id/common.json';
import idOrders from './locales/id/orders.json';
import idSettings from './locales/id/settings.json';
import idValidation from './locales/id/validation.json';

export const resources = {
  en: {
    common: enCommon,
    validation: enValidation,
    auth: enAuth,
    orders: enOrders,
    settings: enSettings,
  },
  id: {
    common: idCommon,
    validation: idValidation,
    auth: idAuth,
    orders: idOrders,
    settings: idSettings,
  },
} as const;

export type Language = keyof typeof resources;
export const LANGUAGES = Object.keys(resources) as Language[];

declare module 'i18next' {
  // Module augmentation requires `interface` (TS-1 exception). Keys become typed (I18N-1).
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: (typeof resources)['en'];
  }
}

// One instance for the app. Components use `t` from useTranslation(); code outside React
// uses i18n.t() from here. Never wrap t in a translate() helper (it does not re-render).
export const i18n = createInstance();

export function deviceLanguage(): Language {
  const code = getLocales()[0]?.languageCode;
  return LANGUAGES.find((language) => language === code) ?? 'en';
}

export function initI18n(language: Language) {
  if (i18n.isInitialized) return;
  void i18n.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: 'en',
    defaultNS: 'common',
    initAsync: false, // resources are bundled, so the first render already has text
    interpolation: { escapeValue: false }, // React already escapes output
  });
}
