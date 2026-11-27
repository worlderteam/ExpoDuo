# eslint-rules/

Custom ESLint rules for this project, registered as the `worlder` plugin in `eslint.config.js`.

| Rule                      | Purpose                                                                                                                                                               |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `worlder/jsx-props-order` | JSX props in three groups: value props, then component props (`ListEmptyComponent`), then function props (`onPress`, `renderItem`). `npm run lint:fix` reorders them. |

`jsx-props-order.test.js` runs with Jest as part of `npm run check`.

The layer boundaries (`app → bootstrap → features → entities → shared`) are not a custom rule: they are `no-restricted-imports` patterns in `eslint.config.js`.

## Adding a rule

1. Write `eslint-rules/<rule-name>.js` exporting an ESLint rule (`meta` and `create`).
2. Add it to the `worlder` plugin and turn it on in `eslint.config.js`.
3. Add `<rule-name>.test.js` using ESLint's `RuleTester` with valid and invalid examples.
