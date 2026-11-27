import { z } from 'zod';

// Request schema doubles as the form schema (FORM-1). Messages are validation keys (FORM-4).
export const requestSignInSchema = z.object({
  email: z.email({ error: 'invalid_email' }),
  password: z.string().min(8, { error: 'password_too_short' }),
});

export type RequestSignIn = z.infer<typeof requestSignInSchema>;
