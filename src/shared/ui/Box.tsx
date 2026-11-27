import { View } from 'react-native';

import { StyleSheet } from 'react-native-unistyles';

import {
  borderRadiusVariants,
  paddingVariants,
  paddingXVariants,
  paddingYVariants,
} from './layoutVariants';

import type { RadiusToken, SpaceToken } from '@/shared/theme/tokens';
import type { ViewProps } from 'react-native';

export type BoxProps = ViewProps & {
  bg?: 'background' | 'surface' | 'surfaceMuted';
  padding?: SpaceToken;
  paddingX?: SpaceToken;
  paddingY?: SpaceToken;
  radius?: RadiusToken;
  hasBorder?: boolean;
  isFlex?: boolean;
};

// A surface: background, padding, radius, border. Use Stack inside it for layout.
export function Box({
  bg,
  padding,
  paddingX,
  paddingY,
  radius,
  hasBorder = false,
  isFlex = false,
  style,
  ...rest
}: BoxProps) {
  styles.useVariants({ bg, padding, paddingX, paddingY, radius, hasBorder, isFlex });
  return <View style={[styles.box, style]} {...rest} />;
}

const styles = StyleSheet.create((theme) => ({
  box: {
    variants: {
      bg: {
        background: { backgroundColor: theme.colors.background },
        surface: { backgroundColor: theme.colors.surface },
        surfaceMuted: { backgroundColor: theme.colors.surfaceMuted },
      },
      padding: paddingVariants,
      paddingX: paddingXVariants,
      paddingY: paddingYVariants,
      radius: borderRadiusVariants,
      hasBorder: {
        true: { borderWidth: StyleSheet.hairlineWidth, borderColor: theme.colors.border },
      },
      isFlex: {
        true: { flex: 1 },
      },
    },
  },
}));
