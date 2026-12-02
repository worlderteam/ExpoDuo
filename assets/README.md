# assets/

App icons and the splash image, referenced from `app.config.ts`. Replace them with your own artwork at the same sizes and names; there is no code to change.

| File                          | Size      | Used for                                                                                          |
| ----------------------------- | --------- | ------------------------------------------------------------------------------------------------- |
| `icon.png`                    | 1024×1024 | iOS app icon and the default icon. No transparency.                                               |
| `android-icon-foreground.png` | 512×512   | Android adaptive icon, foreground layer. Keep the artwork in the center safe zone.                |
| `android-icon-background.png` | 512×512   | Android adaptive icon, background layer.                                                          |
| `android-icon-monochrome.png` | 432×432   | Android 13+ themed (single-color) icon.                                                           |
| `splash-icon.png`             | 1024×1024 | Splash image. Not wired in yet: add the `expo-splash-screen` plugin to `app.config.ts` to use it. |
| `favicon.png`                 | 48×48     | Web favicon.                                                                                      |

After changing an icon, run `npm run prebuild` and rebuild the app: icons are baked into the native project.
