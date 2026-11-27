import { act, renderHook } from '@testing-library/react-native';
import { useTranslation } from 'react-i18next';

import { i18n, resources } from './i18n';
import { useLanguageSettingsActions } from './languageSettings';

function keysOf(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keysOf(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe('translations', () => {
  it('has the same keys in every language, so nothing ships untranslated', () => {
    for (const namespace of Object.keys(resources.en) as (keyof typeof resources.en)[]) {
      expect(keysOf(resources.id[namespace]).sort()).toEqual(
        keysOf(resources.en[namespace]).sort(),
      );
    }
  });

  it('switches language live for components using useTranslation', async () => {
    const { result } = await renderHook(() => ({
      t: useTranslation('settings').t,
      actions: useLanguageSettingsActions(),
    }));
    expect(result.current.t('title')).toBe('Settings');

    await act(async () => {
      result.current.actions.chooseLanguage('id');
    });
    expect(result.current.t('title')).toBe('Pengaturan');

    await act(async () => {
      result.current.actions.chooseLanguage('en');
    });
    expect(i18n.language).toBe('en');
  });
});
