import { TextInput } from 'react-native';

import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

import { Icon, Stack } from '@/shared/ui';

export type OrderSearchFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
};

export function OrderSearchField({ value, onChangeText }: OrderSearchFieldProps) {
  const { t } = useTranslation('orders');
  return (
    <Stack direction="row" align="center" gap="sm" style={styles.field}>
      <Icon name="search" size="sm" color="textMuted" />
      <TextInput
        accessibilityLabel={t('search.label')}
        placeholder={t('search.placeholder')}
        value={value}
        autoCapitalize="none"
        style={styles.input}
        onChangeText={onChangeText}
      />
    </Stack>
  );
}

const styles = StyleSheet.create((theme) => ({
  field: {
    minHeight: theme.controlHeight.md,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
  },
  input: {
    ...theme.typography.body,
    flex: 1,
    color: theme.colors.text,
  },
}));
