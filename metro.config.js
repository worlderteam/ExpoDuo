const path = require('node:path');

const { getDefaultConfig } = require('expo/metro-config');

const { excludedFeatures } = require('./release-switches');

const config = getDefaultConfig(__dirname);

// Release switch: the entry of a switched-off feature resolves to a stub that exports
// `release = null`. Restart Metro with --clear when changing release-switches.json or the mode.
const excluded = new Set(excludedFeatures());
const disabledEntry = path.resolve(__dirname, 'src/features/_disabled.ts');
const featureEntry = /[\\/]src[\\/]features[\\/]([^\\/]+)[\\/]index\.tsx?$/;
const defaultResolve = config.resolver.resolveRequest;

config.resolver.resolveRequest = function resolveReleaseSwitch(context, moduleName, platform) {
  const result = (defaultResolve ?? context.resolveRequest)(context, moduleName, platform);
  const match = result.type === 'sourceFile' ? featureEntry.exec(result.filePath) : null;
  return match && excluded.has(match[1]) ? { type: 'sourceFile', filePath: disabledEntry } : result;
};

module.exports = config;
