import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Simple in-memory IP rate limiter (best-effort on a warm server instance)
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;
const requestLog = new Map<string, number[]>();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 200;
const MAX_SUBJECT_LENGTH = 180;
const MAX_MESSAGE_LENGTH = 5000;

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

function sanitizeMultiline(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

function sanitizeHeader(value: unknown): string {
  if (typeof value !== "string") return "";
  // Strip CR/LF to prevent email header injection
  return value.replace(/[\r\n]+/g, " ").trim();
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
        {
          error:
            "Too many messages sent recently. Please wait a few minutes and try again.",
        },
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

    const payload = body as Record<string, unknown>;

    // Honeypot spam field: silently accept without sending email
    const honeypot = sanitizeHeader(payload.website);
    if (honeypot.length > 0) {
      return NextResponse.json(
        { ok: true, message: "Your message has been sent successfully." },
        { status: 200 }
      );
    }

    const name = sanitizeHeader(payload.name);
    const email = sanitizeHeader(payload.email);
    const subject = sanitizeHeader(payload.subject);
    const message = sanitizeMultiline(payload.message);

    // Server-side validation
    const fieldErrors: Record<string, string> = {};
    if (!name || name.length < 2) {
      fieldErrors.name = "Please enter your name (at least 2 characters).";
    } else if (name.length > MAX_NAME_LENGTH) {
      fieldErrors.name = `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      fieldErrors.email = "Please enter a valid email address.";
    } else if (email.length > MAX_EMAIL_LENGTH) {
      fieldErrors.email = "Email address is too long.";
    }

    if (!subject || subject.length < 2) {
      fieldErrors.subject = "Please enter a subject (at least 2 characters).";
    } else if (subject.length > MAX_SUBJECT_LENGTH) {
      fieldErrors.subject = `Subject must be ${MAX_SUBJECT_LENGTH} characters or fewer.`;
    }

    if (!message || message.length < 10) {
      fieldErrors.message = "Please enter a message (at least 10 characters).";
    } else if (message.length > MAX_MESSAGE_LENGTH) {
      fieldErrors.message = `Message must be ${MAX_MESSAGE_LENGTH.toLocaleString()} characters or fewer.`;
    }

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { error: "Please check the highlighted fields.", fieldErrors },
        { status: 400 }
      );
    }

    const gmailUser = process.env.GMAIL_USER?.trim();
    // Strip spaces in case the 16-character App Password was pasted grouped (xxxx xxxx xxxx xxxx)
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
    const toEmail =
      process.env.CONTACT_TO_EMAIL?.trim() ||
      gmailUser ||
      "tabassum.aktar24@gmail.com";

    if (!gmailUser || !gmailAppPassword) {
      const missing: string[] = [];
      if (!gmailUser) missing.push("GMAIL_USER");
      if (!gmailAppPassword) missing.push("GMAIL_APP_PASSWORD");
      console.error(`[api/contact] Missing required env var(s): ${missing.join(", ")}`);
      return NextResponse.json(
        {
          error:
            "Unable to send your message automatically right now. Please email tabassum.aktar24@gmail.com directly or use the email app link below.",
          code: "EMAIL_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailAppPassword,
      },
      tls: {
        minVersion: "TLSv1.2",
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    // Verify SMTP connection, TLS handshake, and authentication before sending
    await transporter.verify();

    const submittedAt = new Date().toISOString();
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

    const plainText = [
      "New Portfolio Contact Message",
      "--------------------------------",
      `Name: ${name}`,
      `Email: ${email}`,
      `Subject: ${subject}`,
      `Submitted: ${submittedAt}`,
      "",
      "Message:",
      message,
    ].join("\n");

    const htmlBody = `
      <div style="font-family: Arial, Helvetica, sans-serif; color: #171717; line-height: 1.6; max-width: 620px; margin: 0 auto; border: 1px solid #E3DDD6; border-radius: 12px; overflow: hidden;">
        <div style="background: #171717; color: #FFFFFF; padding: 20px 24px;">
          <h2 style="margin: 0; font-size: 18px; color: #FF8500;">New Portfolio Contact Message</h2>
        </div>
        <div style="padding: 24px; background: #FFFFFF;">
          <p style="margin: 0 0 8px;"><strong>Name:</strong> ${safeName}</p>
          <p style="margin: 0 0 8px;"><strong>Email:</strong> <a href="mailto:${safeEmail}" style="color: #FF8500;">${safeEmail}</a></p>
          <p style="margin: 0 0 8px;"><strong>Subject:</strong> ${safeSubject}</p>
          <p style="margin: 0 0 16px; color: #777777; font-size: 12px;"><strong>Submitted:</strong> ${escapeHtml(submittedAt)}</p>
          <hr style="border: none; border-top: 1px solid #E3DDD6; margin: 16px 0;" />
          <div style="font-size: 14px; color: #171717;">${safeMessage}</div>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"Portfolio Contact" <${gmailUser}>`,
      to: toEmail,
      replyTo: `"${name.replace(/"/g, "")}" <${email}>`,
      subject: `New Portfolio Contact: ${subject}`,
      text: plainText,
      html: htmlBody,
    });

    return NextResponse.json(
      { ok: true, message: "Your message has been sent successfully." },
      { status: 200 }
    );
  } catch (error) {
    // Log only high-level error classification & code — NEVER credentials or message contents
    const rawCode =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: unknown }).code)
        : "SMTP_ERROR";
    const category =
      rawCode === "EAUTH"
        ? "SMTP_AUTH_FAILED"
        : rawCode === "ETIMEDOUT" || rawCode === "ECONNECTION" || rawCode === "ESOCKET"
        ? "SMTP_CONNECTION_FAILED"
        : "SMTP_ERROR";
    console.error(`[api/contact] Email delivery failed (${category}: ${rawCode})`);

    return NextResponse.json(
      {
        error:
          "Unable to deliver your message right now. Please try again later or email tabassum.aktar24@gmail.com directly.",
        code: category,
      },
      { status: 502 }
    );
  }
}
