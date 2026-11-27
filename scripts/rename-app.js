// Gives a new project its own identity. Usage:
//   npm run rename -- --name "Acme Chat" --slug acme-chat --scheme acmechat --bundle-id com.acme.chat
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const RULES = {
  name: [/^.{2,30}$/, 'the app name shown under the icon (2-30 characters)'],
  slug: [/^[a-z0-9]+(-[a-z0-9]+)*$/, 'lowercase words joined by hyphens, e.g. acme-chat'],
  scheme: [/^[a-z][a-z0-9]*$/, 'lowercase letters and digits, e.g. acmechat'],
  'bundle-id': [/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}$/, 'reverse domain, e.g. com.acme.chat'],
};

function readArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    if (!argv[i].startsWith('--')) throw new Error(`Unexpected argument: ${argv[i]}`);
    args[argv[i].slice(2)] = argv[i + 1];
  }
  return args;
}

function main() {
  const args = readArgs(process.argv.slice(2));
  const problems = Object.entries(RULES)
    .filter(([key, [pattern]]) => !pattern.test(args[key] ?? ''))
    .map(([key, [, hint]]) => `  --${key}: ${hint}`);
  if (problems.length) {
    console.error(`Missing or invalid values:\n${problems.join('\n')}`);
    process.exit(1);
  }

  const identityPath = path.join(ROOT, 'app.identity.json');
  const identity = JSON.parse(fs.readFileSync(identityPath, 'utf8'));
  Object.assign(identity, {
    name: args.name,
    slug: args.slug,
    scheme: args.scheme,
    bundleId: args['bundle-id'],
  });
  fs.writeFileSync(identityPath, `${JSON.stringify(identity, null, 2)}\n`);

  const pkgPath = path.join(ROOT, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  pkg.name = args.slug;
  fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

  console.log(`Renamed to "${args.name}" (${args['bundle-id']}).`);
  console.log('Next:');
  console.log(
    "  - Set each channel's API_URL and LINK_HOST in env/<channel>.env (public values only).",
  );
  console.log(`  - Deep links now use ${args.scheme}:// (try: npm run open-link -- /settings).`);
  console.log('  - Run `npm run prebuild` (or rebuild with `npm run ios` / `npm run android`).');
}

main();
