import { z } from 'zod';

export const createTodoSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title cannot be empty')
    .max(200, 'Title must be 200 characters or fewer'),
});

export const updateTodoSchema = z
  .object({
    title: z.string().trim().min(1, 'Title cannot be empty').max(200, 'Title must be 200 characters or fewer').optional(),
    completed: z.boolean().optional(),
  })
  .refine((value) => value.title !== undefined || value.completed !== undefined, {
    message: 'At least one field (title or completed) must be provided',
  });
