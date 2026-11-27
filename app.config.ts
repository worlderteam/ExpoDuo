/// <reference types="node" />

import fs from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';

import { z } from 'zod';

import identity from './app.identity.json';

import type { ConfigContext, ExpoConfig } from 'expo/config';

// One codebase, four channels (handbook section 23). A channel changes the launcher name and
// public config only; the bundle ID stays the same, as in the Mobile Release Strategy.
//
// Each channel's values live in env/<channel>.env (committed, public values only). The files are
// in env/ and not named .env.<x> on purpose: Expo loads .env.development / .env.production by
// NODE_ENV, which would leak production values into a QA build.
const CHANNELS = ['development', 'qa', 'uat', 'production'] as const;
type Channel = (typeof CHANNELS)[number];

const channelSchema = z.object({
  APP_NAME_SUFFIX: z.string().default(''),
  // Empty means the in-app mock API, which only the development channel may use.
  API_URL: z.union([z.literal(''), z.url({ protocol: /^https?$/ })]),
  LINK_HOST: z.union([z.literal(''), z.hostname()]),
});
type ChannelConfig = z.infer<typeof channelSchema>;

// Values a developer may override in .env.local or the shell, for the development channel only.
// Other channels always build from their committed file, so a local value never reaches QA,
// UAT or production. (Read by name: Expo inlines process.env only for static keys.)
function readLocalOverrides(): Partial<Record<'API_URL' | 'LINK_HOST', string>> {
  const overrides = { API_URL: process.env.API_URL, LINK_HOST: process.env.LINK_HOST };
  return Object.fromEntries(Object.entries(overrides).filter(([, value]) => value !== undefined));
}

function readChannel(): Channel {
  const value = process.env.APP_VARIANT ?? 'development';
  if (!CHANNELS.includes(value as Channel)) {
    throw new Error(`Unknown APP_VARIANT "${value}". Use one of: ${CHANNELS.join(', ')}.`);
  }
  return value as Channel;
}

function loadChannelConfig(channel: Channel): ChannelConfig {
  const file = path.join(__dirname, 'env', `${channel}.env`);
  const fromFile = parseEnv(fs.readFileSync(file, 'utf8'));

  const overrides = readLocalOverrides();
  if (channel !== 'development') {
    for (const key of Object.keys(overrides)) {
      console.warn(`[app.config] ${key} from your environment is ignored for "${channel}".`);
    }
  }

  const parsed = channelSchema.safeParse(
    channel === 'development' ? { ...fromFile, ...overrides } : fromFile,
  );
  if (!parsed.success) {
    const problems = parsed.error.issues.map(
      (issue) => `  ${issue.path.join('.')}: ${issue.message}`,
    );
    throw new Error(
      `Invalid config for the "${channel}" channel (env/${channel}.env):\n${problems.join('\n')}`,
    );
  }

  const config = parsed.data;
  if (channel !== 'development' && !config.API_URL.startsWith('https://')) {
    throw new Error(
      `env/${channel}.env: API_URL must be an https:// URL (mock API is development only).`,
    );
  }
  // Once per command: Expo evaluates this file in several processes, which inherit the flag.
  if (config.API_URL.includes('example.com') && !process.env.APP_CONFIG_PLACEHOLDER_WARNED) {
    process.env.APP_CONFIG_PLACEHOLDER_WARNED = 'true';
    console.warn(`[app.config] env/${channel}.env still uses example.com placeholders.`);
  }
  return config;
}

export default function appConfig({ config }: ConfigContext): ExpoConfig {
  const channel = readChannel();
  const settings = loadChannelConfig(channel);
  const linkHost = settings.LINK_HOST;

  return {
    ...config,
    name: `${identity.name}${settings.APP_NAME_SUFFIX}`,
    slug: identity.slug,
    scheme: identity.scheme,
    version: identity.version,
    orientation: 'default',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    ios: {
      bundleIdentifier: identity.bundleId,
      supportsTablet: true,
      // Universal links: the host must serve /.well-known/apple-app-site-association (docs/deep-links.md).
      ...(linkHost ? { associatedDomains: [`applinks:${linkHost}`] } : {}),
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
      // App Links: the host must serve /.well-known/assetlinks.json (docs/deep-links.md).
      intentFilters: linkHost
        ? [
            {
              action: 'VIEW',
              autoVerify: true,
              data: [{ scheme: 'https', host: linkHost }],
              category: ['BROWSABLE', 'DEFAULT'],
            },
          ]
        : [],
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
    // Read at runtime by src/shared/config/env.ts, which validates it again.
    extra: {
      appVariant: channel,
      apiUrl: settings.API_URL,
      linkHost,
      scheme: identity.scheme,
    },
  };
}
