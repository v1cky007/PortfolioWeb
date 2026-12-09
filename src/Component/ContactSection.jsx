import React, { useRef, useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone, Send, AlertTriangle } from "lucide-react";
import emailjs from "@emailjs/browser";

import "./ContactSection.css";

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const EMAIL = "v1gneashm007@gmail.com";

// Spam protection (no CAPTCHA needed for a personal site):
//  - a hidden "website" field that people never see but bots fill in
//  - submissions faster than MIN_FILL_MS after the form appears are ignored
//  - EmailJS blocks headless browsers and allows one send per minute
const MIN_FILL_MS = 3000;
const MIN_MESSAGE_LENGTH = 10;

export const ContactSection = () => {
  const [status, setStatus] = useState({ type: "idle", text: "" }); // idle | sending | success | error
  const formShownAt = useRef(0);

  const noteFormShown = () => {
    if (!formShownAt.current) formShownAt.current = Date.now();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("user_name") || "").trim();
    const email = String(data.get("user_email") || "").trim();
    const message = String(data.get("message") || "").trim();

    // Bots: pretend it worked, send nothing
    const tooFast = formShownAt.current && Date.now() - formShownAt.current < MIN_FILL_MS;
    if (data.get("website") || tooFast) {
      form.reset();
      setStatus({ type: "success", text: "Thanks! Your message was sent." });
      return;
    }

    if (message.length < MIN_MESSAGE_LENGTH) {
      setStatus({ type: "error", text: `Please write a little more (at least ${MIN_MESSAGE_LENGTH} characters).` });
      return;
    }

    if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
      setStatus({ type: "error", text: `The contact form isn't set up right now. Please email me at ${EMAIL}.` });
      return;
    }

    setStatus({ type: "sending", text: "" });
    try {
      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        { user_name: name, user_email: email, message },
        {
          publicKey: PUBLIC_KEY,
          blockHeadless: true,
          limitRate: { id: "contact-form", throttle: 60_000 },
        }
      );
      form.reset();
      setStatus({ type: "success", text: "Thanks! Your message was sent. I'll get back to you soon." });
    } catch (error) {
      const rateLimited = error?.status === 429 || /limit/i.test(String(error?.text || error?.message || ""));
      setStatus({
        type: "error",
        text: rateLimited
          ? "You just sent a message. Please wait a minute before sending another."
          : `Sorry, the message couldn't be sent. Please try again, or email me at ${EMAIL}.`,
      });
    }
  };

  const isSending = status.type === "sending";

  return (
    <section id="contact" className="contact-section">
      <div className="contact-container">
        <h2 className="contact-heading">
          Get In <span>Touch</span>
        </h2>
        <p className="contact-subtext">
          Have a project in mind or want to collaborate? Feel free to reach out.
          I'm always open to discussing new opportunities.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Left: Contact Info */}
          <div className="contact-info">
            <h3>Contact Information</h3>

            <div className="contact-info-item">
              <div className="contact-icon-box">
                <Mail className="h-6 w-6" />
              </div>
              <div>
                <div className="contact-info-label">Email</div>
                <div className="contact-info-value">
                  <a href="mailto:v1gneashm007@gmail.com">v1gneashm007@gmail.com</a>
                </div>
              </div>
            </div>

            <div className="contact-info-item">
              <div className="contact-icon-box">
                <Phone className="h-6 w-6" />
              </div>
              <div>
                <div className="contact-info-label">Phone</div>
                <div className="contact-info-value">
                  <a href="tel:+917907957232">+91 79079 57232</a>
                </div>
              </div>
            </div>

            <div className="contact-info-item">
              <div className="contact-icon-box">
                <MapPin className="h-6 w-6" />
              </div>
              <div>
                <div className="contact-info-label">Location</div>
                <div className="contact-info-value">
                  <a>Coimbatore, Tamil Nadu, India</a>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="contact-form-container">
            <h3>Send a Message</h3>

            <form
              className="contact-form"
              onSubmit={handleSubmit}
              onFocus={noteFormShown}
              onPointerEnter={noteFormShown}
            >
              {/* Spam trap: hidden from people and screen readers; bots fill it in */}
              <div
                aria-hidden="true"
                style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}
              >
                <label htmlFor="website">Website</label>
                <input type="text" id="website" name="website" tabIndex={-1} autoComplete="off" />
              </div>

              <div>
                <label htmlFor="name">Your Name</label>
                <input
                  type="text"
                  id="name"
                  name="user_name"
                  autoComplete="name"
                  required
                  placeholder="M. Vigneash"
                  maxLength={100}
                />
              </div>

              <div>
                <label htmlFor="email">Your Email</label>
                <input
                  type="email"
                  id="email"
                  name="user_email"
                  autoComplete="email"
                  required
                  placeholder="vigneash@example.com"
                  maxLength={254}
                />
              </div>

              <div>
                <label htmlFor="message">Your Message</label>
                <textarea
                  id="message"
                  name="message"
                  required
                  placeholder="Hello, I'd like to discuss..."
                  minLength={MIN_MESSAGE_LENGTH}
                  maxLength={1000}
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="contact-submit-button"
              >
                {isSending ? "Sending..." : "Send Message"} <Send size={16} aria-hidden="true" />
              </button>

              {/* Result message, announced to screen readers */}
              <div aria-live="polite" role="status" className="min-h-[1.5rem]">
                {(status.type === "success" || status.type === "error") && (
                  <p
                    className={`flex items-start gap-2 text-sm rounded-lg px-3 py-2 border ${
                      status.type === "success"
                        ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                        : "text-red-400 bg-red-500/10 border-red-500/20"
                    }`}
                  >
                    {status.type === "success" ? (
                      <CheckCircle2 size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <AlertTriangle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    {status.text}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>


    </section>
  );
};
