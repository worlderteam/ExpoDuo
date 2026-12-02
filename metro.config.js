const path = require('node:path');

const { getDefaultConfig } = require('expo/metro-config');

const { detectChannel, excludedFeatures } = require('./features');

const config = getDefaultConfig(__dirname);

// Feature switch: in a channel where features.json turns a feature off, its entry resolves to a
// stub that exports `release = null`. Restart Metro with --clear after editing features.json.
const excluded = new Set(excludedFeatures(detectChannel()));
const disabledEntry = path.resolve(__dirname, 'src/features/_disabled.ts');
const featureEntry = /[\\/]src[\\/]features[\\/]([^\\/]+)[\\/]index\.tsx?$/;
const defaultResolve = config.resolver.resolveRequest;

// The mock API is for the development channel only: every other bundle gets a stub. This follows
// APP_VARIANT, like app.config.ts (only development may have an empty API_URL), not FEATURES_ENV:
// `npm run start:preview` previews qa features against the development config.
const usesMockApi = (process.env.APP_VARIANT ?? 'development') === 'development';
const mockEntry = /[\\/]src[\\/]mocks[\\/]mockTransport\.ts$/;
const disabledMocks = path.resolve(__dirname, 'src/mocks/_disabled.ts');

config.resolver.resolveRequest = function resolveFeatureSwitch(context, moduleName, platform) {
  const result = (defaultResolve ?? context.resolveRequest)(context, moduleName, platform);
  if (result.type !== 'sourceFile') return result;
  if (!usesMockApi && mockEntry.test(result.filePath)) {
    return { type: 'sourceFile', filePath: disabledMocks };
  }
  const match = featureEntry.exec(result.filePath);
  return match && excluded.has(match[1]) ? { type: 'sourceFile', filePath: disabledEntry } : result;
};

module.exports = config;
