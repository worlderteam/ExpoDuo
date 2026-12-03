import { FlatList, Text, View } from 'react-native';

import { chunk, usePaneTier } from '@worlder/duo';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import { PRODUCTS } from '@/features/products/utils/sampleProducts';

import type { Product } from '@/features/products/utils/sampleProducts';

const PER_ROW = { compact: 1, medium: 2, expanded: 4 } as const;

// One column of rows instead of changing numColumns, so the list keeps its scroll on a fold.
export function ProductsScreen() {
  const tier = usePaneTier();

  const perRow = PER_ROW[tier];
  const rows = chunk(PRODUCTS, perRow);

  function renderRow({ item: row }: { item: Product[] }) {
    return (
      <View style={styles.row}>
        {row.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
        {Array.from({ length: perRow - row.length }, (_, index) => (
          <View key={`spacer-${index}`} style={styles.spacer} />
        ))}
      </View>
    );
  }

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.root}>
      <FlatList
        data={rows}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.list}
        keyExtractor={(row) => row.map((product) => product.id).join('-')}
        renderItem={renderRow}
      />
    </SafeAreaView>
  );
}

type ProductCardProps = {
  product: Product;
};

function ProductCard({ product }: ProductCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.image} />
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>{product.price}</Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  root: { flex: 1, backgroundColor: theme.colors.background },
  list: { padding: theme.space.md, gap: theme.space.md },
  row: { flexDirection: 'row', gap: theme.space.md },
  spacer: { flex: 1 },
  card: {
    flex: 1,
    padding: theme.space.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
  },
  image: {
    aspectRatio: 4 / 3,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceMuted,
  },
  name: { ...theme.typography.labelStrong, color: theme.colors.text, marginTop: theme.space.sm },
  price: { ...theme.typography.small, color: theme.colors.textMuted, marginTop: theme.space.xs },
}));
