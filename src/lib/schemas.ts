import { z } from 'zod';

export const contactSubmissionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address.')
    .max(160, 'Email must be 160 characters or fewer.'),
  organization: z
    .string()
    .trim()
    .max(140, 'Organization must be 140 characters or fewer.')
    .optional()
    .default(''),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters.')
    .max(2000, 'Message must be 2000 characters or fewer.'),
  // Honeypot trap; humans leave empty
  website: z.string().max(0).optional(),
});

export type ContactSubmissionInput = z.infer<typeof contactSubmissionSchema>;
