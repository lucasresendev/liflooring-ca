import { ActionError, defineAction } from 'astro:actions';
import { z } from 'astro/zod';
import { sendLeadNotification } from '../lib/email';

const estimateInputSchema = z.object({
  name: z.string().trim().min(2, { error: 'Please enter your name (at least 2 characters).' }).max(80),
  phone: z
    .string()
    .trim()
    .min(7, { error: 'Please enter a valid Canadian phone number.' })
    .max(25),
  email: z
    .union([z.literal(''), z.email({ error: 'Please enter a valid email address.' })])
    .optional()
    .default(''),
  city: z.enum(['West Kelowna', 'Kelowna', 'Lake Country', 'Peachland']),
  service: z.string().trim().min(2).max(100),
  samples: z.array(z.string().trim().min(1).max(80)).max(5).optional().default([]),
  notes: z.string().trim().max(1000).optional().default(''),
  turnstileToken: z.string().optional().default(''),
  companyWebsite: z.string().optional().default(''),
});

async function verifyTurnstile(token: string, secret: string): Promise<boolean> {
  if (!token) return false;
  const formData = new FormData();
  formData.append('secret', secret);
  formData.append('response', token);

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

export const server = {
  submitEstimate: defineAction({
    accept: 'json',
    input: estimateInputSchema,
    handler: async (input) => {
      // Honeypot check: silently succeed for automated bots without sending email.
      if (input.companyWebsite && input.companyWebsite.trim().length > 0) {
        return {
          ok: true,
          referenceId: 'LI-RECEIVED',
          message: 'Thank you. Your estimate request has been received.',
        };
      }

      const turnstileSecret = import.meta.env.TURNSTILE_SECRET_KEY;
      if (turnstileSecret) {
        const verified = await verifyTurnstile(input.turnstileToken, turnstileSecret);
        if (!verified) {
          throw new ActionError({
            code: 'BAD_REQUEST',
            message: 'Spam verification failed. Please refresh and try again, or call +1 236-338-3694.',
          });
        }
      }

      const result = await sendLeadNotification(
        {
          name: input.name,
          phone: input.phone,
          email: input.email || undefined,
          city: input.city,
          service: input.service,
          samples: input.samples,
          notes: input.notes || undefined,
          submittedAt: new Date().toISOString(),
        },
        {
          mode: import.meta.env.EMAIL_MODE,
          resendApiKey: import.meta.env.RESEND_API_KEY,
          toEmail: import.meta.env.LEAD_TO_EMAIL,
          fromEmail: import.meta.env.LEAD_FROM_EMAIL,
        },
      );

      return {
        ok: true,
        referenceId: result.referenceId,
        message:
          'Thank you. We received your free estimate request and will reach out promptly to confirm your in-home measure.',
      };
    },
  }),
};
