// Opens a deep link in the running iOS simulator or Android emulator. Usage:
//   npm run open-link -- /orders/ord_1042              custom scheme (worlderapp://orders/ord_1042)
//   npm run open-link -- /orders/ord_1042 --android
//   npm run open-link -- https://app.example.com/orders/ord_1042   universal link / App Link
// The scheme comes from app.identity.json, so this keeps working after `npm run rename`.
const { execFileSync } = require('node:child_process');

const identity = require('../app.identity.json');

const args = process.argv.slice(2);
const target = args.find((arg) => !arg.startsWith('--'));
const platform = args.includes('--android') ? 'android' : args.includes('--ios') ? 'ios' : null;

if (!target) {
  console.error('Usage: npm run open-link -- <path or URL> [--ios | --android]');
  console.error(
    `Example: npm run open-link -- /orders/ord_1042  →  ${identity.scheme}://orders/ord_1042`,
  );
  process.exit(1);
}

const url = /^[a-z][a-z0-9+.-]*:\/\//i.test(target)
  ? target
  : `${identity.scheme}://${target.replace(/^\/+/, '')}`;

function hasBootedSimulator() {
  try {
    return execFileSync('xcrun', ['simctl', 'list', 'devices', 'booted'], {
      encoding: 'utf8',
    }).includes('Booted');
  } catch {
    return false;
  }
}

function open(platformName) {
  console.log(`Opening ${url} on ${platformName}`);
  if (platformName === 'ios') {
    execFileSync('xcrun', ['simctl', 'openurl', 'booted', url], { stdio: 'inherit' });
  } else {
    execFileSync(
      'adb',
      ['shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', `'${url}'`],
      { stdio: 'inherit' },
    );
  }
}

try {
  open(platform ?? (process.platform === 'darwin' && hasBootedSimulator() ? 'ios' : 'android'));
} catch {
  console.error(
    'Could not open the link. Is a simulator or emulator running with the app installed?',
  );
  process.exit(1);
}
