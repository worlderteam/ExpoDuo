import { View } from 'react-native';

import { StyleSheet } from 'react-native-unistyles';

import { Text } from '@/shared/ui';

import type { ResponseUser } from '@/entities/user/api/userSchemas';

export type UserAvatarProps = {
  user: ResponseUser;
};

// Decorative: the screen shows the name next to it, so screen readers skip it (A11Y-2).
export function UserAvatar({ user }: UserAvatarProps) {
  const initials = user.displayName
    .split(' ')
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.avatar}
    >
      <Text variant="label" style={styles.initials}>
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  avatar: {
    width: theme.controlHeight.lg,
    height: theme.controlHeight.lg,
    borderRadius: theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primarySoft,
  },
  initials: {
    color: theme.colors.primary,
  },
}));
