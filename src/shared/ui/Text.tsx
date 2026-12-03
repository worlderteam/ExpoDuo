import { Text as NativeText } from 'react-native';

import { StyleSheet } from 'react-native-unistyles';

import { resolveColor } from '@/shared/theme/colors';

import type { ColorProp } from '@/shared/theme/colors';
import type { TypographyToken } from '@/shared/theme/tokens';
import type { TextProps as NativeTextProps } from 'react-native';

export type TextTone = 'normal' | 'muted' | 'accent' | 'danger' | 'success';

export type TextProps = NativeTextProps & {
  variant?: TypographyToken;
  /** Theme-based color. Ignored when `color` is set. */
  tone?: TextTone;
  /** Custom color: a theme token ('warning') or any color string ('#E91E63'). */
  color?: ColorProp;
  align?: 'left' | 'center' | 'right';
};

export function Text({
  variant = 'body',
  tone = 'normal',
  color,
  align = 'left',
  style,
  ...rest
}: TextProps) {
  styles.useVariants({ variant, tone, align });
  return (
    <NativeText
      // `color` is a prop override, so it sits between the base style and the caller's style.
      style={[styles.text, color === undefined ? undefined : styles.customColor(color), style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create((theme) => ({
  text: {
    variants: {
      variant: {
        display: theme.typography.display,
        title: theme.typography.title,
        heading: theme.typography.heading,
        body: theme.typography.body,
        bodyStrong: theme.typography.bodyStrong,
        label: theme.typography.label,
        labelStrong: theme.typography.labelStrong,
        caption: theme.typography.caption,
        small: theme.typography.small,
      },
      tone: {
        normal: { color: theme.colors.text },
        muted: { color: theme.colors.textMuted },
        accent: { color: theme.colors.primary },
        danger: { color: theme.colors.danger },
        success: { color: theme.colors.success },
      },
      align: {
        left: { textAlign: 'left' },
        center: { textAlign: 'center' },
        right: { textAlign: 'right' },
      },
    },
  },
  // Dynamic function: Unistyles stores the argument, so a token like 'warning'
  // still switches value on theme change without re-rendering this component.
  customColor: (color: ColorProp) => ({
    color: resolveColor(theme, color),
  }),
}));
