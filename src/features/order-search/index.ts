import { OrderSearchField } from './components/OrderSearchField';
import { filterOrders } from './utils/filterOrders';

// Release switch "order-search" (release-switches.json). While it is off, Metro and Jest replace
// this file with src/features/_disabled.ts: `release` is null and none of this code ships (RS-1, RS-2).
const api = { OrderSearchField, filterOrders };

export const release: typeof api | null = api;
