// Fails when code from a switched-off feature is in the release bundle (handbook RS-3).
// Builds the production JS bundles with source maps and looks for unshipped feature files.
// CHECK_PLATFORMS=android limits the check to one platform for a quicker local run.
const { execSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const { unshippedFeatures } = require('../release-switches');

const OUT = 'dist/release-check';
const platforms = (process.env.CHECK_PLATFORMS ?? 'android,ios').split(',');
const env = { ...process.env, APP_VARIANT: 'production' };
delete env.FEATURES_PREVIEW;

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
const leaks = unshippedFeatures().flatMap((name) =>
  sources.filter((source) => source.replace(/\\/g, '/').includes(`/src/features/${name}/`)),
);

if (leaks.length > 0) {
  console.error(`Unreleased feature code in the release bundle:\n${leaks.join('\n')}`);
  process.exit(1);
}
console.log(
  `Release bundle OK (${platforms.join(', ')}): no code from ${unshippedFeatures().join(', ') || 'switched-off features'}.`,
);
