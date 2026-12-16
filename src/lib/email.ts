import type { ContactSubmissionInput } from '@/lib/schemas';

const DEFAULT_TO_EMAIL = 'sawantyash2207@gmail.com';
const DEFAULT_FROM_EMAIL = 'Portfolio Contact <onboarding@resend.dev>';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface EmailForwardResult {
  sent: boolean;
  emailId?: string;
  reason?: string;
}

function formatTimestamp(isoTimestamp?: string): string {
  const date = isoTimestamp ? new Date(isoTimestamp) : new Date();
  const validDate = Number.isNaN(date.getTime()) ? new Date() : date;
  const formattedIst = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
    .format(validDate)
    .replace(/\b(am|pm)\b/i, (m) => m.toUpperCase());

  return `${formattedIst} IST (${validDate.toISOString()})`;
}

/** Forward a validated contact form submission to Yash's inbox via Resend. */
export async function sendContactEmailNotification(
  payload: ContactSubmissionInput,
  recordId: string,
  createdAt?: string
): Promise<EmailForwardResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, reason: 'RESEND_API_KEY not configured' };
  }

  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL;
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const org = payload.organization?.trim();
  const timestamp = formatTimestamp(createdAt);
  const subject = org
    ? `Portfolio Inquiry from ${payload.name} (${org})`
    : `Portfolio Inquiry from ${payload.name}`;

  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safeOrg = org ? escapeHtml(org) : '—';
  const safeTimestamp = escapeHtml(timestamp);
  const safeMessage = escapeHtml(payload.message).replace(/\r?\n/g, '<br />');
  const safeId = escapeHtml(recordId);

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#121214;background:#faf9f6;border:1px solid #e5e2d9;">
      <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#d95d39;font-weight:600;">
        New Portfolio Contact Message
      </p>
      <h2 style="margin:0 0 20px;font-size:20px;font-weight:700;color:#121214;">
        ${safeName}
      </h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:14px;">
        <tr>
          <td style="padding:6px 0;color:#5c5952;width:120px;">Email</td>
          <td style="padding:6px 0;"><a href="mailto:${safeEmail}" style="color:#121214;">${safeEmail}</a></td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#5c5952;">Organization</td>
          <td style="padding:6px 0;color:#121214;">${safeOrg}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#5c5952;">Timestamp</td>
          <td style="padding:6px 0;font-family:monospace;font-size:12px;color:#121214;">${safeTimestamp}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#5c5952;">Record ID</td>
          <td style="padding:6px 0;font-family:monospace;font-size:12px;color:#5c5952;">${safeId}</td>
        </tr>
      </table>
      <div style="padding:16px;background:#ffffff;border:1px solid #e5e2d9;font-size:14px;line-height:1.6;color:#121214;">
        ${safeMessage}
      </div>
    </div>
  `.trim();

  const text = [
    `New Portfolio Contact Message`,
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Organization: ${org || '—'}`,
    `Timestamp: ${timestamp}`,
    `Record ID: ${recordId}`,
    '',
    payload.message,
  ].join('\n');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'User-Agent': 'yash-sawant-portfolio/1.0',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: payload.email,
      subject,
      html,
      text,
    }),
    signal: AbortSignal.timeout(6000),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    return {
      sent: false,
      reason: `Resend HTTP ${response.status}: ${errorText.slice(0, 200)}`,
    };
  }

  const data = (await response.json().catch(() => null)) as { id?: string } | null;
  return { sent: true, emailId: data?.id };
}
