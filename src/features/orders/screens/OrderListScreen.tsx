import { useState } from 'react';
import { View } from 'react-native';

import { FlashList } from '@shopify/flash-list';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

import { release as orderSearch } from '@/features/order-search';
import { orderQueries } from '@/features/orders/api/orderQueries';
import { OrderStatus } from '@/features/orders/api/orderSchemas';
import { OrderItem } from '@/features/orders/components/OrderItem';
import {
  Divider,
  EmptyState,
  ErrorState,
  LoadingState,
  SegmentedControl,
  Stack,
} from '@/shared/ui';

import type { OrderFilters, ResponseOrder } from '@/features/orders/api/orderSchemas';
import type { ListRenderItemInfo } from '@shopify/flash-list';

type StatusFilter =
  'all' | typeof OrderStatus.pending | typeof OrderStatus.shipped | typeof OrderStatus.delivered;

export function OrderListScreen() {
  const { t } = useTranslation('orders');
  // Used by this screen only, so it is local state (section 11).
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');

  const filterOptions = [
    { value: 'all', label: t('filter.all') },
    { value: OrderStatus.pending, label: t('status.pending') },
    { value: OrderStatus.shipped, label: t('status.shipped') },
    { value: OrderStatus.delivered, label: t('status.delivered') },
  ] as const;

  return (
    <View style={styles.screen}>
      <Stack paddingX="lg" paddingY="md" gap="sm">
        {orderSearch ? (
          <orderSearch.OrderSearchField value={query} onChangeText={setQuery} />
        ) : null}
        <SegmentedControl
          accessibilityLabel={t('filter.label')}
          options={filterOptions}
          value={statusFilter}
          onChange={setStatusFilter}
        />
      </Stack>
      <OrderList filters={statusFilter === 'all' ? {} : { status: statusFilter }} query={query} />
    </View>
  );
}

function OrderList({ filters, query }: { filters: OrderFilters; query: string }) {
  const {
    data: orders,
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    ...orderQueries.list(filters),
    placeholderData: keepPreviousData,
  });

  if (isPending) return <LoadingState />;
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  // Feature switch: without order-search there is nothing to filter by.
  const visibleOrders = orderSearch ? orderSearch.filterOrders(orders, query) : orders;

  return (
    <FlashList
      data={visibleOrders}
      refreshing={isRefetching}
      ItemSeparatorComponent={Divider}
      ListEmptyComponent={OrdersEmpty}
      ListFooterComponent={ListBottomSpacer}
      keyExtractor={getOrderKey}
      renderItem={renderOrderItem}
      onRefresh={refetch}
    />
  );
}

// Module-level list callbacks: stable, named, cheap (PERF-3).
function getOrderKey(order: ResponseOrder) {
  return order.id;
}

function renderOrderItem({ item }: ListRenderItemInfo<ResponseOrder>) {
  return <OrderItem order={item} />;
}

function OrdersEmpty() {
  const { t } = useTranslation('orders');
  return <EmptyState title={t('empty.title')} body={t('empty.body')} />;
}

function ListBottomSpacer() {
  return <View style={styles.bottomSpacer} />;
}

const styles = StyleSheet.create((theme, rt) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  bottomSpacer: {
    height: theme.space.lg + rt.insets.bottom,
  },
}));
