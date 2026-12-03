import { z } from 'zod';

// What the server sends, validated before the app uses it (ZOD-1). Replace with your API's fields.
export const responseInboxItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  createdAt: z.iso.datetime(), // stays an ISO string; formatted in the UI (ZOD-5)
});

export const responseInboxItemListSchema = z.array(responseInboxItemSchema);

export type ResponseInboxItem = z.infer<typeof responseInboxItemSchema>;
