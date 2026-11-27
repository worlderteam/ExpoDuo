// Entry point. Order matters (Unistyles docs, Expo Router guide): Expo Router registers the app,
// then the theme is configured before any route renders. Everything else starts in bootstrap().
import 'expo-router/entry';
import './src/shared/theme/unistyles';
