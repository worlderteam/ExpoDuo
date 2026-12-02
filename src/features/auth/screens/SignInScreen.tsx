import { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { requestSignInSchema } from '@/features/auth/api/authSchemas';
import { useSignIn } from '@/features/auth/api/useSignIn';
import { isApiError } from '@/shared/api/ApiError';
import { env } from '@/shared/config/env';
import { Button, FormTextInput, Screen, Stack, Text } from '@/shared/ui';

import type { RequestSignIn } from '@/features/auth/api/authSchemas';

export function SignInScreen() {
  const { t } = useTranslation(['auth', 'common']);
  const { mutate: signIn, isPending } = useSignIn();
  const [serverErrorKey, setServerErrorKey] = useState<'errors.network' | 'errors.unknown' | null>(
    null,
  );
  const { control, handleSubmit, setError } = useForm<RequestSignIn>({
    resolver: zodResolver(requestSignInSchema),
    defaultValues: { email: '', password: '' },
  });

  function submitCredentials(values: RequestSignIn) {
    setServerErrorKey(null);
    signIn(values, {
      onError: (error) => {
        // Server validation codes map to fields (FORM-7); anything else gets a general message.
        if (isApiError(error) && error.code === 'invalid_credentials') {
          setError('password', { message: 'invalid_credentials' });
        } else {
          setServerErrorKey(
            isApiError(error) && error.code === 'network_error'
              ? 'errors.network'
              : 'errors.unknown',
          );
        }
      },
    });
  }

  // handleSubmit returns a web-style handler, so call it from a named function (FORM-5).
  function submitForm() {
    void handleSubmit(submitCredentials)();
  }

  return (
    <Screen isScrollable hasHeader={false}>
      <Stack gap="lg">
        <Text variant="display">{t('title')}</Text>
        <FormTextInput
          control={control}
          name="email"
          label={t('email')}
          keyboardType="email-address"
          autoComplete="email"
        />
        <FormTextInput
          control={control}
          name="password"
          label={t('password')}
          autoComplete="password"
          isSecure
        />
        {serverErrorKey ? <Text color="danger">{t(serverErrorKey, { ns: 'common' })}</Text> : null}
        <Button label={t('submit')} isFullWidth isLoading={isPending} onPress={submitForm} />
        {/* The mock API's credentials: never shown against a real backend. */}
        {env.usesMockApi ? (
          <Text variant="caption" tone="muted" align="center">
            {t('hint')}
          </Text>
        ) : null}
      </Stack>
    </Screen>
  );
}
