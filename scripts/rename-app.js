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

// Docs, examples and tests that show the app's name or URL scheme.
const TEXT_DIRS = ['src', 'docs', 'scripts'];
const TEXT_FILES = ['README.md', 'AGENTS.md'];

function listTextFiles(dir) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full, { withFileTypes: true }).flatMap((entry) => {
    const relative = path.join(dir, entry.name);
    if (entry.isDirectory()) return listTextFiles(relative);
    return /\.(tsx?|js|md)$/.test(entry.name) ? [relative] : [];
  });
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Plans the text edits (old identity → new) without writing anything.
function replaceIdentityInText(previous, args) {
  const replacements = [
    [new RegExp(`\\b${escapeRegExp(previous.scheme)}://`, 'g'), `${args.scheme}://`],
    [new RegExp(`(['"\`])${escapeRegExp(previous.scheme)}\\1`, 'g'), `$1${args.scheme}$1`],
    [new RegExp(`\\b${escapeRegExp(previous.name)}\\b`, 'g'), args.name],
  ];
  const changes = new Map();
  const files = [...TEXT_DIRS.flatMap(listTextFiles), ...TEXT_FILES].filter(
    (file) =>
      file !== path.join('scripts', 'rename-app.js') && fs.existsSync(path.join(ROOT, file)),
  );
  for (const file of files) {
    const before = fs.readFileSync(path.join(ROOT, file), 'utf8');
    let after = before;
    for (const [pattern, value] of replacements) after = after.replace(pattern, value);
    // The README title is the project's name from now on.
    if (file === 'README.md') after = after.replace(/^# .*$/m, `# ${args.name}`);
    if (after !== before) changes.set(file, after);
  }
  return changes;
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
  const textChanges = replaceIdentityInText(identity, args);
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

  const lockPath = path.join(ROOT, 'package-lock.json');
  if (fs.existsSync(lockPath)) {
    const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    lock.name = args.slug;
    if (lock.packages?.['']) lock.packages[''].name = args.slug;
    fs.writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`);
  }

  for (const [file, content] of textChanges) fs.writeFileSync(path.join(ROOT, file), content);

  console.log(`Renamed to "${args.name}" (${args['bundle-id']}).`);
  if (textChanges.size > 0) {
    console.log(`Replaced the old name and scheme in ${textChanges.size} files:`);
    for (const file of textChanges.keys()) console.log(`  ${file}`);
  }
  console.log('Next:');
  console.log(
    "  - Set each channel's API_URL and LINK_HOST in .env.qa / .env.uat / .env.prod and the EAS environment (see .env.example).",
  );
  console.log(`  - Deep links now use ${args.scheme}:// (try: npm run open-link -- /settings).`);
  console.log('  - Run `npm run prebuild` (or rebuild with `npm run ios` / `npm run android`).');
}

main();
