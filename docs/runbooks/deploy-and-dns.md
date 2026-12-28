# Deployment, DNS, and Resend Runbook (`liflooring.ca`)

Operational steps to deploy `liflooring.ca` to Cloudflare Workers (`cf` CLI v15), connect the `.ca` domain, and activate Resend lead delivery.

## 1. Local Verification Before Deploy

```bash
pnpm check
pnpm check:media
pnpm build
pnpm test:e2e
```

## 2. Cloudflare Workers Deployment (`cf` CLI v15)

Authenticate once with Cloudflare:

```bash
cf login
```

Create a local `.secrets` file (gitignored, never commit) when ready to enable production email and Turnstile:

```dotenv
EMAIL_MODE=resend
RESEND_API_KEY=re_your_live_key
LEAD_TO_EMAIL=estimates@liflooring.ca
LEAD_FROM_EMAIL=estimates@liflooring.ca
TURNSTILE_SECRET_KEY=0x_your_turnstile_secret
```

Deploy static assets and the edge Worker:

```bash
pnpm build
cf deploy --secrets-file .secrets
```

## 3. Domain and Email Authentication (`liflooring.ca`)

1. Register `liflooring.ca` with a Canadian CIRA-accredited registrar and point nameservers to Cloudflare DNS.
2. Attach `liflooring.ca` and `www.liflooring.ca` (301 redirect `www` -> apex `https://liflooring.ca/`) in Cloudflare Workers Custom Domains.
3. Configure corporate mailbox (`estimates@liflooring.ca` and `privacy@liflooring.ca`) on Google Workspace or Microsoft 365 with:
   - **SPF** TXT record covering both the mailbox provider and Resend (`include:_spf.google.com` or `spf.protection.outlook.com` + Resend SPF).
   - **DKIM** records from both the mailbox provider and Resend domain verification.
   - **DMARC** TXT record (`v=DMARC1; p=quarantine; rua=mailto:privacy@liflooring.ca`).
4. Enable **Cloudflare Web Analytics** (cookie-less RUM) and set `PUBLIC_CF_ANALYTICS_TOKEN` in Cloudflare environment variables.
5. Submit `https://liflooring.ca/sitemap-index.xml` in Google Search Console and Bing Webmaster Tools.
