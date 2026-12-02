# Deep links

Three kinds of link open the app. All of them go through one function before Expo Router
sees them: `redirectSystemPath` in `src/app/+native-intent.tsx`, which calls
`handleIncomingLink()` in `src/bootstrap/deepLinks.ts`.

| Kind                 | Example                            | Set up by                                                  |
| -------------------- | ---------------------------------- | ---------------------------------------------------------- |
| Custom scheme        | `worlderapp://settings`            | `scheme` in `app.identity.json` (`npm run rename` sets it) |
| Universal link (iOS) | `https://app.example.com/settings` | `LINK_HOST` in `.env.<channel>` + a file on your server    |
| App Link (Android)   | same URL                           | `LINK_HOST` in `.env.<channel>` + a file on your server    |

## What happens to a link

1. **Parse.** `worlderapp://settings` and `https://<LINK_HOST>/settings` both
   become the path `/settings`. An https link for any other host is rejected.
2. **Allowlist (DL-2).** Only paths matching `LINK_ROUTES` in `src/bootstrap/deepLinks.ts` open.
   Anything else goes to `/`. A link is untrusted input, like a form field.
3. **Validate params again.** A route with params (`src/app/chat/[chatId].tsx`, say) checks
   them with zod, so a link can never feed a bad id to a screen.
4. **Wait for sign-in.** If the path needs a session and nobody is signed in, Expo Router's
   protected-route guard shows sign-in, and the link is remembered. Right after sign-in,
   `useOpenPendingLinkAfterSignIn` (called in `src/app/_layout.tsx`) opens it.

On web, the browser URL is the route: `+native-intent` does not run there.

## Linkable paths

Every path in `LINK_ROUTES` (DL-1). Keep this table in step with it.

| Path                                                     | Example                        | Needs sign-in     |
| -------------------------------------------------------- | ------------------------------ | ----------------- |
| `/`                                                      | `worlderapp://`                | yes               |
| `/settings`                                              | `worlderapp://settings`        | yes               |
| `/orders`                                                | `worlderapp://orders`          | yes <!-- demo --> |
| `/orders/<orderId>` (`ord_` + lowercase letters, digits) | `worlderapp://orders/ord_1042` | yes <!-- demo --> |

## Make a screen linkable

Add its path to `LINK_ROUTES` and a row to the table above, then add a case to `src/bootstrap/deepLinks.test.ts`:

```ts
{ pattern: /^\/chat\/[a-z0-9_]+$/, requiresSession: true },
```

## Try it

Run the development app on a simulator or emulator, then:

```bash
npm run open-link -- /settings            # iOS simulator if one is booted, else Android
npm run open-link -- /settings --android
```

The script reads the scheme from `app.identity.json`, so it keeps working after `npm run rename`.
Sign out first to see a link wait for sign-in. With the mock API the session does not survive an
app restart, so a cold-start link always shows sign-in first.

Without the script:

```bash
xcrun simctl openurl booted "worlderapp://settings"
adb shell am start -W -a android.intent.action.VIEW -d "worlderapp://settings"
```

## Universal links and App Links

The development channel has no `LINK_HOST`, so only the custom scheme works there. That is
enough on simulators. For QA, UAT and production, set `LINK_HOST` in `.env.qa` / `.env.uat` / `.env.prod` (or the EAS environment), then
host two files on that domain, over https, with no redirects:

`https://<LINK_HOST>/.well-known/apple-app-site-association` (no file extension, `application/json`):

```json
{
  "applinks": {
    "details": [
      {
        "appIDs": ["<TEAM_ID>.<bundleId>"],
        "components": [{ "/": "/settings" }]
      }
    ]
  }
}
```

`https://<LINK_HOST>/.well-known/assetlinks.json`:

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "<bundleId>",
      "sha256_cert_fingerprints": ["<SHA-256 of the signing certificate>"]
    }
  }
]
```

`<TEAM_ID>` is your Apple Developer team ID. With EAS, `eas credentials` shows the Android
SHA-256; with Play App Signing, use the fingerprint from the Play Console. All channels share
one bundle ID, so each channel's host lists the same app. Keep the paths in the Apple file in
step with `LINK_ROUTES`.
