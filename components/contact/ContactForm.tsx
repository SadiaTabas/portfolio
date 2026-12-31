"use client";

import React, { useRef, useState } from "react";
import {
  Send,
  AlertCircle,
  Copy,
  Check,
  CheckCircle2,
  Mail,
  RotateCcw,
  Loader2,
} from "lucide-react";

type Status = "idle" | "submitting" | "success" | "error";

const RECIPIENT_EMAIL = "tabassum.aktar24@gmail.com";
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 200;
const MAX_SUBJECT_LENGTH = 180;
const MAX_MESSAGE_LENGTH = 5000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "", // Honeypot spam trap (hidden from real users)
  });

  const [lastSubmittedName, setLastSubmittedName] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const submittingRef = useRef(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const name = formData.name.trim();
    const email = formData.email.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (!name || name.length < 2) {
      newErrors.name = "Please enter your name (at least 2 characters).";
    } else if (name.length > MAX_NAME_LENGTH) {
      newErrors.name = `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
    }

    if (!email) {
      newErrors.email = "Please enter your email address.";
    } else if (!EMAIL_REGEX.test(email)) {
      newErrors.email = "Please enter a valid email address.";
    } else if (email.length > MAX_EMAIL_LENGTH) {
      newErrors.email = "Email address is too long.";
    }

    if (!subject || subject.length < 2) {
      newErrors.subject = "Please enter a subject (at least 2 characters).";
    } else if (subject.length > MAX_SUBJECT_LENGTH) {
      newErrors.subject = `Subject must be ${MAX_SUBJECT_LENGTH} characters or fewer.`;
    }

    if (!message || message.length < 10) {
      newErrors.message = "Please enter a message (at least 10 characters).";
    } else if (message.length > MAX_MESSAGE_LENGTH) {
      newErrors.message = `Message must be ${MAX_MESSAGE_LENGTH.toLocaleString()} characters or fewer.`;
    }

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setServerError("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    submittingRef.current = true;
    setStatus("submitting");

    const trimmedName = formData.name.trim();

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
          website: formData.website,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          setErrors(data.fieldErrors);
        }
        setServerError(
          data.error ||
            `Unable to send your message right now. Please email ${RECIPIENT_EMAIL} directly.`
        );
        setStatus("error");
        return;
      }

      setLastSubmittedName(trimmedName);
      setFormData({ name: "", email: "", subject: "", message: "", website: "" });
      setStatus("success");
    } catch {
      setServerError(
        `Network error while sending your message. Please try again or email ${RECIPIENT_EMAIL} directly.`
      );
      setStatus("error");
    } finally {
      submittingRef.current = false;
    }
  };

  const handleReset = () => {
    setStatus("idle");
    setServerError("");
    setErrors({});
    setLastSubmittedName("");
    setFormData({ name: "", email: "", subject: "", message: "", website: "" });
  };

  const copyEmail = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(RECIPIENT_EMAIL).catch(() => {});
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const buildMailtoUrl = () => {
    const cleanSubject = formData.subject.trim();
    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim();
    const cleanMessage = formData.message.trim();

    const bodyLines: string[] = [];
    if (cleanName) bodyLines.push(`Name: ${cleanName}`);
    if (cleanEmail) bodyLines.push(`Email: ${cleanEmail}`);
    if (bodyLines.length > 0 && cleanMessage) bodyLines.push("");
    if (cleanMessage) bodyLines.push(cleanMessage);

    const params = new URLSearchParams();
    if (cleanSubject) params.set("subject", cleanSubject);
    if (bodyLines.length > 0) params.set("body", bodyLines.join("\n"));

    // Encode spaces as %20 (RFC 6068) instead of '+' so all mail clients format properly
    const query = params.toString().replace(/\+/g, "%20");
    return `mailto:${RECIPIENT_EMAIL}${query ? `?${query}` : ""}`;
  };

  return (
    <div className="bg-white rounded-3xl p-7 sm:p-10 border border-[#E3DDD6] shadow-sm">
      <div className="mb-6">
        <h3 className="text-xl font-extrabold uppercase text-[#171717] tracking-tight mb-2">
          Send a Direct Message
        </h3>
        <p className="text-xs text-[#777777] leading-relaxed">
          Have a role, project, or question? Send me a message and it will be delivered directly to my inbox.
        </p>
      </div>

      {status === "success" ? (
        <div
          role="status"
          aria-live="polite"
          className="p-8 sm:p-10 rounded-2xl bg-[#F4FBF6] border border-green-200 text-center"
        >
          <div className="w-14 h-14 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h4 className="text-lg sm:text-xl font-extrabold text-[#171717] mb-2">
            Message Sent Successfully
          </h4>
          <p className="text-xs sm:text-sm text-[#555555] leading-relaxed mb-6 max-w-md mx-auto">
            Thank you for reaching out{lastSubmittedName ? `, ${lastSubmittedName}` : ""}. Your message has been delivered to{" "}
            <span className="font-semibold text-[#171717]">{RECIPIENT_EMAIL}</span>. I&apos;ll get back to you soon.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#171717] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#FF8500] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Send Another Message</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Hidden honeypot field for spam bots */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            />
          </div>

          {status === "error" && serverError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 space-y-2"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{serverError}</p>
              </div>
              <a
                href={buildMailtoUrl()}
                className="inline-flex items-center gap-1.5 font-bold text-[#171717] underline hover:text-[#FF8500] ml-6"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Open in your email app instead</span>
              </a>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="name"
                className="block text-xs font-bold uppercase tracking-wider text-[#444444] mb-1.5"
              >
                Your Name <span className="text-[#FF8500]">*</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={MAX_NAME_LENGTH}
                required
                placeholder="e.g. Sarah Jenkins"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: "" });
                }}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                className={`w-full px-4 py-3 rounded-xl bg-[#FAF8F6] border text-xs text-[#171717] placeholder-[#999999] focus:outline-none focus:ring-1 focus:ring-[#FF8500] transition-colors ${
                  errors.name ? "border-red-500 bg-red-50/20" : "border-[#E5DFD9]"
                }`}
              />
              {errors.name && (
                <p id="name-error" className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.name}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-bold uppercase tracking-wider text-[#444444] mb-1.5"
              >
                Email Address <span className="text-[#FF8500]">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={MAX_EMAIL_LENGTH}
                required
                placeholder="e.g. sarah@company.com"
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: "" });
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={`w-full px-4 py-3 rounded-xl bg-[#FAF8F6] border text-xs text-[#171717] placeholder-[#999999] focus:outline-none focus:ring-1 focus:ring-[#FF8500] transition-colors ${
                  errors.email ? "border-red-500 bg-red-50/20" : "border-[#E5DFD9]"
                }`}
              />
              {errors.email && (
                <p id="email-error" className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="subject"
              className="block text-xs font-bold uppercase tracking-wider text-[#444444] mb-1.5"
            >
              Subject / Topic <span className="text-[#FF8500]">*</span>
            </label>
            <input
              id="subject"
              name="subject"
              type="text"
              autoComplete="off"
              maxLength={MAX_SUBJECT_LENGTH}
              required
              placeholder="e.g. Web Development Opportunity / Project Discussion"
              value={formData.subject}
              onChange={(e) => {
                setFormData({ ...formData, subject: e.target.value });
                if (errors.subject) setErrors({ ...errors, subject: "" });
              }}
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={errors.subject ? "subject-error" : undefined}
              className={`w-full px-4 py-3 rounded-xl bg-[#FAF8F6] border text-xs text-[#171717] placeholder-[#999999] focus:outline-none focus:ring-1 focus:ring-[#FF8500] transition-colors ${
                errors.subject ? "border-red-500 bg-red-50/20" : "border-[#E5DFD9]"
              }`}
            />
            {errors.subject && (
              <p id="subject-error" className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.subject}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="message"
              className="block text-xs font-bold uppercase tracking-wider text-[#444444] mb-1.5"
            >
              Message <span className="text-[#FF8500]">*</span>
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              autoComplete="off"
              maxLength={MAX_MESSAGE_LENGTH}
              required
              placeholder="Tell me about your project scope, requirements, or role..."
              value={formData.message}
              onChange={(e) => {
                setFormData({ ...formData, message: e.target.value });
                if (errors.message) setErrors({ ...errors, message: "" });
              }}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "message-error" : undefined}
              className={`w-full px-4 py-3 rounded-xl bg-[#FAF8F6] border text-xs text-[#171717] placeholder-[#999999] focus:outline-none focus:ring-1 focus:ring-[#FF8500] transition-colors resize-none ${
                errors.message ? "border-red-500 bg-red-50/20" : "border-[#E5DFD9]"
              }`}
            />
            {errors.message && (
              <p id="message-error" className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{errors.message}</span>
              </p>
            )}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="submit"
              disabled={status === "submitting"}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#171717] text-white text-xs font-extrabold uppercase tracking-wider hover:bg-[#FF8500] transition-colors shadow-md flex items-center justify-center gap-2 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <span>Send Message</span>
                  <Send className="w-3.5 h-3.5" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={copyEmail}
              className="text-xs font-bold text-[#777777] hover:text-[#171717] flex items-center gap-1.5 max-w-full"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-3.5 h-3.5 text-green-600 shrink-0" />
                  <span className="text-green-600">Email Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#FF8500] shrink-0" />
                  <span className="truncate">Copy {RECIPIENT_EMAIL}</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
