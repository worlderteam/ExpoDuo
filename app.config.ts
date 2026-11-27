import type { ConfigContext, ExpoConfig } from 'expo/config';

import identity from './app.identity.json';

// One codebase, four channels (handbook section 23). A channel changes the launcher name and
// public config only; the bundle ID stays the same, as in the Mobile Release Strategy.
const VARIANTS = {
  development: { nameSuffix: ' Dev', apiUrl: '', linkHost: 'dev.example.com' },
  qa: { nameSuffix: ' QA', apiUrl: 'https://qa-api.example.com', linkHost: 'qa.example.com' },
  uat: { nameSuffix: ' UAT', apiUrl: 'https://uat-api.example.com', linkHost: 'uat.example.com' },
  production: { nameSuffix: '', apiUrl: 'https://api.example.com', linkHost: 'app.example.com' },
} as const;

type Variant = keyof typeof VARIANTS;

function readVariant(): Variant {
  const value = process.env.APP_VARIANT ?? 'development';
  if (!Object.keys(VARIANTS).includes(value)) {
    throw new Error(
      `Unknown APP_VARIANT "${value}". Use one of: ${Object.keys(VARIANTS).join(', ')}`,
    );
  }
  return value as Variant;
}

export default function appConfig({ config }: ConfigContext): ExpoConfig {
  const variant = readVariant();
  const settings = VARIANTS[variant];

  return {
    ...config,
    name: `${identity.name}${settings.nameSuffix}`,
    slug: identity.slug,
    scheme: identity.scheme,
    version: identity.version,
    orientation: 'default',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    ios: {
      bundleIdentifier: identity.bundleId,
      supportsTablet: true,
      associatedDomains: [`applinks:${settings.linkHost}`],
    },
    android: {
      package: identity.bundleId,
      allowBackup: false, // tokens and MMKV data never go into cloud backups
      adaptiveIcon: {
        backgroundColor: '#E8ECFB',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
      intentFilters: [
        {
          action: 'VIEW',
          autoVerify: true,
          data: [{ scheme: 'https', host: settings.linkHost }],
          category: ['BROWSABLE', 'DEFAULT'],
        },
      ],
    },
    web: { bundler: 'metro', output: 'single', favicon: './assets/favicon.png' },
    plugins: [
      'expo-router',
      'react-native-edge-to-edge',
      'expo-secure-store',
      'expo-localization',
      'expo-system-ui',
      './plugins/with-security-defaults',
    ],
    experiments: { reactCompiler: true },
    extra: { appVariant: variant, apiUrl: settings.apiUrl, linkHost: settings.linkHost },
  };
}
