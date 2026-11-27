import { View } from 'react-native';

import { StyleSheet } from 'react-native-unistyles';

import { resolveColor, softColor } from '@/shared/theme/colors';

import { Text } from './Text';

import type { ColorProp } from '@/shared/theme/colors';

export type BadgeProps = {
  label: string;
  /** Theme token or any color string. Tokens use their "Soft" pair as the background. */
  color?: ColorProp;
};

export function Badge({ label, color = 'primary' }: BadgeProps) {
  return (
    <View style={styles.badge(color)}>
      <Text variant="caption" style={styles.label(color)}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  badge: (color: ColorProp) => ({
    alignSelf: 'flex-start',
    borderRadius: theme.radius.full,
    paddingHorizontal: theme.space.sm,
    paddingVertical: theme.space.xxs,
    backgroundColor: softColor(theme, color),
  }),
  label: (color: ColorProp) => ({
    fontWeight: '600',
    color: resolveColor(theme, color),
  }),
}));
