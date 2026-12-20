"use client";
import { useId, useState } from "react";
import emailjs from "@emailjs/browser";
import { SERVICE_OPTIONS } from "@/lib/domains";

/**
 * Inquiry form shared by the homepage and every /services/[slug] page.
 * `defaultService` pre-selects the "Service Interested In" dropdown (must be
 * one of SERVICE_OPTIONS) so domain pages arrive with their own domain chosen.
 */
export default function ContactForm({
  defaultService = "",
  messagePlaceholder = "Tell us about your business, goals, and what you want to improve…",
}: {
  defaultService?: string;
  messagePlaceholder?: string;
}) {
  const uid = useId();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: SERVICE_OPTIONS.includes(defaultService) ? defaultService : "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");

  const set = (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((p) => ({ ...p, [key]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      await emailjs.send(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
        {
          from_name: form.name,
          reply_to: form.email,
          phone: form.phone,
          service: form.service,
          message: form.message,
        },
        { publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY! }
      );
      setStatus("ok");
    } catch (err) {
      console.error("EmailJS error:", err);
      setStatus("err");
    }
  }

  return (
    <form className="contact-us__form" onSubmit={handleSubmit}>
      <div className="contact-us__row">
        <div className="contact-us__field">
          <label htmlFor={`${uid}-name`}>Full Name <span>*</span></label>
          <div className="contact-us__input-wrap">
            <i className="fa-solid fa-user" aria-hidden="true"></i>
            <input id={`${uid}-name`} type="text" autoComplete="name" placeholder="John Smith" required value={form.name} onChange={set("name")} />
          </div>
        </div>
        <div className="contact-us__field">
          <label htmlFor={`${uid}-email`}>Email Address <span>*</span></label>
          <div className="contact-us__input-wrap">
            <i className="fa-solid fa-envelope" aria-hidden="true"></i>
            <input id={`${uid}-email`} type="email" autoComplete="email" placeholder="john@company.com" required value={form.email} onChange={set("email")} />
          </div>
        </div>
      </div>
      <div className="contact-us__row">
        <div className="contact-us__field">
          <label htmlFor={`${uid}-phone`}>Phone / WhatsApp</label>
          <div className="contact-us__input-wrap">
            <i className="fa-solid fa-phone" aria-hidden="true"></i>
            <input id={`${uid}-phone`} type="tel" autoComplete="tel" placeholder="+1 (234) 567-890" value={form.phone} onChange={set("phone")} />
          </div>
        </div>
        <div className="contact-us__field">
          <label htmlFor={`${uid}-service`}>Service Interested In</label>
          <div className="contact-us__input-wrap contact-us__input-wrap--select">
            <i className="fa-solid fa-briefcase" aria-hidden="true"></i>
            <select id={`${uid}-service`} value={form.service} onChange={set("service")}>
              <option value="">Select a service…</option>
              {SERVICE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <div className="contact-us__field">
        <label htmlFor={`${uid}-message`}>Your Message <span>*</span></label>
        <div className="contact-us__input-wrap contact-us__input-wrap--textarea">
          <i className="fa-solid fa-comment-dots" aria-hidden="true"></i>
          <textarea id={`${uid}-message`} rows={5} placeholder={messagePlaceholder} required value={form.message} onChange={set("message")}></textarea>
        </div>
      </div>
      <button type="submit" className="contact-us__submit" disabled={status === "sending"}>
        <span className="contact-us__submit-text">{status === "sending" ? "Sending…" : "Send Message"}</span>
        <i className="fa-solid fa-paper-plane" aria-hidden="true"></i>
      </button>
      <div aria-live="polite">
        {status === "ok" && <div className="contact-us__feedback" style={{ color: "var(--success)" }}>Message sent! We&apos;ll be in touch within 24 hours.</div>}
        {status === "err" && <div className="contact-us__feedback" style={{ color: "var(--error)" }}>Something went wrong. Please try again, or message us on WhatsApp.</div>}
      </div>
    </form>
  );
}
