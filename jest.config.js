const { excludedFeatures } = require('./release-switches');

// Mirrors metro.config.js: `npm test` runs release mode, `npm run test:preview` preview mode.
module.exports = {
  preset: 'jest-expo',
  setupFiles: ['./jest.setup.ts'],
  moduleNameMapper: {
    ...Object.fromEntries(
      excludedFeatures().map((name) => [
        `^@/features/${name}$`,
        '<rootDir>/src/features/_disabled.ts',
      ]),
    ),
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
