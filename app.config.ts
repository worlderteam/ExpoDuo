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
// Each channel's values come from its own gitignored file (examples in .env.example) or, where
// there is no file (EAS, CI), from environment variables of the same name. The names are short
// on purpose: Expo itself loads .env.development / .env.production by NODE_ENV, so a QA build
// would pick up production values.
const CHANNELS = ['development', 'qa', 'uat', 'production'] as const;
type Channel = (typeof CHANNELS)[number];

const ENV_FILES: Record<Channel, string> = {
  development: '.env.dev',
  qa: '.env.qa',
  uat: '.env.uat',
  production: '.env.prod',
};

// Added to the app name under the icon.
const NAME_SUFFIXES: Record<Channel, string> = {
  development: ' Dev',
  qa: ' QA',
  uat: ' UAT',
  production: '',
};

const channelSchema = z.object({
  // Empty means the in-app mock API, which only the development channel may use.
  API_URL: z.union([z.literal(''), z.url({ protocol: /^https?$/ })]).default(''),
  LINK_HOST: z.union([z.literal(''), z.hostname()]).default(''),
});
type ChannelConfig = z.infer<typeof channelSchema>;

// Read by name: Expo inlines process.env only for static keys.
function readEnvironment(): Partial<Record<'API_URL' | 'LINK_HOST', string>> {
  const values = { API_URL: process.env.API_URL, LINK_HOST: process.env.LINK_HOST };
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined));
}

// The channel file wins over environment variables, so a stray value from the shell or
// .env.local cannot change a channel that has its own file. Tests never read local files.
function readEnvFile(fileName: string): Record<string, string | undefined> {
  const file = path.join(__dirname, fileName);
  if (process.env.NODE_ENV === 'test' || !fs.existsSync(file)) {
    return {};
  }
  return parseEnv(fs.readFileSync(file, 'utf8'));
}

function readChannel(): Channel {
  const value = process.env.APP_VARIANT ?? 'development';
  if (!CHANNELS.includes(value as Channel)) {
    throw new Error(`Unknown APP_VARIANT "${value}". Use one of: ${CHANNELS.join(', ')}.`);
  }
  return value as Channel;
}

function loadChannelConfig(channel: Channel): ChannelConfig {
  const fileName = ENV_FILES[channel];
  const source = `${fileName} or the ${channel} environment variables`;
  const parsed = channelSchema.safeParse({ ...readEnvironment(), ...readEnvFile(fileName) });
  if (!parsed.success) {
    const problems = parsed.error.issues.map(
      (issue) => `  ${issue.path.join('.')}: ${issue.message}`,
    );
    throw new Error(
      `Invalid config for the "${channel}" channel (${source}):\n${problems.join('\n')}`,
    );
  }

  const config = parsed.data;
  if (channel !== 'development' && !config.API_URL.startsWith('https://')) {
    throw new Error(
      `${source}: API_URL must be an https:// URL (mock API is development only). ` +
        `Create ${fileName} from .env.example, or set API_URL in the EAS environment.`,
    );
  }
  // Once per command: Expo evaluates this file in several processes, which inherit the flag.
  if (config.API_URL.includes('example.com') && !process.env.APP_CONFIG_PLACEHOLDER_WARNED) {
    process.env.APP_CONFIG_PLACEHOLDER_WARNED = 'true';
    console.warn(`[app.config] ${source} still uses example.com placeholders.`);
  }
  return config;
}

export default function appConfig({ config }: ConfigContext): ExpoConfig {
  const channel = readChannel();
  const settings = loadChannelConfig(channel);
  const linkHost = settings.LINK_HOST;

  return {
    ...config,
    name: `${identity.name}${NAME_SUFFIXES[channel]}`,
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
