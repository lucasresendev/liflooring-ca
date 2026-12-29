export interface EstimateLeadPayload {
  name: string;
  phone: string;
  email?: string;
  city: string;
  service: string;
  samples: string[];
  notes?: string;
  submittedAt: string;
}

export interface EmailSendResult {
  delivered: boolean;
  provider: 'console' | 'resend';
  referenceId: string;
}

export interface EmailConfig {
  mode?: string;
  resendApiKey?: string;
  toEmail?: string;
  fromEmail?: string;
}

export interface LeadEmailProvider {
  readonly name: 'console' | 'resend';
  send(lead: EstimateLeadPayload, referenceId: string): Promise<EmailSendResult>;
}

const RESEND_TIMEOUT_MS = 8000;

function sanitizeHeaderLine(value: string): string {
  return value.replace(/[\r\n\0]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function formatPlainTextBody(lead: EstimateLeadPayload): string {
  const sampleText =
    lead.samples.length > 0 ? lead.samples.map(sanitizeHeaderLine).join(', ') : 'None selected';
  return [
    'New Free In-Home Estimate Request (L&I Flooring Services)',
    '=========================================================',
    `Name: ${sanitizeHeaderLine(lead.name)}`,
    `Phone: ${sanitizeHeaderLine(lead.phone)}`,
    `Email: ${lead.email ? sanitizeHeaderLine(lead.email) : 'Not provided'}`,
    `City: ${sanitizeHeaderLine(lead.city)}`,
    `Service: ${sanitizeHeaderLine(lead.service)}`,
    `Requested Samples: ${sampleText}`,
    `Notes: ${lead.notes ? lead.notes.replace(/\0/g, '').trim() : 'None'}`,
    `Submitted At: ${sanitizeHeaderLine(lead.submittedAt)}`,
    '',
    'CASL Notice: Transactional response only (implied 6-month inquiry consent).',
  ].join('\n');
}

function createConsoleProvider(): LeadEmailProvider {
  return {
    name: 'console',
    async send(lead, referenceId) {
      console.info('[li-flooring][lead:console]', {
        referenceId,
        city: lead.city,
        service: lead.service,
        samplesCount: lead.samples.length,
        submittedAt: lead.submittedAt,
      });

      return {
        delivered: true,
        provider: 'console',
        referenceId,
      };
    },
  };
}

function createResendProvider(config: {
  resendApiKey: string;
  toEmail: string;
  fromEmail: string;
}): LeadEmailProvider {
  return {
    name: 'resend',
    async send(lead, referenceId) {
      const safeService = sanitizeHeaderLine(lead.service);
      const safeCity = sanitizeHeaderLine(lead.city);
      const safeName = sanitizeHeaderLine(lead.name);
      const safeReplyTo = lead.email ? sanitizeHeaderLine(lead.email) : undefined;

      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.resendApiKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
        body: JSON.stringify({
          from: `L&I Flooring Services <${sanitizeHeaderLine(config.fromEmail)}>`,
          to: [sanitizeHeaderLine(config.toEmail)],
          reply_to: safeReplyTo,
          subject: `New Estimate Request: ${safeService} in ${safeCity} (${safeName})`,
          text: formatPlainTextBody(lead),
        }),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        console.error('[li-flooring][lead:resend-error]', {
          status: response.status,
          detail: errorText.slice(0, 300),
        });
        throw new Error(`Resend delivery failed with HTTP ${response.status}`);
      }

      const payload = (await response.json()) as { id?: string };
      return {
        delivered: true,
        provider: 'resend',
        referenceId: payload.id || referenceId,
      };
    },
  };
}

export function resolveEmailProvider(config: EmailConfig): LeadEmailProvider {
  const mode = (config.mode || 'console').toLowerCase().trim();

  if (mode === 'resend') {
    const resendApiKey = config.resendApiKey?.trim();
    const toEmail = config.toEmail?.trim();
    const fromEmail = config.fromEmail?.trim();

    if (!resendApiKey || !toEmail || !fromEmail) {
      throw new Error(
        'EMAIL_MODE=resend requires RESEND_API_KEY, LEAD_TO_EMAIL, and LEAD_FROM_EMAIL runtime secrets.',
      );
    }

    return createResendProvider({ resendApiKey, toEmail, fromEmail });
  }

  return createConsoleProvider();
}

export async function sendLeadNotification(
  lead: EstimateLeadPayload,
  config: EmailConfig,
): Promise<EmailSendResult> {
  const referenceId = `LI-${Date.now().toString(36).toUpperCase()}`;
  const provider = resolveEmailProvider(config);
  return provider.send(lead, referenceId);
}
