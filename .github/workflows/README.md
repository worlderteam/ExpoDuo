# .github/workflows/

GitHub Actions that run on every pull request and on pushes to `main`.

| Workflow | What it checks                                                                                                                                                              |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml` | Type-check, lint, tests for the production and qa channels, no switched-off feature code in the production bundle, and no high-severity advisories in runtime dependencies. |

Both workflows need the repository secret **`VERDACCIO_TOKEN`**: a read token for the `@worlder` scope on the team Verdaccio (`.npmrc`). Without it `npm ci` fails with 401. The Node version comes from `.nvmrc`, which matches `engines` in `package.json`.

To reproduce `ci.yml` locally, run `npm run check` and then `npm run check:release`.
