import { z } from 'zod';

export const submitVerificationSchema = z.object({
  document_type: z
    .string()
    .min(2, 'Document type is required')
    .max(100, 'Document type is too long'),
}).strict();

export type SubmitVerificationInput = z.infer<typeof submitVerificationSchema>;

export const reviewVerificationSchema = z.object({
  status: z.enum(['verified', 'rejected']),
  admin_notes: z
    .string()
    .max(1000, 'Notes must not exceed 1000 characters')
    .optional()
    .nullable(),
}).strict().superRefine((input, ctx) => {
  if (input.status === 'rejected' && !input.admin_notes?.trim()) {
    ctx.addIssue({
      code: 'custom',
      path: ['admin_notes'],
      message: 'A rejection reason is required',
    });
  }
});

export type ReviewVerificationInput = z.infer<typeof reviewVerificationSchema>;
