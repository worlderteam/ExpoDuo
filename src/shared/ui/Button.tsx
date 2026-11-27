import { Pressable } from 'react-native';

import { StyleSheet } from 'react-native-unistyles';

import { contentColorOn, resolveColor, softColor } from '@/shared/theme/colors';

import { Icon } from './Icon';
import { Spinner } from './Spinner';
import { Text } from './Text';

import type { IconName } from './Icon';
import type { ColorProp, ThemeColorFn } from '@/shared/theme/colors';
import type { ColorToken } from '@/shared/theme/themes';
import type { ControlSize } from '@/shared/theme/tokens';
import type { PressableProps } from 'react-native';

export type ButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost';
export type ButtonTone = 'primary' | 'neutral' | 'danger';

type BaseButtonProps = Omit<PressableProps, 'children' | 'style' | 'disabled'> & {
  variant?: ButtonVariant;
  tone?: ButtonTone;
  size?: ControlSize;
  /** Custom color: a theme token or any color string. Overrides `tone`. */
  color?: ColorProp;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  isDisabled?: boolean;
  isLoading?: boolean;
  isFullWidth?: boolean;
};

// A button has a visible label, or is icon-only and then must have an accessibility label.
export type ButtonProps = BaseButtonProps &
  ({ label: string } | { label?: undefined; leadingIcon: IconName; accessibilityLabel: string });

// Which theme color the label and icons use for each variant + tone.
const CONTENT_TOKEN: Record<ButtonVariant, Record<ButtonTone, ColorToken>> = {
  solid: { primary: 'onPrimary', neutral: 'onNeutral', danger: 'onDanger' },
  soft: { primary: 'primary', neutral: 'text', danger: 'danger' },
  outline: { primary: 'primary', neutral: 'text', danger: 'danger' },
  ghost: { primary: 'primary', neutral: 'text', danger: 'danger' },
};

export function Button(props: ButtonProps) {
  const {
    label,
    variant = 'solid',
    tone = 'primary',
    size = 'md',
    color,
    leadingIcon,
    trailingIcon,
    isDisabled = false,
    isLoading = false,
    isFullWidth = false,
    accessibilityLabel,
    ...rest
  } = props;

  const isIconOnly = label === undefined;
  const isInactive = isDisabled || isLoading;
  styles.useVariants({ variant, tone, size, isIconOnly, isFullWidth, isInactive });

  const contentColor: ColorProp | ThemeColorFn =
    color === undefined ? CONTENT_TOKEN[variant][tone] : customContentColor(variant, color);

  function renderLeading() {
    if (isLoading) return <Spinner color={contentColor} />;
    if (leadingIcon) return <Icon name={leadingIcon} size={size} color={contentColor} />;
    return null;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isInactive, busy: isLoading }}
      disabled={isInactive}
      style={({ pressed }) => [
        styles.container,
        color === undefined ? undefined : styles.customContainer(variant, color),
        pressed ? styles.pressed : undefined,
      ]}
      {...rest}
    >
      {renderLeading()}
      {isIconOnly ? null : (
        <Text
          numberOfLines={1}
          style={[
            styles.label,
            color === undefined ? undefined : styles.customLabel(variant, color),
          ]}
        >
          {label}
        </Text>
      )}
      {trailingIcon && !isIconOnly ? (
        <Icon name={trailingIcon} size={size} color={contentColor} />
      ) : null}
    </Pressable>
  );
}

// Label/icon color for a custom color: the "on" color for solid fills, the color itself otherwise.
function customContentColor(variant: ButtonVariant, color: ColorProp): ThemeColorFn {
  return (theme) =>
    variant === 'solid' ? contentColorOn(theme, color) : resolveColor(theme, color);
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: theme.radius.md,
    variants: {
      // Shape and spacing per variant. Colors come from compoundVariants (variant x tone).
      variant: {
        solid: {},
        soft: {},
        outline: { backgroundColor: 'transparent' },
        ghost: { backgroundColor: 'transparent' },
      },
      tone: {
        primary: {},
        neutral: {},
        danger: {},
      },
      size: {
        sm: {
          minHeight: theme.controlHeight.sm,
          paddingHorizontal: theme.space.md,
          gap: theme.space.xs,
        },
        md: {
          minHeight: theme.controlHeight.md,
          paddingHorizontal: theme.space.lg,
          gap: theme.space.sm,
        },
        lg: {
          minHeight: theme.controlHeight.lg,
          paddingHorizontal: theme.space.xl,
          gap: theme.space.sm,
        },
      },
      isIconOnly: {
        true: { paddingHorizontal: 0 },
      },
      isFullWidth: {
        true: { alignSelf: 'stretch' },
      },
      isInactive: {
        true: { opacity: theme.opacity.disabled },
      },
    },
    compoundVariants: [
      {
        variant: 'solid',
        tone: 'primary',
        styles: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
      },
      {
        variant: 'solid',
        tone: 'neutral',
        styles: { backgroundColor: theme.colors.neutral, borderColor: theme.colors.neutral },
      },
      {
        variant: 'solid',
        tone: 'danger',
        styles: { backgroundColor: theme.colors.danger, borderColor: theme.colors.danger },
      },
      { variant: 'soft', tone: 'primary', styles: { backgroundColor: theme.colors.primarySoft } },
      { variant: 'soft', tone: 'neutral', styles: { backgroundColor: theme.colors.surfaceMuted } },
      { variant: 'soft', tone: 'danger', styles: { backgroundColor: theme.colors.dangerSoft } },
      { variant: 'outline', tone: 'primary', styles: { borderColor: theme.colors.primary } },
      { variant: 'outline', tone: 'neutral', styles: { borderColor: theme.colors.border } },
      { variant: 'outline', tone: 'danger', styles: { borderColor: theme.colors.danger } },
      // Icon-only buttons are square: width follows the size.
      { isIconOnly: true, size: 'sm', styles: { width: theme.controlHeight.sm } },
      { isIconOnly: true, size: 'md', styles: { width: theme.controlHeight.md } },
      { isIconOnly: true, size: 'lg', styles: { width: theme.controlHeight.lg } },
    ],
  },
  label: {
    ...theme.typography.label,
    variants: {
      tone: {
        primary: { color: theme.colors.primary },
        neutral: { color: theme.colors.text },
        danger: { color: theme.colors.danger },
      },
      size: {
        sm: { fontSize: 13 },
        md: {},
        lg: { fontSize: theme.typography.body.fontSize },
      },
    },
    compoundVariants: [
      { variant: 'solid', tone: 'primary', styles: { color: theme.colors.onPrimary } },
      { variant: 'solid', tone: 'neutral', styles: { color: theme.colors.onNeutral } },
      { variant: 'solid', tone: 'danger', styles: { color: theme.colors.onDanger } },
    ],
  },
  pressed: {
    opacity: theme.opacity.pressed,
  },
  // Custom colors: dynamic functions. Unistyles keeps the arguments, so a token color
  // still follows the theme. They sit after the variant styles in the array to win.
  customContainer: (variant: ButtonVariant, color: ColorProp) => {
    const base = resolveColor(theme, color);
    if (variant === 'solid') return { backgroundColor: base, borderColor: base };
    if (variant === 'soft') {
      return { backgroundColor: softColor(theme, color), borderColor: 'transparent' };
    }
    if (variant === 'outline') return { borderColor: base };
    return {};
  },
  customLabel: (variant: ButtonVariant, color: ColorProp) => ({
    color: variant === 'solid' ? contentColorOn(theme, color) : resolveColor(theme, color),
  }),
}));
