# src/shared/ui/

The UI kit. Screens are built from these components instead of raw React Native views, so spacing, colors and behavior stay consistent.

Import from the folder, never from a file:

```tsx
import { Button, Stack, Text } from '@/shared/ui';
```

## Components

| Component                                  | Use it for                                                            |
| ------------------------------------------ | --------------------------------------------------------------------- |
| `Screen`                                   | The root of every screen: safe area, background, optional scrolling.  |
| `Stack`                                    | Vertical or horizontal layout with a gap.                             |
| `Box`                                      | A surface: background, padding, radius and border from theme tokens.  |
| `Text`                                     | All text: typography variants and color tones.                        |
| `Button`                                   | Actions: variants, tones, loading and disabled states, optional icon. |
| `Icon`                                     | Icons from `@expo/vector-icons`, sized and colored from the theme.    |
| `Badge`                                    | Small status labels.                                                  |
| `Divider`                                  | A thin separator line.                                                |
| `SegmentedControl`                         | Choosing one option out of a few (theme, language).                   |
| `FormTextInput`                            | A text input connected to react-hook-form, with label and error text. |
| `Spinner`                                  | An activity indicator.                                                |
| `LoadingState`, `EmptyState`, `ErrorState` | Full-area states for loading, no data, and errors with retry.         |
| `RouteErrorBoundary`                       | Re-export it from a route as `ErrorBoundary` to catch render crashes. |

`layoutVariants.ts` holds shared Unistyles variants (padding, gap, alignment) used by `Stack` and `Box`. `index.ts` exports every component (import from `@/shared/ui`); `Button.test.tsx` is the example component test.

## Adding a component

1. Create `<Name>.tsx` with a named `function` export and its props type.
2. Style it with theme tokens and variants (see `src/shared/theme/README.md`).
3. Export it, and its props type, from `index.ts`.
4. Keep it business-agnostic. A component that knows about orders or users belongs in a feature or an entity.
