import { NextRequest, NextResponse } from "next/server";

// Simple in-memory IP rate limiter (best-effort on single instance / warm serverless container)
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;
const requestLog = new Map<string, number[]>();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (requestLog.get(ip) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    requestLog.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  requestLog.set(ip, timestamps);
  return false;
}

function sanitizeText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\r\n/g, "\n");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many messages sent recently. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    // Honeypot spam field: silently accept without sending email
    const honeypot = sanitizeText((body as Record<string, unknown>).website);
    if (honeypot.length > 0) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const name = sanitizeText((body as Record<string, unknown>).name);
    const email = sanitizeText((body as Record<string, unknown>).email);
    const subject = sanitizeText((body as Record<string, unknown>).subject);
    const message = sanitizeText((body as Record<string, unknown>).message);

    // Server-side validation
    const fieldErrors: Record<string, string> = {};
    if (!name || name.length < 2) {
      fieldErrors.name = "Please enter your name (at least 2 characters).";
    } else if (name.length > 120) {
      fieldErrors.name = "Name must be 120 characters or fewer.";
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      fieldErrors.email = "Please enter a valid email address.";
    } else if (email.length > 200) {
      fieldErrors.email = "Email address is too long.";
    }

    if (!subject || subject.length < 2) {
      fieldErrors.subject = "Please enter a subject.";
    } else if (subject.length > 180) {
      fieldErrors.subject = "Subject must be 180 characters or fewer.";
    }

    if (!message || message.length < 10) {
      fieldErrors.message = "Please enter a message (at least 10 characters).";
    } else if (message.length > 5000) {
      fieldErrors.message = "Message must be 5,000 characters or fewer.";
    }

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { error: "Please check the highlighted fields.", fieldErrors },
        { status: 400 }
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || "tabassum.aktar24@gmail.com";
    const fromEmail =
      process.env.CONTACT_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>";

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Direct email delivery is not configured on the server yet. Please email tabassum.aktar24@gmail.com directly or connect on LinkedIn.",
          code: "EMAIL_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

    const resendResp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
        html: `
          <div style="font-family: Arial, sans-serif; color: #171717; line-height: 1.6; max-width: 600px;">
            <h2 style="margin: 0 0 16px; color: #FF8500;">New Portfolio Contact Message</h2>
            <p><strong>Name:</strong> ${safeName}</p>
            <p><strong>Email:</strong> ${safeEmail}</p>
            <p><strong>Subject:</strong> ${safeSubject}</p>
            <hr style="border: none; border-top: 1px solid #E3DDD6; margin: 16px 0;" />
            <p>${safeMessage}</p>
          </div>
        `,
      }),
    });

    if (!resendResp.ok) {
      return NextResponse.json(
        {
          error:
            "Unable to deliver your message right now. Please try again later or email tabassum.aktar24@gmail.com directly.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { ok: true, message: "Your message has been sent successfully." },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred while sending your message. Please try again." },
      { status: 500 }
    );
  }
}
