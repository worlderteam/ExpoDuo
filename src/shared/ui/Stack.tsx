import { View } from 'react-native';

import { StyleSheet } from 'react-native-unistyles';

import {
  alignVariants,
  gapVariants,
  justifyVariants,
  paddingVariants,
  paddingXVariants,
  paddingYVariants,
} from './layoutVariants';

import type { AlignToken, JustifyToken } from './layoutVariants';
import type { SpaceToken } from '@/shared/theme/tokens';
import type { ViewProps } from 'react-native';

export type StackProps = ViewProps & {
  direction?: 'row' | 'column';
  gap?: SpaceToken;
  padding?: SpaceToken;
  paddingX?: SpaceToken;
  paddingY?: SpaceToken;
  align?: AlignToken;
  justify?: JustifyToken;
  isFlex?: boolean;
  isWrapped?: boolean;
};

// Layout primitive: <Stack direction="row" gap="md" align="center" /> instead of long style arrays.
export function Stack({
  direction = 'column',
  gap,
  padding,
  paddingX,
  paddingY,
  align,
  justify,
  isFlex = false,
  isWrapped = false,
  style,
  ...rest
}: StackProps) {
  styles.useVariants({
    direction,
    gap,
    padding,
    paddingX,
    paddingY,
    align,
    justify,
    isFlex,
    isWrapped,
  });
  return <View style={[styles.stack, style]} {...rest} />;
}

const styles = StyleSheet.create({
  stack: {
    variants: {
      direction: {
        row: { flexDirection: 'row' },
        column: { flexDirection: 'column' },
      },
      gap: gapVariants,
      padding: paddingVariants,
      paddingX: paddingXVariants,
      paddingY: paddingYVariants,
      align: alignVariants,
      justify: justifyVariants,
      isFlex: {
        true: { flex: 1 },
      },
      isWrapped: {
        true: { flexWrap: 'wrap' },
      },
    },
  },
});
