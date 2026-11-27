// Release switches for trunk-based development (handbook section 23.5). One module, read by
// metro.config.js, jest.config.js and scripts/check-release-bundle.js, so they always agree.
//
// A feature listed in release-switches.json with "ship": false is unfinished work on main.
// Release mode (default): its src/features/<name>/index.ts is replaced by src/features/_disabled.ts,
// so its code is not in the bundle at all. Preview mode (FEATURES_PREVIEW=true): everything is in.
const switches = require('./release-switches.json');

const isPreview = process.env.FEATURES_PREVIEW === 'true';

function unshippedFeatures() {
  return Object.keys(switches).filter((name) => !switches[name].ship);
}

function excludedFeatures() {
  return isPreview ? [] : unshippedFeatures();
}

module.exports = { switches, isPreview, unshippedFeatures, excludedFeatures };
