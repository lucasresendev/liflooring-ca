# Deployment, DNS, and Resend Runbook

Operational steps to deploy the `L&I Flooring Services` platform to Cloudflare Workers (`cf` CLI v15), connect the purchased Canadian `.ca` domain via environment variables, and activate Resend lead delivery.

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

Set build-time public environment variables (in Cloudflare dashboard or shell before `pnpm build`) once the production `.ca` domain is registered:

```dotenv
PUBLIC_SITE_URL=https://<your-domain>.ca
PUBLIC_CONTACT_EMAIL=estimates@<your-domain>.ca
PUBLIC_PRIVACY_EMAIL=privacy@<your-domain>.ca
PUBLIC_TURNSTILE_SITE_KEY=0x_your_turnstile_site_key
```

Create a local `.secrets` file (gitignored, never commit) when ready to enable production email and Turnstile verification:

```dotenv
EMAIL_MODE=resend
RESEND_API_KEY=re_your_live_key
LEAD_TO_EMAIL=estimates@<your-domain>.ca
LEAD_FROM_EMAIL=estimates@<your-domain>.ca
TURNSTILE_SECRET_KEY=0x_your_turnstile_secret
```

Deploy static assets and the edge Worker:

```bash
pnpm build
cf deploy --secrets-file .secrets
```

## 3. Domain and Email Authentication (Production `.ca` Domain)

1. Register the production `.ca` domain with a Canadian CIRA-accredited registrar (requires Canadian Presence Requirements) and point nameservers to Cloudflare DNS.
2. Attach the apex domain and `www` subdomain (301 redirect `www` -> apex `https://<your-domain>.ca/`) in Cloudflare Workers Custom Domains.
3. Configure corporate mailboxes (`estimates@<your-domain>.ca` and `privacy@<your-domain>.ca`) on Google Workspace or Microsoft 365 with:
   - **SPF** TXT record covering both the mailbox provider and Resend (`include:_spf.google.com` or `spf.protection.outlook.com` + Resend SPF).
   - **DKIM** records from both the mailbox provider and Resend domain verification.
   - **DMARC** TXT record (`v=DMARC1; p=quarantine; rua=mailto:privacy@<your-domain>.ca`).
4. Enable **Cloudflare Web Analytics** (cookie-less RUM) and set `PUBLIC_CF_ANALYTICS_TOKEN` in Cloudflare environment variables.
5. Submit `https://<your-domain>.ca/sitemap-index.xml` in Google Search Console and Bing Webmaster Tools.
