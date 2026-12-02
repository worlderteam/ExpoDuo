// Removes the example app (orders) and keeps the shell: sign-in, home, settings, deep links,
// theming, translations, the API client and the quality gates. Usage:
//   npm run reset-project            asks before deleting
//   npm run reset-project -- --yes   no question (CI)
//
// Demo code is marked in place, so it stays type-checked and linted like everything else:
// - demo files and folders are listed in DEMO_PATHS and deleted;
// - an `import` / `export ... from` line pointing at a deleted path is removed;
// - code between `#region demo` and `#endregion demo` comments is removed (never put these
//   around imports: import sorting moves them); in Markdown use <!-- #region demo -->;
// - in Markdown, a single line ending in `<!-- demo -->` (a table row: put it in the last cell)
//   or `(demo)` (a line in a code block, such as the folder tree) is removed;
// - top-level "demo" keys in translation files are removed, features.json is emptied;
// - libraries only the demo uses (DEMO_DEPENDENCIES) are uninstalled.
// Every change is planned and checked first; nothing is touched if a check fails.
// Then the script deletes itself: run it once, right after creating the project.
const { execSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');

const ROOT = path.resolve(__dirname, '..');

const DEMO_PATHS = [
  'src/features/orders',
  'src/features/order-search',
  'src/features/order-item-v2',
  'src/app/orders',
  'src/features/home/components/ExampleAppCards.tsx',
  'src/mocks/handlers/orderHandlers.ts',
  'src/mocks/handlers/orderFixtures.ts',
  'src/shared/i18n/locales/en/orders.json',
  'src/shared/i18n/locales/id/orders.json',
  'docs/screenshots',
  // The boilerplate's own tooling: not needed once the project is yours.
  'scripts/reset-project.js',
  '.github/workflows/boilerplate.yml',
];

// Libraries only the demo imports. Everything else in package.json is used by the shell or is
// required by Expo (peer dependencies, config plugins, web support). Reset refuses to uninstall
// one that remaining code still imports.
const DEMO_DEPENDENCIES = [
  '@shopify/flash-list', // order list; add it back with `npx expo install @shopify/flash-list`
];

// Files that may contain `#region demo` blocks (code, translations and the folder READMEs).
const SCAN_DIRS = ['src', 'docs', 'scripts', '.github'];
const SCAN_FILES = ['features.test.ts', 'README.md', 'AGENTS.md'];
const REGION = /^\s*(?:\/\/|\{\/\*|<!--)\s*#(end)?region demo\b.*$/;

function listFiles(dir) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full, { withFileTypes: true }).flatMap((entry) => {
    const relative = path.join(dir, entry.name);
    if (entry.isDirectory()) return listFiles(relative);
    return /\.(tsx?|json|md)$/.test(entry.name) ? [relative] : [];
  });
}

const DEMO_LINE = /(<!-- demo -->\s*\|?|\s\(demo\))\s*$/;

function dropDemoLines(text) {
  return text
    .split('\n')
    .filter((line) => !DEMO_LINE.test(line))
    .join('\n');
}

function stripDemoRegions(file, text) {
  const lines = text.split('\n');
  const kept = [];
  let depth = 0;
  for (const [index, line] of lines.entries()) {
    const match = REGION.exec(line);
    if (match) {
      depth += match[1] ? -1 : 1;
      if (depth < 0) throw new Error(`${file}:${index + 1}: #endregion demo without #region demo`);
      continue;
    }
    if (depth === 0) kept.push(line);
  }
  if (depth !== 0) throw new Error(`${file}: #region demo is never closed`);
  return kept.join('\n');
}

// True when an import specifier in `file` points at a deleted demo path.
function isDemoImport(file, specifier, demoPaths) {
  let target;
  if (specifier.startsWith('@/')) target = path.join('src', specifier.slice(2));
  else if (specifier.startsWith('.')) target = path.join(path.dirname(file), specifier);
  else return false;
  target = path.normalize(target);
  return demoPaths.some((demo) => {
    const base = path.normalize(demo).replace(/\.(tsx?|json)$/, '');
    const bare = target.replace(/\.(tsx?|json)$/, '');
    return bare === base || target.startsWith(`${path.normalize(demo)}${path.sep}`);
  });
}

const IMPORT_START = /^(import\b|export\s+(type\s+)?(\*|\{))/;

// Removes whole import / export-from statements (one or more lines) that use a demo path.
function dropDemoImports(file, text, demoPaths) {
  const lines = text.split('\n');
  const kept = [];
  let statement = [];
  for (const line of lines) {
    if (statement.length === 0 && !IMPORT_START.test(line)) {
      kept.push(line);
      continue;
    }
    statement.push(line);
    const source = /from\s+'([^']+)';?\s*$/.exec(line) ?? /^import\s+'([^']+)';?\s*$/.exec(line);
    if (!source && !/;\s*$/.test(line)) continue; // statement continues on the next line
    if (!(source && isDemoImport(file, source[1], demoPaths))) kept.push(...statement);
    statement = [];
  }
  kept.push(...statement);
  return kept.join('\n');
}

function dropDemoTranslations(text) {
  const json = JSON.parse(text);
  if (!('demo' in json)) return text;
  delete json.demo;
  return `${JSON.stringify(json, null, 2)}\n`;
}

function confirm(question) {
  if (process.argv.includes('--yes')) return Promise.resolve(true);
  if (!process.stdin.isTTY) {
    console.error('Not a terminal: run with --yes to confirm.');
    process.exit(1);
  }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(/^y(es)?$/i.test(answer.trim()));
    });
  });
}

async function main() {
  const present = DEMO_PATHS.filter((relative) => fs.existsSync(path.join(ROOT, relative)));
  // Plan every change in memory first: a malformed region stops the script before any delete.
  const isDemo = (file) => DEMO_PATHS.some((demo) => file === demo || file.startsWith(`${demo}/`));
  const files = [...SCAN_DIRS.flatMap(listFiles), ...SCAN_FILES].filter(
    (file) => fs.existsSync(path.join(ROOT, file)) && !isDemo(file),
  );
  const changes = new Map();
  for (const file of files) {
    const before = fs.readFileSync(path.join(ROOT, file), 'utf8');
    let after = before;
    if (file.endsWith('.md')) after = dropDemoLines(stripDemoRegions(file, before));
    else if (file.endsWith('.json')) {
      if (file.includes('/i18n/locales/')) after = dropDemoTranslations(before);
    } else if (file.startsWith('src/') || SCAN_FILES.includes(file)) {
      after = dropDemoImports(file, stripDemoRegions(file, before), DEMO_PATHS);
    }
    if (after !== before) changes.set(file, after);
  }

  const pkgPath = path.join(ROOT, 'package.json');
  const installed = Object.keys(JSON.parse(fs.readFileSync(pkgPath, 'utf8')).dependencies ?? {});
  const demoDependencies = DEMO_DEPENDENCIES.filter((name) => installed.includes(name));
  for (const name of demoDependencies) {
    const usedBy = files.filter((file) =>
      (changes.get(file) ?? fs.readFileSync(path.join(ROOT, file), 'utf8')).includes(`'${name}`),
    );
    if (usedBy.length > 0) {
      throw new Error(`${name} is still imported by ${usedBy.join(', ')}. Nothing changed.`);
    }
  }

  console.log('This removes the example app and keeps the shell. It deletes:');
  for (const relative of present) console.log(`  ${relative}`);
  console.log(`and edits ${changes.size} files (demo imports, #region demo blocks, demo text).`);
  if (demoDependencies.length > 0) {
    console.log(`It uninstalls the demo-only libraries: ${demoDependencies.join(', ')}.`);
  }
  if (!(await confirm('Continue? (y/N) '))) {
    console.log('Nothing changed.');
    return;
  }

  for (const relative of present) {
    fs.rmSync(path.join(ROOT, relative), { recursive: true, force: true });
  }
  for (const [file, content] of changes) fs.writeFileSync(path.join(ROOT, file), content);

  fs.writeFileSync(path.join(ROOT, 'features.json'), '{}\n');

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  delete pkg.scripts['reset-project'];
  fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

  if (demoDependencies.length > 0) {
    // Updates package.json and package-lock.json together.
    execSync(`npm uninstall ${demoDependencies.join(' ')}`, { cwd: ROOT, stdio: 'inherit' });
  }

  // Removing lines can leave double blank lines: let Prettier tidy what changed.
  const touched = [...changes.keys(), 'features.json', 'package.json'];
  execSync(`npx prettier --write ${touched.map((file) => JSON.stringify(file)).join(' ')}`, {
    cwd: ROOT,
    stdio: 'ignore',
  });

  console.log(
    `\nDone. Removed ${present.length} paths, cleaned ${changes.size} files, ` +
      `uninstalled ${demoDependencies.length} demo-only ${demoDependencies.length === 1 ? 'library' : 'libraries'}.`,
  );
  console.log('Next:');
  console.log('  npm run check                 everything still passes');
  console.log('  npm run new:feature <name>    your first feature, already in the standard');
  console.log('  Restart Metro with --clear (features.json changed).');
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
