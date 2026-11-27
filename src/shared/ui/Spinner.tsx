import { ActivityIndicator } from 'react-native';

import { withUnistyles } from 'react-native-unistyles';

import { resolveColor } from '@/shared/theme/colors';

import type { ColorProp, ThemeColorFn } from '@/shared/theme/colors';

const UniActivityIndicator = withUnistyles(ActivityIndicator);

export type SpinnerProps = {
  size?: 'small' | 'large';
  color?: ColorProp | ThemeColorFn;
};

export function Spinner({ size = 'small', color = 'primary' }: SpinnerProps) {
  return (
    <UniActivityIndicator
      size={size}
      uniProps={(theme) => ({ color: resolveColor(theme, color) })}
    />
  );
}
