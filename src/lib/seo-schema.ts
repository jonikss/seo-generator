import { z } from 'zod';

export const SeoOutputSchema = z.object({
  title: z.string().min(1).max(70),
  meta_description: z.string().min(50).max(170),
  h1: z.string().min(1),
  description: z.string().min(100),
  bullets: z.array(z.string().min(1)).min(3).max(8),
});
