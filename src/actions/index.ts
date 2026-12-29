import { ActionError, defineAction } from 'astro:actions';
import { z } from 'astro/zod';
import { env as workerEnv } from 'cloudflare:workers';
import { CITY_NAMES, SERVICE_LABELS, SITE } from '../config/site';
import { sendLeadNotification } from '../lib/email';

interface RuntimeSecretEnv {
  EMAIL_MODE?: string;
  RESEND_API_KEY?: string;
  LEAD_TO_EMAIL?: string;
  LEAD_FROM_EMAIL?: string;
  TURNSTILE_SECRET_KEY?: string;
}

const TURNSTILE_TIMEOUT_MS = 5000;

function getRuntimeSecret(key: keyof RuntimeSecretEnv): string | undefined {
  const cfEnv = workerEnv as unknown as Record<string, unknown> | undefined;
  const cfValue = cfEnv?.[key];
  if (typeof cfValue === 'string' && cfValue.trim().length > 0) {
    return cfValue.trim();
  }
  const buildEnv = (import.meta.env as Record<string, unknown>)[key];
  if (typeof buildEnv === 'string' && buildEnv.trim().length > 0) {
    return buildEnv.trim();
  }
  return undefined;
}

const estimateInputSchema = z.object({
  name: z.string().trim().min(2, { error: 'Please enter your name (at least 2 characters).' }).max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+()\-.\s]{7,25}$/, { error: 'Please enter a valid Canadian phone number.' })
    .refine((value) => value.replace(/\D/g, '').length >= 7, {
      error: 'Please enter a valid Canadian phone number.',
    }),
  email: z
    .union([z.literal(''), z.email({ error: 'Please enter a valid email address.' })])
    .optional()
    .default(''),
  city: z.enum(CITY_NAMES),
  service: z.enum(SERVICE_LABELS),
  samples: z.array(z.string().trim().min(1).max(80)).max(5).optional().default([]),
  notes: z.string().trim().max(1000).optional().default(''),
  turnstileToken: z.string().trim().max(2048).optional().default(''),
  companyWebsite: z.string().max(200).optional().default(''),
});

interface TurnstileVerifyResponse {
  success?: boolean;
  hostname?: string;
}

async function verifyTurnstile(
  token: string,
  secret: string,
  options: { remoteIp?: string | null; expectedHostname?: string | null },
): Promise<boolean> {
  if (!token) return false;
  const formData = new FormData();
  formData.append('secret', secret);
  formData.append('response', token);
  if (options.remoteIp) {
    formData.append('remoteip', options.remoteIp);
  }

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData,
      signal: AbortSignal.timeout(TURNSTILE_TIMEOUT_MS),
    });

    if (!res.ok) return false;
    const data = (await res.json()) as TurnstileVerifyResponse;
    if (!data.success) return false;

    const expectedHost = options.expectedHostname?.toLowerCase();
    const isLocalHost =
      !expectedHost || expectedHost === 'localhost' || expectedHost === '127.0.0.1';
    if (!isLocalHost && data.hostname && data.hostname.toLowerCase() !== expectedHost) {
      return false;
    }

    return true;
  } catch (err) {
    console.error('[li-flooring][turnstile:error]', {
      message: err instanceof Error ? err.message : 'Unknown Turnstile error',
    });
    return false;
  }
}

export const server = {
  submitEstimate: defineAction({
    accept: 'json',
    input: estimateInputSchema,
    handler: async (input, context) => {
      // Honeypot check: silently succeed for automated bots without sending email.
      if (input.companyWebsite && input.companyWebsite.trim().length > 0) {
        return {
          ok: true,
          referenceId: 'LI-RECEIVED',
          message: 'Thank you. Your estimate request has been received.',
        };
      }

      const emailMode = (getRuntimeSecret('EMAIL_MODE') || 'console').toLowerCase();
      const turnstileSecret = getRuntimeSecret('TURNSTILE_SECRET_KEY');

      // Fail closed in live Resend production mode if Turnstile secret is missing.
      if (emailMode === 'resend' && !turnstileSecret) {
        console.error('[li-flooring][security] TURNSTILE_SECRET_KEY is missing in resend mode.');
        throw new ActionError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Online estimate delivery is temporarily unavailable. Please call ${SITE.phoneDisplay} directly.`,
        });
      }

      if (turnstileSecret) {
        const requestUrl = new URL(context.request.url);
        const verified = await verifyTurnstile(input.turnstileToken, turnstileSecret, {
          remoteIp: context.request.headers.get('CF-Connecting-IP'),
          expectedHostname: requestUrl.hostname,
        });
        if (!verified) {
          throw new ActionError({
            code: 'BAD_REQUEST',
            message: `Spam verification failed. Please refresh and try again, or call ${SITE.phoneDisplay}.`,
          });
        }
      }

      try {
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
            mode: emailMode,
            resendApiKey: getRuntimeSecret('RESEND_API_KEY'),
            toEmail: getRuntimeSecret('LEAD_TO_EMAIL'),
            fromEmail: getRuntimeSecret('LEAD_FROM_EMAIL'),
          },
        );

        return {
          ok: true,
          referenceId: result.referenceId,
          message:
            'Thank you. We received your free estimate request and will reach out promptly to schedule your in-home measure.',
        };
      } catch (err) {
        console.error('[li-flooring][lead:error]', {
          message: err instanceof Error ? err.message : 'Unknown delivery error',
        });
        throw new ActionError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `We could not process your request right now. Please call ${SITE.phoneDisplay} directly to book your free in-home measure.`,
        });
      }
    },
  }),
};
