import { z } from 'zod';

export const responseTokenPairSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

export type ResponseTokenPair = z.infer<typeof responseTokenPairSchema>;
