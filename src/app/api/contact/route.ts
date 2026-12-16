import { NextRequest, NextResponse } from 'next/server';
import { hashIpAddress, saveContactMessage } from '@/lib/db';
import { sendContactEmailNotification } from '@/lib/email';
import { checkRateLimit } from '@/lib/rate-limit';
import { contactSubmissionSchema } from '@/lib/schemas';

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip') || '127.0.0.1';
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const ipHash = hashIpAddress(ip);
  const rate = checkRateLimit(ipHash);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: 'Rate limit exceeded. Please wait before sending another inquiry.',
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rate.retryAfterSeconds),
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON payload.' },
      { status: 400 }
    );
  }

  const parsed = contactSubmissionSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return NextResponse.json(
      {
        error: 'Validation failed.',
        fields: fieldErrors,
      },
      { status: 400 }
    );
  }

  // Silently accept honeypot-triggered bot submissions without writing to DB
  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json({ ok: true, id: 'accepted' }, { status: 201 });
  }

  try {
    const saved = await saveContactMessage(parsed.data, ipHash);

    let emailForwarded = false;
    try {
      const emailResult = await sendContactEmailNotification(
        parsed.data,
        saved.id,
        saved.createdAt
      );
      emailForwarded = emailResult.sent;
      if (!emailResult.sent && emailResult.reason !== 'RESEND_API_KEY not configured') {
        console.error('[contact] Email forwarding failed:', emailResult.reason);
      }
    } catch (emailErr) {
      console.error('[contact] Email forwarding error:', emailErr);
    }

    return NextResponse.json(
      {
        ok: true,
        id: saved.id,
        storage: saved.storage,
        emailForwarded,
        remaining: rate.remaining,
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to persist inquiry.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
