import { z } from 'zod';

// Wraps an item schema in the API's page envelope. Adjust the fields to your real envelope.
export function paginated<Item extends z.ZodType>(item: Item) {
  return z.object({
    data: z.array(item),
    page: z.number().int(),
    totalPages: z.number().int(),
  });
}
