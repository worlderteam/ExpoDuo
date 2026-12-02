import { ScrollView, View } from 'react-native';

import { StyleSheet } from 'react-native-unistyles';

import type { ReactNode } from 'react';

export type ScreenProps = {
  children: ReactNode;
  isScrollable?: boolean;
  /** False for screens without a navigation header: then the screen pads the top safe area itself. */
  hasHeader?: boolean;
};

// Screen container: background, page padding and safe areas (edge-to-edge, handbook section 10).
export function Screen({ children, isScrollable = false, hasHeader = true }: ScreenProps) {
  styles.useVariants({ hasHeader });

  if (isScrollable) {
    return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        // A tap on a button while the keyboard is open presses it (not only closes the keyboard).
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {children}
      </ScrollView>
    );
  }
  return <View style={[styles.screen, styles.content]}>{children}</View>;
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    gap: theme.space.lg,
    paddingHorizontal: theme.space.lg,
    paddingBottom: theme.space.lg + rt.insets.bottom,
    variants: {
      hasHeader: {
        true: { paddingTop: theme.space.lg },
        false: { paddingTop: theme.space.xl + rt.insets.top },
      },
    },
  },
}));
