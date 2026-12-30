"use client";

import React, { useState } from "react";
import { Send, AlertCircle, Copy, Check, CheckCircle2, Mail, RotateCcw, Loader2 } from "lucide-react";

type Status = "idle" | "submitting" | "success" | "error";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "", // Honeypot spam trap (hidden from real users)
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const name = formData.name.trim();
    const email = formData.email.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (!name || name.length < 2) {
      newErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (!email) {
      newErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      newErrors.email = "Please enter a valid email address.";
    }
    if (!subject || subject.length < 2) {
      newErrors.subject = "Please enter a subject.";
    }
    if (!message || message.length < 10) {
      newErrors.message = "Please enter a message (at least 10 characters).";
    }
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          setErrors(data.fieldErrors);
        }
        setServerError(
          data.error ||
            "Unable to send your message right now. Please email tabassum.aktar24@gmail.com directly."
        );
        setStatus("error");
        return;
      }

      setStatus("success");
    } catch {
      setServerError(
        "Network error while sending your message. Please try again or email tabassum.aktar24@gmail.com directly."
      );
      setStatus("error");
    }
  };

  const handleReset = () => {
    setStatus("idle");
    setServerError("");
    setErrors({});
    setFormData({ name: "", email: "", subject: "", message: "", website: "" });
  };

  const copyEmail = () => {
    navigator.clipboard.writeText("tabassum.aktar24@gmail.com");
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const mailtoFallback = `mailto:tabassum.aktar24@gmail.com?subject=${encodeURIComponent(
    formData.subject.trim() || "Portfolio Inquiry"
  )}&body=${encodeURIComponent(
    `Name: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\n\n${formData.message.trim()}`
  )}`;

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
        <div className="p-8 sm:p-10 rounded-2xl bg-[#F4FBF6] border border-green-200 text-center">
          <div className="w-14 h-14 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h4 className="text-lg sm:text-xl font-extrabold text-[#171717] mb-2">
            Message Sent Successfully
          </h4>
          <p className="text-xs sm:text-sm text-[#555555] leading-relaxed mb-6 max-w-md mx-auto">
            Thank you for reaching out, {formData.name}. Your message has been sent to{" "}
            <span className="font-semibold text-[#171717]">tabassum.aktar24@gmail.com</span>. I&apos;ll get back to you soon.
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
                href={mailtoFallback}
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
                placeholder="e.g. Sarah Jenkins"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: "" });
                }}
                aria-invalid={Boolean(errors.name)}
                className={`w-full px-4 py-3 rounded-xl bg-[#FAF8F6] border text-xs text-[#171717] placeholder-[#999999] focus:outline-none focus:ring-1 focus:ring-[#FF8500] transition-colors ${
                  errors.name ? "border-red-500 bg-red-50/20" : "border-[#E5DFD9]"
                }`}
              />
              {errors.name && (
                <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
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
                placeholder="e.g. sarah@company.com"
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: "" });
                }}
                aria-invalid={Boolean(errors.email)}
                className={`w-full px-4 py-3 rounded-xl bg-[#FAF8F6] border text-xs text-[#171717] placeholder-[#999999] focus:outline-none focus:ring-1 focus:ring-[#FF8500] transition-colors ${
                  errors.email ? "border-red-500 bg-red-50/20" : "border-[#E5DFD9]"
                }`}
              />
              {errors.email && (
                <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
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
              placeholder="e.g. Web Development Opportunity / Project Discussion"
              value={formData.subject}
              onChange={(e) => {
                setFormData({ ...formData, subject: e.target.value });
                if (errors.subject) setErrors({ ...errors, subject: "" });
              }}
              aria-invalid={Boolean(errors.subject)}
              className={`w-full px-4 py-3 rounded-xl bg-[#FAF8F6] border text-xs text-[#171717] placeholder-[#999999] focus:outline-none focus:ring-1 focus:ring-[#FF8500] transition-colors ${
                errors.subject ? "border-red-500 bg-red-50/20" : "border-[#E5DFD9]"
              }`}
            />
            {errors.subject && (
              <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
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
              placeholder="Tell me about your project scope, requirements, or role..."
              value={formData.message}
              onChange={(e) => {
                setFormData({ ...formData, message: e.target.value });
                if (errors.message) setErrors({ ...errors, message: "" });
              }}
              aria-invalid={Boolean(errors.message)}
              className={`w-full px-4 py-3 rounded-xl bg-[#FAF8F6] border text-xs text-[#171717] placeholder-[#999999] focus:outline-none focus:ring-1 focus:ring-[#FF8500] transition-colors resize-none ${
                errors.message ? "border-red-500 bg-red-50/20" : "border-[#E5DFD9]"
              }`}
            />
            {errors.message && (
              <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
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
                  <span className="truncate">Copy tabassum.aktar24@gmail.com</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
