import { z } from 'zod';

// Growing API enum: a status the app does not know yet becomes 'unknown' (ZOD-4).
export const orderStatusSchema = z.enum([
  'pending',
  'shipped',
  'delivered',
  'cancelled',
  'unknown',
]);

export const OrderStatus = orderStatusSchema.enum;

export const responseOrderItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  quantity: z.number().int().positive(),
  unitPriceCents: z.number().int().nonnegative(),
});

export const responseOrderSchema = z.object({
  id: z.string(),
  number: z.string(),
  status: orderStatusSchema.catch('unknown'),
  customerName: z.string(),
  currency: z.string().length(3),
  createdAt: z.iso.datetime(), // stays an ISO string; formatted in the UI (ZOD-5)
  items: z.array(responseOrderItemSchema),
});

export const responseOrderListSchema = z.array(responseOrderSchema);

export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type ResponseOrderItem = z.infer<typeof responseOrderItemSchema>;
export type ResponseOrder = z.infer<typeof responseOrderSchema>;
export type OrderId = ResponseOrder['id'];

export type OrderFilters = {
  status?: OrderStatus;
};
