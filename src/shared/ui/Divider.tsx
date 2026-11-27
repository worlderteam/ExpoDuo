import { View } from 'react-native';

import { StyleSheet } from 'react-native-unistyles';

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create((theme) => ({
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.border,
  },
}));
