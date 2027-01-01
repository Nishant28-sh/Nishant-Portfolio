import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { profile } from '@/data/portfolio';
import { Magnetic, ScrollRule, STUDIO_EASE } from './MotionPrimitives';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, value: string, label: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    toast.success(`${label} copied to clipboard`);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }

    const mailtoLink = `mailto:${profile.email}?subject=${encodeURIComponent(
      formData.subject || `Portfolio Inquiry from ${formData.name}`
    )}&body=${encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
    )}`;

    window.location.href = mailtoLink;
    toast.success('Opening your email client…');
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  const directLinks = [
    { label: 'LinkedIn', href: profile.socials.linkedin },
    { label: 'GitHub', href: profile.socials.github },
    { label: 'X (Twitter)', href: profile.socials.twitter },
  ];

  return (
    <section id="contact" className="py-24 sm:py-32 px-4 sm:px-6 scroll-mt-24">
      <div className="max-w-6xl mx-auto">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted mb-6">
          (06) — Contact
        </p>
        <ScrollRule className="mb-12" />

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left — Big Editorial Callout */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, ease: STUDIO_EASE }}
            className="lg:col-span-6 space-y-8"
          >
            <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-medium leading-[1.06] tracking-[-0.035em] text-ink">
              Let&apos;s build something{' '}
              <span
                className="font-serif italic font-normal"
                style={{ color: 'var(--brand-text)' }}
              >
                worth shipping.
              </span>
            </h2>

            <p className="text-base text-ink-muted leading-relaxed max-w-md">
              Open to entry-level SDE &amp; full-stack engineering roles, internships,
              and thoughtful freelance collaborations.
            </p>

            {/* Hairline Direct Info */}
            <div className="divide-y divide-[var(--surface-border)] border-t border-b border-[var(--surface-border)]">
              <div className="flex items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-ink-faint">
                    Email
                  </p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-sm sm:text-base font-medium text-ink hover:text-[var(--brand-text)] transition-colors"
                  >
                    {profile.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('email', profile.email, 'Email')}
                  aria-label="Copy email address"
                  className="theme-chip w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                >
                  {copiedKey === 'email' ? (
                    <Check className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-ink-faint">
                    Phone
                  </p>
                  <a
                    href={profile.phoneHref}
                    className="text-sm sm:text-base font-medium text-ink hover:text-[var(--brand-text)] transition-colors"
                  >
                    {profile.phone}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('phone', profile.phone, 'Phone number')}
                  aria-label="Copy phone number"
                  className="theme-chip w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                >
                  {copiedKey === 'phone' ? (
                    <Check className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
                {directLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1 text-sm text-ink-secondary hover:text-[var(--brand-text)] transition-colors"
                  >
                    {link.label}
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right — Studio Underline Form */}
          <motion.form
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, delay: 0.1, ease: STUDIO_EASE }}
            onSubmit={handleSubmit}
            className="lg:col-span-6 space-y-6"
          >
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint mb-2"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  placeholder="Jane Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-transparent border-0 border-b border-[var(--surface-border-strong)] focus:border-[var(--brand)] py-3 text-sm text-ink placeholder:text-ink-faint focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint mb-2"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  placeholder="jane@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-transparent border-0 border-b border-[var(--surface-border-strong)] focus:border-[var(--brand)] py-3 text-sm text-ink placeholder:text-ink-faint focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint mb-2"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                placeholder="Software Engineering Opportunity"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full bg-transparent border-0 border-b border-[var(--surface-border-strong)] focus:border-[var(--brand)] py-3 text-sm text-ink placeholder:text-ink-faint focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint mb-2"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                required
                rows={4}
                placeholder="Share a quick overview of the role, project, or timeline..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full bg-transparent border-0 border-b border-[var(--surface-border-strong)] focus:border-[var(--brand)] py-3 text-sm text-ink placeholder:text-ink-faint focus:outline-none transition-colors resize-none"
              />
            </div>

            <div className="pt-2">
              <Magnetic strength={0.18}>
                <button
                  type="submit"
                  className="btn-brand inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full text-sm font-semibold"
                >
                  Send Message
                  <Send className="w-4 h-4" />
                </button>
              </Magnetic>
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
