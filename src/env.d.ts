/// <reference types="astro/client" />

declare module 'cloudflare:workers' {
  export interface Env {
    EMAIL_MODE?: string;
    RESEND_API_KEY?: string;
    LEAD_TO_EMAIL?: string;
    LEAD_FROM_EMAIL?: string;
    TURNSTILE_SECRET_KEY?: string;
  }

  export const env: Env;
}
