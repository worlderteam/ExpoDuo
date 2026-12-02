const { detectChannel, excludedFeatures } = require('./features');

// Mirrors metro.config.js for one channel: `npm test` is production, `npm run test:preview` is qa,
// `FEATURES_ENV=<channel> npm test` is any other. Setting FEATURES_ENV here passes the channel on
// to the test workers, so features.test.ts checks the same channel this config resolves.
const channel = detectChannel();
process.env.FEATURES_ENV = channel;

module.exports = {
  preset: 'jest-expo',
  setupFiles: ['./jest.setup.ts'],
  moduleNameMapper: {
    ...Object.fromEntries(
      excludedFeatures(channel).map((name) => [
        `^@/features/${name}$`,
        '<rootDir>/src/features/_disabled.ts',
      ]),
    ),
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
