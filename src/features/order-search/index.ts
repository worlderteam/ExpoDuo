import { OrderSearchField } from './components/OrderSearchField';
import { filterOrders } from './utils/filterOrders';

// Feature switch "order-search" (features.json). In a channel where it is off, Metro and Jest replace
// this file with src/features/_disabled.ts: `release` is null and none of this code ships (RS-1, RS-2).
const api = { OrderSearchField, filterOrders };

export const release: typeof api | null = api;
