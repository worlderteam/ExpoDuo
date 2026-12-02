// Fails when code from a feature that features.json turns off is in that channel's bundle
// (handbook RS-3). Builds the JS bundles with source maps and looks for the excluded feature files.
// CHECK_ENV=<channel> checks another channel (default production).
// CHECK_PLATFORMS=android limits the check to one platform for a quicker local run.
const { execSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const { CHANNELS, excludedFeatures } = require('../features');

const channel = process.env.CHECK_ENV ?? 'production';
if (!CHANNELS.includes(channel)) {
  console.error(`CHECK_ENV="${channel}" must be one of: ${CHANNELS.join(', ')}.`);
  process.exit(1);
}

const OUT = `dist/features-check-${channel}`;
const platforms = (process.env.CHECK_PLATFORMS ?? 'android,ios').split(',');
const env = { ...process.env, APP_VARIANT: channel, FEATURES_ENV: channel };

fs.rmSync(OUT, { recursive: true, force: true });
const platformArgs = platforms.map((platform) => `--platform ${platform}`).join(' ');
execSync(`npx expo export ${platformArgs} --source-maps --output-dir ${OUT}`, {
  stdio: 'inherit',
  env,
});

function sourceMaps(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceMaps(full);
    return entry.name.endsWith('.map') ? [full] : [];
  });
}

const sources = sourceMaps(OUT).flatMap(
  (file) => JSON.parse(fs.readFileSync(file, 'utf8')).sources,
);
const excluded = excludedFeatures(channel);
const leaks = excluded.flatMap((name) =>
  sources.filter((source) => source.replace(/\\/g, '/').includes(`/src/features/${name}/`)),
);

// The mock API (fixtures, fake sign-in) is development only (metro.config.js).
if (channel !== 'development') {
  leaks.push(
    ...sources.filter((source) => {
      const normalized = source.replace(/\\/g, '/');
      return normalized.includes('/src/mocks/') && !normalized.endsWith('/src/mocks/_disabled.ts');
    }),
  );
}

if (leaks.length > 0) {
  console.error(
    `Code switched off for ${channel} (features or the mock API) is in its bundle:\n${leaks.join('\n')}`,
  );
  process.exit(1);
}
console.log(
  `${channel} bundle OK (${platforms.join(', ')}): no code from ${excluded.join(', ') || 'switched-off features'} or the mock API.`,
);
