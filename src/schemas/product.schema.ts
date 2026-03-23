import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  price: z.number().positive('Price must be a positive number'),
  category: z.string().optional(),
  stock: z.number().int().min(0).optional(),
});

export const updateProductSchema = createProductSchema.partial();
