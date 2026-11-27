# src/app/

Route files for [Expo Router](https://docs.expo.dev/router/introduction/). The file path is the URL: `settings.tsx` is `/settings`, `profile/[userId].tsx` is `/profile/u_123`.

Route files stay thin. A route reads and validates its params, then renders a screen from a feature. Logic, data fetching and UI live in `src/features/`.

## Files

| File                 | Purpose                                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------------------- |
| `_layout.tsx`        | Root layout: runs bootstrap, wraps providers, declares every screen and which ones need a session.       |
| `+native-intent.tsx` | Every link that opens the app from outside passes through here first (see `src/bootstrap/deepLinks.ts`). |
| `+not-found.tsx`     | Shown for an unknown path.                                                                               |
| `index.tsx`          | `/`: the home screen after sign-in.                                                                      |
| `sign-in.tsx`        | `/sign-in`: shown while signed out.                                                                      |
| `settings.tsx`       | `/settings`: theme, language, sign-out.                                                                  |

<!-- #region demo -->

**Example app** (removed by `npm run reset-project`): `orders/index.tsx` is the order list, `orders/[orderId].tsx` the order details.

<!-- #endregion demo -->

## Adding a route

1. Build the screen in `src/features/<name>/screens/` and export it from the feature's `index.ts`.
2. Add the route file here. It is the only kind of file in `src/` that uses a default export:

   ```tsx
   import { ProfileScreen } from '@/features/profile';

   export default function ProfileRoute() {
     return <ProfileScreen />;
   }
   ```

3. In `_layout.tsx`, add a `Stack.Screen` for it **inside the signed-in `Stack.Protected`** if it needs a session. A route that is not listed there can be opened while signed out.
4. To let the route open from a link, add it to `LINK_ROUTES` in `src/bootstrap/deepLinks.ts`.

`npm run new:feature <name>` does steps 1 to 3 for you.

## Params

Params come from the URL, so anyone can type them, including through a deep link. Validate them with zod before using them, and show a not-found state for invalid values:

```tsx
const routeParamsSchema = z.object({ chatId: z.string().regex(/^chat_[a-z0-9]+$/) });

export default function ChatRoute() {
  const { t } = useTranslation();
  const params = routeParamsSchema.safeParse(useLocalSearchParams());
  if (!params.success) {
    return (
      <Screen>
        <EmptyState title={t('not_found.title')} body={t('not_found.body')} />
      </Screen>
    );
  }
  return <ChatScreen chatId={params.data.chatId} />;
}
```

A route can also re-export `RouteErrorBoundary as ErrorBoundary` from `@/shared/ui`, so a crash shows a retry screen instead of a blank one.
