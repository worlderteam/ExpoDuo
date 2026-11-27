# src/shared/theme/

Design tokens and themes, applied with [Unistyles 3](https://www.unistyl.es/).

## Files

| File               | Purpose                                                                                                                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens.ts`        | Values that are the same in every theme: spacing, radius, typography, control heights, icon sizes, opacity.                                                                           |
| `themes.ts`        | Light and dark themes, built from semantic color roles (`surface`, `text`, `primary`, `danger`…) plus breakpoints. The colors are placeholders: replace them with your brand palette. |
| `colors.ts`        | Color helpers: resolve a token or a free color string, add alpha, pick readable text on a background.                                                                                 |
| `themeSettings.ts` | The user's theme choice (`system`, `light`, `dark`), saved in MMKV.                                                                                                                   |
| `unistyles.ts`     | Registers themes and breakpoints with Unistyles. Imported once from `index.ts`, before any screen renders.                                                                            |
| `colors.test.ts`   | Tests for the color helpers.                                                                                                                                                          |

## Styling a component

```tsx
import { StyleSheet } from 'react-native-unistyles';

const styles = StyleSheet.create((theme) => ({
  card: {
    padding: theme.space.lg,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
  },
}));
```

- Use theme tokens only: no color literals, no magic numbers (ESLint flags color literals and inline styles).
- Ask for a role (`danger`), never a hue (`red`), so dark mode and rebranding just work.
- State goes in Unistyles variants. Do not call `useUnistyles()` in screens.

To rebrand, change the colors in `themes.ts`; components do not change.
