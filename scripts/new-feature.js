// Scaffolds a feature that already follows the handbook. Usage:
//   npm run new:feature chat                 behind a feature switch, on for development and qa only
//   npm run new:feature chat -- --shipped    no feature switch: in every build right away
//
// Creates src/features/<name> (zod schema → fetcher → query factory → screen + test), the
// translations in en and id, a mock API handler, and a signed-in route at /<name>.
// It wires them in at the `@new-feature:` markers and in the locale index files.
const { execSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const RESERVED = new Set(['app', 'auth', 'home', 'settings', 'sign-in', 'common', 'validation']);

function fail(message) {
  console.error(message);
  process.exit(1);
}

function readArgs(argv) {
  const flags = argv.filter((arg) => arg.startsWith('--'));
  const names = argv.filter((arg) => !arg.startsWith('--'));
  const unknown = flags.filter((flag) => flag !== '--shipped');
  if (unknown.length) fail(`Unknown option: ${unknown.join(', ')}`);
  if (names.length !== 1) fail('Usage: npm run new:feature <name> [-- --shipped]');
  return { name: names[0], isShipped: flags.includes('--shipped') };
}

const { name, isShipped } = readArgs(process.argv.slice(2));
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
  fail(`"${name}": use lowercase words joined by hyphens, e.g. chat or support-ticket.`);
}
if (RESERVED.has(name)) fail(`"${name}" is already used by the app shell.`);

const camel = name.replace(/-([a-z0-9])/g, (_, char) => char.toUpperCase());
const pascal = camel.charAt(0).toUpperCase() + camel.slice(1);
const title = name
  .split('-')
  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  .join(' ');

const featureDir = `src/features/${name}`;
const files = {
  [`${featureDir}/api/${camel}Schemas.ts`]: `import { z } from 'zod';

// What the server sends, validated before the app uses it (ZOD-1). Replace with your API's fields.
export const response${pascal}ItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  createdAt: z.iso.datetime(), // stays an ISO string; formatted in the UI (ZOD-5)
});

export const response${pascal}ItemListSchema = z.array(response${pascal}ItemSchema);

export type Response${pascal}Item = z.infer<typeof response${pascal}ItemSchema>;
`,
  [`${featureDir}/api/${camel}Api.ts`]: `import { httpClient } from '@/shared/api/httpClient';
import { parseResponse } from '@/shared/api/parseResponse';

import { response${pascal}ItemListSchema } from './${camel}Schemas';

import type { Response${pascal}Item } from './${camel}Schemas';

export async function get${pascal}Items(): Promise<Response${pascal}Item[]> {
  const body = await httpClient.get('/${name}');
  return parseResponse(response${pascal}ItemListSchema, body);
}
`,
  [`${featureDir}/api/${camel}Queries.ts`]: `import { queryOptions } from '@tanstack/react-query';

import { get${pascal}Items } from './${camel}Api';

// Query factory (RQ-1): key-only entries for invalidation, queryOptions entries for reading.
export const ${camel}Queries = {
  all: () => ['${name}'] as const,
  list: () =>
    queryOptions({
      queryKey: [...${camel}Queries.all(), 'list'] as const,
      queryFn: get${pascal}Items,
    }),
};
`,
  [`${featureDir}/screens/${pascal}Screen.tsx`]: `import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { ${camel}Queries } from '@/features/${name}/api/${camel}Queries';
import { Box, EmptyState, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

export function ${pascal}Screen() {
  const { t } = useTranslation(['${camel}', 'common']);
  const { data: items, isPending, isError, error, refetch } = useQuery(${camel}Queries.list());

  if (isPending) return <LoadingState />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;
  if (items.length === 0) return <EmptyState title={t('empty.title')} body={t('empty.body')} />;

  return (
    <Screen isScrollable>
      {items.map((item) => (
        <Box key={item.id} bg="surface" radius="lg" padding="lg" hasBorder>
          <Text variant="label">{item.title}</Text>
        </Box>
      ))}
    </Screen>
  );
}
`,
  [`${featureDir}/screens/${pascal}Screen.test.tsx`]: `import { useState } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';

import { setHttpTransport } from '@/shared/api/httpClient';

import { ${pascal}Screen } from './${pascal}Screen';

import type { ReactNode } from 'react';

function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function serveItems(items: unknown[]) {
  setHttpTransport(async function fake${pascal}Api({ method, path }) {
    return method === 'GET' && path === '/${name}'
      ? { status: 200, body: items }
      : { status: 404, body: { code: 'route_not_found' } };
  });
}

describe('${pascal}Screen', () => {
  it('shows the items from the API', async () => {
    serveItems([{ id: '1', title: 'First item', createdAt: '2026-01-01T09:00:00Z' }]);
    await render(<${pascal}Screen />, { wrapper: Providers });
    expect(await screen.findByText('First item')).toBeOnTheScreen();
  });

  it('shows the empty state when there are no items', async () => {
    serveItems([]);
    await render(<${pascal}Screen />, { wrapper: Providers });
    expect(await screen.findByText('Nothing here yet')).toBeOnTheScreen();
  });
});
`,
  [`${featureDir}/index.ts`]: isShipped
    ? `// Public API of the ${name} feature (STR-2).
export { ${pascal}Screen } from './screens/${pascal}Screen';
`
    : `import { ${pascal}Screen } from './screens/${pascal}Screen';

// Feature switch "${name}" (features.json): unfinished work merged to main (handbook 23.5).
// In every channel where its "env" value is false, Metro and Jest replace this file with
// src/features/_disabled.ts, so none of this code is in that bundle. Ship it with "production": true.
const api = { ${pascal}Screen };

export const release: typeof api | null = api;
`,
  [`src/app/${name}.tsx`]: isShipped
    ? `import { ${pascal}Screen } from '@/features/${name}';

export { RouteErrorBoundary as ErrorBoundary } from '@/shared/ui';

export default function ${pascal}Route() {
  return <${pascal}Screen />;
}
`
    : `import { useTranslation } from 'react-i18next';

import { release as ${camel} } from '@/features/${name}';
import { EmptyState, Screen } from '@/shared/ui';

export { RouteErrorBoundary as ErrorBoundary } from '@/shared/ui';

export default function ${pascal}Route() {
  const { t } = useTranslation();

  // Feature switch off for this channel (UAT and production until shipped): the route shows "not found".
  if (!${camel}) {
    return (
      <Screen>
        <EmptyState title={t('not_found.title')} body={t('not_found.body')} />
      </Screen>
    );
  }
  return <${camel}.${pascal}Screen />;
}
`,
  [`src/shared/i18n/locales/en/${camel}.json`]: `${JSON.stringify(
    { title, empty: { title: 'Nothing here yet', body: 'Items will appear here.' } },
    null,
    2,
  )}\n`,
  [`src/shared/i18n/locales/id/${camel}.json`]: `${JSON.stringify(
    { title, empty: { title: 'Belum ada apa pun', body: 'Item akan muncul di sini.' } },
    null,
    2,
  )}\n`,
  [`src/mocks/handlers/${camel}Handlers.ts`]: `import { ok } from '@/mocks/mockHttp';

import type { MockRequest, MockResponse } from '@/mocks/mockHttp';

// Mock API for the ${name} feature (development without a backend).
// Keep it in the shape of response${pascal}ItemListSchema.
const items = [
  { id: '${name}_1', title: '${title} one', createdAt: '2026-01-02T09:00:00Z' },
  { id: '${name}_2', title: '${title} two', createdAt: '2026-01-01T09:00:00Z' },
];

export function handle${pascal}({ method, path }: MockRequest): MockResponse | undefined {
  if (method === 'GET' && path === '/${name}') return ok(items);
  return undefined;
}
`,
};

// Edits to existing files: [file, marker or null to append, text to insert].
const edits = [
  [
    'src/shared/i18n/locales/en/index.ts',
    null,
    `export { default as ${camel} } from './${camel}.json';`,
  ],
  [
    'src/shared/i18n/locales/id/index.ts',
    null,
    `export { default as ${camel} } from './${camel}.json';`,
  ],
  ['src/app/_layout.tsx', '// @new-feature:layout-namespaces', `'${camel}',`],
  [
    'src/app/_layout.tsx',
    '{/* @new-feature:layout-screens */}',
    `<Stack.Screen name="${name}" options={{ title: t('${camel}:title') }} />`,
  ],
  ['src/mocks/mockTransport.ts', '// @new-feature:mock-handlers', `handle${pascal},`],
  [
    'src/mocks/mockTransport.ts',
    'import { error }',
    `import { handle${pascal} } from './handlers/${camel}Handlers';`,
  ],
];

// Check everything before writing anything.
const clashes = Object.keys(files)
  .concat(featureDir)
  .filter((file) => fs.existsSync(path.join(ROOT, file)));
if (clashes.length) fail(`Already exists:\n  ${clashes.join('\n  ')}`);
for (const [file, marker] of edits) {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  if (marker && !text.includes(marker)) {
    fail(`Marker "${marker}" is missing in ${file}. Add it back, or wire the feature in by hand.`);
  }
}

for (const [file, content] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, file), content);
}

for (const [file, marker, insertion] of edits) {
  const full = path.join(ROOT, file);
  const text = fs.readFileSync(full, 'utf8');
  if (!marker) {
    fs.writeFileSync(full, `${text.trimEnd()}\n${insertion}\n`);
    continue;
  }
  const lines = text.split('\n');
  const at = lines.findIndex((line) => line.includes(marker));
  const indent = /^\s*/.exec(lines[at])[0];
  lines.splice(at, 0, `${indent}${insertion}`);
  fs.writeFileSync(full, lines.join('\n'));
}

const touched = [...Object.keys(files), ...new Set(edits.map(([file]) => file))];
if (!isShipped) {
  const featuresPath = path.join(ROOT, 'features.json');
  const features = JSON.parse(fs.readFileSync(featuresPath, 'utf8'));
  const [major, minor] = require('../app.identity.json').version.split('.').map(Number);
  features[name] = {
    description: `TODO: what ${title} adds`,
    owner: '@devname',
    removeBy: `${major}.${minor + 2}.0`,
    env: { development: true, qa: true, uat: false, production: false },
  };
  fs.writeFileSync(featuresPath, `${JSON.stringify(features, null, 2)}\n`);
  touched.push('features.json');
}

// Sort imports and exports, then format, so the result passes `npm run check` as is.
const quoted = touched.map((file) => JSON.stringify(file)).join(' ');
execSync(`npx eslint --fix ${quoted.replace(/"[^"]+\.json"/g, '')}`, {
  cwd: ROOT,
  stdio: 'inherit',
});
execSync(`npx prettier --write ${quoted}`, { cwd: ROOT, stdio: 'ignore' });

console.log(
  `\nCreated the "${name}" feature at /${name}${isShipped ? '' : ', behind a feature switch (on for development and qa)'}:`,
);
for (const file of Object.keys(files)) console.log(`  ${file}`);
console.log('\nNext:');
console.log(
  `  - Replace the sample schema in ${featureDir}/api/${camel}Schemas.ts with your API's.`,
);
console.log(`  - Translate src/shared/i18n/locales/id/${camel}.json.`);
console.log(
  `  - Link to it: router.push('/${name}'). For deep links, add it to src/bootstrap/deepLinks.ts.`,
);
if (!isShipped) {
  console.log(
    `  - In features.json, replace "@devname" with your handle and write the description.`,
  );
  console.log(
    `  - Turn it on per channel in features.json ("env"); ship it with "production": true.`,
  );
}
console.log('  - Restart Metro with --clear, then run `npm run check`.');
