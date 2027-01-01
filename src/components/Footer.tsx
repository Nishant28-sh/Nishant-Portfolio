import { ArrowUp, Github, Linkedin, Mail, Moon, Sun, Twitter } from 'lucide-react';
import { navLinks, profile } from '@/data/portfolio';
import { useTheme } from './ThemeProvider';

const Footer = () => {
  const { theme, toggleTheme } = useTheme();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  const socials = [
    { icon: Linkedin, href: profile.socials.linkedin, label: 'LinkedIn' },
    { icon: Github, href: profile.socials.github, label: 'GitHub' },
    { icon: Twitter, href: profile.socials.twitter, label: 'X (Twitter)' },
    { icon: Mail, href: `mailto:${profile.email}`, label: 'Email' },
  ];

  return (
    <footer
      className="relative border-t border-[var(--surface-border)] backdrop-blur-sm transition-colors duration-300"
      style={{ backgroundColor: 'var(--surface-header)' }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[var(--surface-border)]">
          {/* Brand */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold font-display"
                style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
              >
                N
              </span>
              <span className="font-display text-lg font-bold text-ink">
                {profile.name}
              </span>
            </div>
            <p className="text-sm text-ink-muted max-w-sm leading-relaxed">
              Full Stack Software Engineer crafting scalable APIs, real-time systems,
              secure auth architectures, and Dockerized cloud deployments.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-faint mb-4">
              Sections
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    className="text-ink-muted hover:text-[var(--brand-text)] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Socials */}
          <div className="md:col-span-3 md:text-right">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-faint mb-4">
              Connect
            </h3>
            <div className="flex md:justify-end gap-2.5">
              {socials.map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target={s.href.startsWith('http') ? '_blank' : undefined}
                    rel={s.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    aria-label={s.label}
                    title={s.label}
                    className="theme-chip w-10 h-10 rounded-full flex items-center justify-center hover:text-[var(--brand-text)]"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-xs font-mono text-ink-faint">
            <span>
              © {currentYear} {profile.name}
            </span>
            <span>·</span>
            <span>Crafted with React, TypeScript &amp; Vite</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="theme-chip inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" style={{ color: 'var(--brand-text)' }} />
                  Light
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" style={{ color: 'var(--brand-text)' }} />
                  Dark
                </>
              )}
            </button>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="theme-chip inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono"
            >
              Top
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
