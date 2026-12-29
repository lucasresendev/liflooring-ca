import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

test('Static Cloudflare _headers defines CSP, HSTS, COOP, CORP, and immutable asset caching', () => {
  const headersPath = resolve(process.cwd(), 'public/_headers');
  const content = readFileSync(headersPath, 'utf-8');

  expect(content).toContain("Content-Security-Policy: default-src 'self'");
  expect(content).toContain("frame-ancestors 'none'");
  expect(content).toContain("object-src 'none'");
  expect(content).toContain('Strict-Transport-Security: max-age=31536000');
  expect(content).toContain('X-Frame-Options: DENY');
  expect(content).toContain('X-Content-Type-Options: nosniff');
  expect(content).toContain('Cross-Origin-Opener-Policy: same-origin-allow-popups');
  expect(content).toContain('Cross-Origin-Resource-Policy: same-origin');
  expect(content).toContain('/_astro/*');
  expect(content).toContain('Cache-Control: public, max-age=31536000, immutable');
});

test('Estimate Action validates service enum and phone digits, and returns security headers', async ({
  request,
}) => {
  const invalidResponse = await request.post('/_actions/submitEstimate/', {
    headers: {
      'Content-Type': 'application/json',
      Origin: 'http://127.0.0.1:4321',
    },
    data: {
      name: 'Test User',
      phone: 'not-a-phone',
      city: 'Kelowna',
      service: 'Unlisted Arbitrary Service',
    },
  });

  expect(invalidResponse.status()).toBe(400);
  expect(invalidResponse.headers()['x-frame-options']).toBe('DENY');
  expect(invalidResponse.headers()['x-content-type-options']).toBe('nosniff');
  expect(invalidResponse.headers()['content-security-policy']).toContain("frame-ancestors 'none'");

  const honeypotResponse = await request.post('/_actions/submitEstimate/', {
    headers: {
      'Content-Type': 'application/json',
      Origin: 'http://127.0.0.1:4321',
    },
    data: {
      name: 'Bot User',
      phone: '250-555-0100',
      city: 'Kelowna',
      service: 'Luxury Vinyl Plank (Floating SPC or Glue-Down)',
      companyWebsite: 'https://spam.example',
    },
  });

  expect(honeypotResponse.status()).toBe(200);
  const body = await honeypotResponse.text();
  expect(body).toContain('LI-RECEIVED');
});
