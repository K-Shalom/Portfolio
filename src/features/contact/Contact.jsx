import { profile as defaultProfile } from "../../config/profile";
import { externalUrl } from "../../utils/urls.js";
import { useContactForm } from "./useContactForm";
import FormField from "../../components/ui/FormField";
export default function Contact({ profile = defaultProfile }) {
  const { values, state, change, submit } = useContactForm();
  return (
    <section id="contact" className="section-block contact-section wrap">
      <div className="contact-intro">
        <p className="eyebrow">LET’S MAKE SOMETHING USEFUL</p>
        <h2>
          Have an idea?
          <br />
          <em>Let’s talk.</em>
        </h2>
        <p>
          Open to collaborations, freelance projects, internships and a good
          conversation about technology.
        </p>
        <a className="contact-email" href={"mailto:" + profile.email}>
          {profile.email} <span aria-hidden="true">↗</span>
        </a>
        <div className="contact-socials">
          {[
            ["github", "GitHub"],
            ["linkedin", "LinkedIn"],
            ["instagram", "Instagram"],
            ["whatsapp", "WhatsApp"],
          ].filter(([key]) => externalUrl(profile[key])).map(([key, label]) => (
            <a key={key} href={profile[key]} target="_blank" rel="noreferrer">
              {label} ↗
            </a>
          ))}
        </div>
      </div>
      <form
        className="contact-form"
        onSubmit={submit}
        aria-label="Contact Shalom"
      >
        <div className="form-pair">
          <FormField
            label="Your name"
            name="name"
            value={values.name}
            onChange={change}
            autoComplete="name"
            required
            maxLength={120}
          />
          <FormField
            label="Email address"
            name="email"
            type="email"
            value={values.email}
            onChange={change}
            autoComplete="email"
            required
            maxLength={254}
          />
        </div>
        <FormField
          label="What’s on your mind?"
          name="subject"
          value={values.subject}
          onChange={change}
          required
          maxLength={200}
          placeholder="A project, an opportunity, a question…"
        />
        <FormField
          label="Your message"
          name="message"
          multiline
          rows={5}
          value={values.message}
          onChange={change}
          required
          maxLength={5000}
          placeholder="Tell me a little about it."
        />
        {state.error && (
          <p className="form-error" role="alert">
            {state.error}
          </p>
        )}
        {state.sent && (
          <p className="form-success" role="status">
            Your message was sent. Thanks for reaching out!
          </p>
        )}
        <button
          className="button button-primary"
          type="submit"
          disabled={state.pending}
        >
          {state.pending ? "Sending…" : "Send message ↗"}
        </button>
        <p className="form-note">
          Your details are used to reply to your message.
        </p>
      </form>
    </section>
  );
}
