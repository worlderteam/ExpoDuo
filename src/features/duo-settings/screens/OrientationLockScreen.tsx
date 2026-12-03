import { Text, View } from 'react-native';

import { useDuoLayout, useOrientationLock } from '@worlder/duo';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

// Locks portrait on the outer display only; the inner display ignores locks.
export function OrientationLockScreen() {
  const { t } = useTranslation('duoSettings');
  const { widthTier } = useDuoLayout();
  useOrientationLock('portrait');

  return (
    <View style={styles.root}>
      <Text style={styles.title}>{t('portrait_lock')}</Text>
      <Text style={styles.body}>{widthTier === 'compact' ? t('locked') : t('not_locked')}</Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.space.lg,
    backgroundColor: theme.colors.background,
  },
  title: { ...theme.typography.title, color: theme.colors.text },
  body: {
    ...theme.typography.body,
    color: theme.colors.textMuted,
    marginTop: theme.space.sm,
    textAlign: 'center',
  },
}));
