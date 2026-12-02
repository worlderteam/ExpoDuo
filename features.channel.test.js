// Unit tests for the channel detection in features.js (Node build tooling, so CommonJS).
const { CHANNELS, detectChannel, excludedFeatures, features } = require('./features');

describe('detectChannel', () => {
  it('uses FEATURES_ENV first', () => {
    expect(detectChannel({ env: { FEATURES_ENV: 'uat', APP_VARIANT: 'qa' }, argv: [] })).toBe(
      'uat',
    );
  });

  it('falls back to APP_VARIANT (set by every EAS profile)', () => {
    expect(detectChannel({ env: { APP_VARIANT: 'qa' }, argv: ['export:embed'] })).toBe('qa');
  });

  it('rejects an unknown channel', () => {
    expect(() => detectChannel({ env: { FEATURES_ENV: 'staging' }, argv: [] })).toThrow(
      'must be one of',
    );
    expect(() => detectChannel({ env: { APP_VARIANT: 'prod' }, argv: [] })).toThrow(
      'must be one of',
    );
  });

  it('treats the Expo dev server as development', () => {
    expect(detectChannel({ env: {}, argv: ['node', 'expo', 'start'] })).toBe('development');
    expect(detectChannel({ env: {}, argv: ['node', 'expo', 'run:ios'] })).toBe('development');
  });

  it('treats any other bundle as production, so a misconfigured build only hides features', () => {
    expect(detectChannel({ env: {}, argv: ['node', 'expo', 'export'] })).toBe('production');
    expect(detectChannel({ env: {}, argv: ['node', 'expo', 'export:embed'] })).toBe('production');
  });
});

describe('excludedFeatures', () => {
  it.each(CHANNELS)('leaves out exactly the features that are off in %s', (channel) => {
    const expected = Object.keys(features).filter((name) => features[name].env[channel] !== true);
    expect(excludedFeatures(channel)).toEqual(expected);
  });
});
