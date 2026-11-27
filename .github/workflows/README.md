# .github/workflows/

GitHub Actions that run on every pull request and on pushes to `main`.

| Workflow | What it checks                                                                                                                                         |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ci.yml` | Type-check, lint, tests in release and preview mode, no unshipped code in the release bundle, and no high-severity advisories in runtime dependencies. |

<!-- #region demo -->

`boilerplate.yml` checks that the new-project flow still works: rename, reset-project, two generated features, then every check. Removed by `npm run reset-project`.

<!-- #endregion demo -->

To reproduce `ci.yml` locally, run `npm run check` and then `npm run check:release`.
