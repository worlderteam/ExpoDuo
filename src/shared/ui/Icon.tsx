import { Feather } from '@expo/vector-icons';
import { withUnistyles } from 'react-native-unistyles';

import { resolveColor } from '@/shared/theme/colors';
import { iconSize } from '@/shared/theme/tokens';

import type { ColorProp, ThemeColorFn } from '@/shared/theme/colors';
import type { ControlSize } from '@/shared/theme/tokens';
import type { ComponentProps } from 'react';

export type IconName = ComponentProps<typeof Feather>['name'];

// `color` is a prop, not a style: withUnistyles maps it from the theme, and on a theme
// change only this icon re-renders, never the screen (handbook STY-6). Features use this
// wrapper, never the icon package directly (DS-2).
const UniFeather = withUnistyles(Feather);

export type IconProps = {
  name: IconName;
  /** 'sm' | 'md' | 'lg' (matches Button sizes) or a number in dp. */
  size?: ControlSize | number;
  /** Theme token, any color string, or a function of the theme. Defaults to 'text'. */
  color?: ColorProp | ThemeColorFn;
  /** Set it for meaningful icons; leave it out for decorative ones (A11Y-2). */
  accessibilityLabel?: string;
};

export function Icon({ name, size = 'md', color = 'text', accessibilityLabel }: IconProps) {
  const isMeaningful = accessibilityLabel !== undefined;
  return (
    <UniFeather
      name={name}
      size={typeof size === 'number' ? size : iconSize[size]}
      accessible={isMeaningful}
      accessibilityRole={isMeaningful ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={!isMeaningful}
      importantForAccessibility={isMeaningful ? 'auto' : 'no-hide-descendants'}
      uniProps={(theme) => ({ color: resolveColor(theme, color) })}
    />
  );
}
