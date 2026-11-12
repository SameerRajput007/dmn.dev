import { useState } from "react";
import { profile } from "../content/portfolio.js";

export default function ContactForm() {
  const [status, setStatus] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const replyAddress = String(form.get("email") || "").trim();
    const message = String(form.get("message") || "").trim();

    if (!name || !replyAddress || !message) {
      setStatus("Please complete each field before continuing.");
      return;
    }

    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}\nReply to: ${replyAddress}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setStatus("Your email app should open with the message ready. dmn.dev does not send or store form entries.");
    event.currentTarget.reset();
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="contact-form__row">
        <label>
          <span>Your name</span>
          <input name="name" autoComplete="name" maxLength={100} required />
        </label>
        <label>
          <span>Your email</span>
          <input name="email" type="email" autoComplete="email" maxLength={160} required />
        </label>
      </div>
      <label>
        <span>What would you like to talk about?</span>
        <textarea name="message" rows={4} maxLength={4000} required />
      </label>
      <div className="contact-form__actions">
        <button className="button button--bright" type="submit">
          Prepare an email <span aria-hidden="true" className="arrow">↗</span>
        </button>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
      </div>
      <p className="contact-form__status" role="status" aria-live="polite">{status}</p>
      <p className="contact-form__privacy">Your message stays in your email app. This site does not collect or store it.</p>
    </form>
  );
}
