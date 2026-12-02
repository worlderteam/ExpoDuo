import { TextInput } from 'react-native';

import { useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

import { Stack } from './Stack';
import { Text } from './Text';

import type { ParseKeys } from 'i18next';
import type { Control, FieldPath, FieldValues } from 'react-hook-form';
import type { TextInputProps } from 'react-native';

export type FormTextInputProps<Values extends FieldValues> = {
  control: Control<Values>;
  name: FieldPath<Values>;
  label: string;
  keyboardType?: TextInputProps['keyboardType'];
  autoComplete?: TextInputProps['autoComplete'];
  isSecure?: boolean;
};

// Binds a text field to react-hook-form and shows the translated zod error (handbook section 20).
export function FormTextInput<Values extends FieldValues>({
  control,
  name,
  label,
  keyboardType = 'default',
  autoComplete,
  isSecure = false,
}: FormTextInputProps<Values>) {
  const { t } = useTranslation();
  const { field, fieldState } = useController({ control, name });
  // zod messages are validation keys (FORM-4): the one place a key is dynamic.
  const errorKey = fieldState.error?.message as ParseKeys<'validation'> | undefined;

  return (
    <Stack gap="xs">
      <Text variant="label">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoComplete={autoComplete}
        keyboardType={keyboardType}
        secureTextEntry={isSecure}
        value={typeof field.value === 'string' ? field.value : ''}
        style={styles.input}
        onBlur={field.onBlur}
        onChangeText={field.onChange}
      />
      {errorKey ? (
        <Text variant="caption" color="danger">
          {t(errorKey, { ns: 'validation' })}
        </Text>
      ) : null}
    </Stack>
  );
}

const styles = StyleSheet.create((theme) => ({
  input: {
    // No lineHeight: on iOS it pushes a single-line input's text below the vertical center.
    fontSize: theme.typography.body.fontSize,
    fontWeight: theme.typography.body.fontWeight,
    minHeight: theme.controlHeight.md,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
  },
}));
