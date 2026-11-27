import { z } from 'zod';

// The signed-in user, used by several features, so it lives in entities/ (STR-3, ZOD-1).
export const responseUserSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  email: z.email(),
  avatarUrl: z.url().nullable(),
});

export type ResponseUser = z.infer<typeof responseUserSchema>;
