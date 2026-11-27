import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { UserAvatar, userQueries } from '@/entities/user';
import { env } from '@/shared/config/env';
import { useLanguagePreference, useLanguageSettingsActions } from '@/shared/i18n/languageSettings';
import { useThemePreference, useThemeSettingsActions } from '@/shared/theme/themeSettings';
import { Box, Button, Screen, SegmentedControl, Stack, Text } from '@/shared/ui';

export type SettingsScreenProps = {
  onSignOut: () => void;
};

// Sign-out comes in as a prop: the route composes auth and settings (STR-5).
export function SettingsScreen({ onSignOut }: SettingsScreenProps) {
  const { t } = useTranslation(['settings', 'auth']);
  const { data: user } = useQuery(userQueries.me());
  const themePreference = useThemePreference();
  const { choosePreference } = useThemeSettingsActions();
  const languagePreference = useLanguagePreference();
  const { chooseLanguage } = useLanguageSettingsActions();

  const themeOptions = [
    { value: 'system', label: t('theme.system') },
    { value: 'light', label: t('theme.light') },
    { value: 'dark', label: t('theme.dark') },
  ] as const;

  const languageOptions = [
    { value: 'system', label: t('language_options.system') },
    { value: 'en', label: t('language_options.en') },
    { value: 'id', label: t('language_options.id') },
  ] as const;

  return (
    <Screen isScrollable>
      {user ? (
        <Box bg="surface" radius="lg" padding="lg" hasBorder>
          <Stack direction="row" align="center" gap="md">
            <UserAvatar user={user} />
            <Stack isFlex gap="xxs">
              <Text variant="label">{user.displayName}</Text>
              <Text variant="caption" tone="muted">
                {user.email}
              </Text>
            </Stack>
          </Stack>
        </Box>
      ) : null}

      <Box bg="surface" radius="lg" padding="lg" hasBorder>
        <Stack gap="md">
          <Stack gap="xxs">
            <Text variant="title">{t('appearance')}</Text>
            <Text tone="muted">{t('appearance_hint')}</Text>
          </Stack>
          <SegmentedControl
            accessibilityLabel={t('appearance')}
            options={themeOptions}
            value={themePreference}
            onChange={choosePreference}
          />
        </Stack>
      </Box>

      <Box bg="surface" radius="lg" padding="lg" hasBorder>
        <Stack gap="md">
          <Text variant="title">{t('language')}</Text>
          <SegmentedControl
            accessibilityLabel={t('language')}
            options={languageOptions}
            value={languagePreference}
            onChange={chooseLanguage}
          />
        </Stack>
      </Box>

      <Button
        label={t('auth:sign_out')}
        variant="soft"
        tone="danger"
        leadingIcon="log-out"
        isFullWidth
        onPress={onSignOut}
      />
      <Text variant="caption" tone="muted" align="center">
        {t('version', { version: env.appVersion, variant: env.variant })}
      </Text>
    </Screen>
  );
}
