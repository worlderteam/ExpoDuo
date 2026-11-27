import { Pressable, View } from 'react-native';

import { StyleSheet } from 'react-native-unistyles';

import { Text } from './Text';

export type SegmentOption<Value extends string> = {
  value: Value;
  label: string;
};

export type SegmentedControlProps<Value extends string> = {
  options: readonly SegmentOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  accessibilityLabel: string;
};

export function SegmentedControl<Value extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<Value>) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel={accessibilityLabel} style={styles.track}>
      {options.map((option) => (
        <Segment
          key={option.value}
          label={option.label}
          isSelected={option.value === value}
          onPress={() => onChange(option.value)}
        />
      ))}
    </View>
  );
}

type SegmentProps = {
  label: string;
  isSelected: boolean;
  onPress: () => void;
};

function Segment({ label, isSelected, onPress }: SegmentProps) {
  styles.useVariants({ isSelected });
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isSelected }}
      style={styles.segment}
      onPress={onPress}
    >
      <Text
        variant="label"
        align="center"
        numberOfLines={1}
        adjustsFontSizeToFit // long translations shrink instead of being cut off
        minimumFontScale={0.8}
        style={styles.segmentLabel}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  track: {
    flexDirection: 'row',
    padding: theme.space.xxs,
    gap: theme.space.xxs,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
  },
  segment: {
    flex: 1,
    minHeight: theme.controlHeight.sm,
    justifyContent: 'center',
    paddingHorizontal: theme.space.sm,
    borderRadius: theme.radius.sm,
    variants: {
      isSelected: {
        true: { backgroundColor: theme.colors.surface },
      },
    },
  },
  segmentLabel: {
    variants: {
      isSelected: {
        true: { color: theme.colors.text },
        false: { color: theme.colors.textMuted },
      },
    },
  },
}));
