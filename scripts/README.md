# scripts/

Node scripts behind the `npm run` commands. They run on your machine or in CI, never inside the app.

| Script          | Command                                                        | Purpose                                                                            |
| --------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `rename-app.js` | `npm run rename -- --name … --slug … --scheme … --bundle-id …` | Gives a new project its identity: writes `app.identity.json` and the package name. |

<!-- #region demo -->

`reset-project.js` (`npm run reset-project`) deletes the example app and the libraries only it uses, and keeps the shell. Run it once at the start; it then deletes itself.

<!-- #endregion demo -->

| `new-feature.js` | `npm run new:feature <name> [-- --shipped]` | Creates a feature with route, translations, mock API handler, test and release switch, wired in. |
| `open-link.js` | `npm run open-link -- <path or URL> [--ios \| --android]` | Opens a deep link in the running simulator or emulator, using the scheme from `app.identity.json`. |
| `check-release-bundle.js` | `npm run check:release` | Builds the production bundles and fails if code from a switched-off feature is inside. `CHECK_PLATFORMS=android` checks one platform for a quicker run. |

## Starting a new project

The steps (rename, reset, first feature) are in the main [`README.md`](../README.md#start-a-new-project).

## Generator markers

`new-feature.js` inserts code above comments that start with `@new-feature:` (in `src/app/_layout.tsx` and `src/mocks/mockTransport.ts`). Keep those comments, or the generator stops with an error before it changes anything.

## Writing a script

Use plain Node (`node:` modules, CommonJS). Check every input before touching a file, so a failed run leaves the project unchanged.
