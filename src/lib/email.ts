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

function formatPlainTextBody(lead: EstimateLeadPayload): string {
  const sampleText = lead.samples.length > 0 ? lead.samples.join(', ') : 'None selected';
  return [
    'New Free Estimate Request (L&I Flooring Services)',
    '========================================',
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email || 'Not provided'}`,
    `City: ${lead.city}`,
    `Service: ${lead.service}`,
    `Requested Samples: ${sampleText}`,
    `Notes: ${lead.notes || 'None'}`,
    `Submitted At: ${lead.submittedAt}`,
    '',
    'CASL Notice: Transactional response only (implied 6-month inquiry consent).',
  ].join('\n');
}

export async function sendLeadNotification(
  lead: EstimateLeadPayload,
  config: EmailConfig,
): Promise<EmailSendResult> {
  const referenceId = `LI-${Date.now().toString(36).toUpperCase()}`;
  const mode = (config.mode || 'console').toLowerCase();

  if (mode === 'resend' && config.resendApiKey) {
    const toEmail = config.toEmail || 'estimates@example.ca';
    const fromEmail = config.fromEmail || 'estimates@example.ca';

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `L&I Flooring Services <${fromEmail}>`,
        to: [toEmail],
        reply_to: lead.email || undefined,
        subject: `New Estimate Request: ${lead.service} in ${lead.city} (${lead.name})`,
        text: formatPlainTextBody(lead),
      }),
    });

    if (!response.ok) {
      throw new Error(`Resend API error: HTTP ${response.status}`);
    }

    const payload = (await response.json()) as { id?: string };
    return {
      delivered: true,
      provider: 'resend',
      referenceId: payload.id || referenceId,
    };
  }

  // Safe local/preview mode until Resend API key and production domain DNS are activated.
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
}
