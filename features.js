// Feature switches for trunk-based development (handbook section 23.5). One module, read by
// metro.config.js, jest.config.js and scripts/check-release-bundle.js, so they always agree.
//
// features.json lists switchable features (folders in src/features/<name>/) and, per channel,
// whether the feature's code is in that channel's bundle:
//
//   "order-search": { ..., "env": { "development": true, "qa": true, "uat": false, "production": false } }
//
// When env[<channel>] is not true, Metro and Jest resolve src/features/<name>/index.ts to
// src/features/_disabled.ts (`export const release = null`), so none of the feature's code is in
// that bundle. "production": true means the feature has shipped. Feature folders that are not
// listed in features.json are always in the build.
//
// Which channel is this bundle for?
//   1. FEATURES_ENV=development|qa|uat|production (explicit: npm scripts, CI)
//   2. APP_VARIANT, the channel app.config.ts builds (set by every EAS profile)
//   3. The Expo dev server (`expo start`, `expo run:ios|android`) → development
//   4. Anything else (expo export, export:embed, Jest) → production, so a misconfigured build
//      can only hide features, never leak them.
const features = require('./features.json');

// Same names as APP_VARIANT in app.config.ts and src/shared/config/env.ts.
const CHANNELS = ['development', 'qa', 'uat', 'production'];
const DEV_SERVER_COMMANDS = ['start', 'run:ios', 'run:android'];

function readChannel(name, value) {
  const channel = value.trim().toLowerCase();
  if (!CHANNELS.includes(channel)) {
    throw new Error(`${name}="${value}" must be one of: ${CHANNELS.join(', ')}.`);
  }
  return channel;
}

function detectChannel({ env = process.env, argv = process.argv } = {}) {
  if (env.FEATURES_ENV?.trim()) return readChannel('FEATURES_ENV', env.FEATURES_ENV);
  if (env.APP_VARIANT?.trim()) return readChannel('APP_VARIANT', env.APP_VARIANT);
  return argv.some((arg) => DEV_SERVER_COMMANDS.includes(arg)) ? 'development' : 'production';
}

function isEnabled(name, channel) {
  return features[name]?.env?.[channel] === true;
}

/** Listed features that are switched off in `channel` (left out of that bundle). */
function excludedFeatures(channel = detectChannel()) {
  return Object.keys(features).filter((name) => !isEnabled(name, channel));
}

/** Listed features that have not shipped ("production" is off). */
function unshippedFeatures() {
  return excludedFeatures('production');
}

module.exports = {
  features,
  CHANNELS,
  detectChannel,
  isEnabled,
  excludedFeatures,
  unshippedFeatures,
};
