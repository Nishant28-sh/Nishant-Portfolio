import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Moon,
  Sun,
} from 'lucide-react';
import {
  achievements,
  certifications,
  experiences,
  profile,
  projects,
  skillCategories,
} from '@/data/portfolio';
import { useTheme } from '@/components/ThemeProvider';
import PageBackground from '@/components/PageBackground';

const Resume = () => {
  const { theme, toggleTheme } = useTheme();
  const [view, setView] = useState<'pdf' | 'web'>('pdf');

  const resumeProjects = projects.filter((p) =>
    ['ideas-4', 'enclave-portal', 'tradetogether', 'intellithon-26'].includes(p.id)
  );

  return (
    <div className="relative min-h-screen bg-canvas text-ink transition-colors duration-300">
      <PageBackground />

      <div className="relative z-10 max-w-5xl mx-auto pl-4 pr-14 sm:pl-6 sm:pr-20 pt-8 pb-20">
        {/* Top Action Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--surface-border)] print:hidden">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="theme-chip inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-mono"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Portfolio
            </Link>
            <div className="hidden sm:block">
              <p className="font-display text-sm font-semibold text-ink">{profile.name}</p>
              <p className="font-mono text-[10px] text-ink-faint uppercase tracking-widest">
                Curriculum Vitae · 2027
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* PDF / Web toggle */}
            <div
              role="group"
              aria-label="Resume view mode"
              className="inline-flex items-center rounded-full border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-0.5"
            >
              <button
                type="button"
                onClick={() => setView('pdf')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  view === 'pdf' ? '' : 'text-ink-muted hover:text-ink'
                }`}
                style={
                  view === 'pdf'
                    ? { backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }
                    : undefined
                }
              >
                <FileText className="w-3.5 h-3.5" />
                PDF
              </button>
              <button
                type="button"
                onClick={() => setView('web')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  view === 'web' ? '' : 'text-ink-muted hover:text-ink'
                }`}
                style={
                  view === 'web'
                    ? { backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }
                    : undefined
                }
              >
                <Globe className="w-3.5 h-3.5" />
                Web View
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="theme-chip w-9 h-9 rounded-full flex items-center justify-center"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="theme-chip inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open PDF</span>
            </a>

            <a
              href={profile.resumeUrl}
              download="Nishant_Sharma_Software_Developer_Resume.pdf"
              className="btn-brand inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </a>
          </div>
        </header>

        {/* Page Title */}
        <div className="pt-8 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 print:hidden">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted mb-2">
              Resume · Updated 2027
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-ink">
              {profile.name}{' '}
              <span
                className="font-serif italic font-normal"
                style={{ color: 'var(--brand-text)' }}
              >
                CV.
              </span>
            </h1>
          </div>
          <p className="text-xs font-mono text-ink-faint">
            Having trouble viewing the PDF inline on mobile? Switch to{' '}
            <button
              type="button"
              onClick={() => setView('web')}
              className="underline hover:text-[var(--brand-text)]"
            >
              Web View
            </button>{' '}
            or tap Download.
          </p>
        </div>

        {/* Content */}
        {view === 'pdf' ? (
          <div className="bento-card overflow-hidden">
            <object
              data={`${profile.resumeUrl}#view=FitH`}
              type="application/pdf"
              aria-label="Nishant Sharma Resume PDF"
              className="w-full h-[78vh] min-h-[600px] bg-white"
            >
              {/* Fallback for mobile browsers that do not render embedded PDFs */}
              <div className="p-10 sm:p-16 text-center space-y-5 bg-[var(--surface-card-solid)] text-ink">
                <FileText
                  className="w-10 h-10 mx-auto"
                  style={{ color: 'var(--brand-text)' }}
                />
                <h2 className="font-display text-xl font-semibold">
                  Inline PDF preview isn&apos;t supported on this browser
                </h2>
                <p className="text-sm text-ink-muted max-w-md mx-auto">
                  Switch to the interactive Web View for instant reading, or download the
                  PDF directly.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setView('web')}
                    className="btn-brand inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold"
                  >
                    <Globe className="w-4 h-4" />
                    Open Web View
                  </button>
                  <a
                    href={profile.resumeUrl}
                    download="Nishant_Sharma_Software_Developer_Resume.pdf"
                    className="theme-chip inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </a>
                </div>
              </div>
            </object>
          </div>
        ) : (
          /* Clean Interactive Web Resume */
          <article className="bento-card p-6 sm:p-10 space-y-8">
            <div className="border-b border-[var(--surface-border)] pb-6 space-y-2">
              <h2 className="font-display text-3xl font-bold text-ink">{profile.name}</h2>
              <p className="font-medium" style={{ color: 'var(--brand-text)' }}>
                {profile.role}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono text-ink-muted pt-1">
                <a href={profile.phoneHref} className="hover:text-ink">
                  {profile.phone}
                </a>
                <a href={`mailto:${profile.email}`} className="hover:text-ink">
                  {profile.email}
                </a>
                <a
                  href={profile.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink"
                >
                  LinkedIn
                </a>
                <a
                  href={profile.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink"
                >
                  GitHub
                </a>
              </div>
            </div>

            {/* Summary */}
            <section className="space-y-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
                Summary
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Software Developer with hands-on experience developing and deploying full-stack
                applications using Java, JavaScript, React.js, Node.js, Express.js, and MongoDB.
                Skilled in REST API development, database integration, authentication, RBAC,
                real-time communication, application security, and cloud deployment. Built a
                university exhibition platform serving 4,000+ users. Seeking an entry-level
                Software Development Engineer role.
              </p>
            </section>

            {/* Experience */}
            <section className="space-y-4">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
                Experience
              </h3>
              <div className="space-y-4 divide-y divide-[var(--surface-border)]">
                {experiences.map((exp) => (
                  <div key={`${exp.company}-${exp.date}`} className="pt-4 first:pt-0 space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-display font-semibold text-ink">
                        {exp.title} — <span style={{ color: 'var(--brand-text)' }}>{exp.company}</span>
                      </p>
                      <span className="font-mono text-xs text-ink-faint">{exp.date}</span>
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-ink-muted">
                      {exp.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Projects */}
            <section className="space-y-4">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
                Selected Projects
              </h3>
              <div className="space-y-5 divide-y divide-[var(--surface-border)]">
                {resumeProjects.map((p) => (
                  <div key={p.id} className="pt-5 first:pt-0 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-display font-semibold text-ink">
                        {p.title}{' '}
                        <span className="text-ink-muted font-normal">— {p.subtitle}</span>
                      </p>
                      <div className="flex items-center gap-3 text-xs font-mono">
                        {p.live && (
                          <a
                            href={p.live}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 hover:underline"
                            style={{ color: 'var(--brand-text)' }}
                          >
                            Live
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        )}
                        {p.github && (
                          <a
                            href={p.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-ink-muted hover:text-ink"
                          >
                            GitHub
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                    <p className="font-mono text-[11px] text-ink-faint">
                      {p.tech.join(', ')}
                    </p>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-ink-muted">
                      {p.features.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Skills */}
            <section className="space-y-3">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
                Technical Skills
              </h3>
              <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                {skillCategories.map((cat) => (
                  <p key={cat.id} className="text-ink-muted">
                    <span className="font-semibold text-ink">{cat.title}:</span>{' '}
                    {cat.items.map((i) => i.name).join(', ')}
                  </p>
                ))}
              </div>
            </section>

            {/* Education */}
            <section className="space-y-1">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
                Education
              </h3>
              <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1">
                <p className="font-display font-semibold text-ink">{profile.degree}</p>
                <span className="font-mono text-xs text-ink-faint">2023 – 2027</span>
              </div>
              <p className="text-sm text-ink-muted">{profile.university}</p>
            </section>

            {/* Achievements & Certs */}
            <section className="space-y-2">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
                Achievements &amp; Certifications
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-ink-muted">
                {achievements.map((a) => (
                  <li key={a.title}>
                    <span className="font-medium text-ink">{a.title}:</span> {a.desc}
                  </li>
                ))}
                <li>
                  <span className="font-medium text-ink">Certifications:</span>{' '}
                  {certifications.map((c) => `${c.title} (${c.issuer})`).join(' · ')}
                </li>
              </ul>
            </section>
          </article>
        )}
      </div>
    </div>
  );
};

export default Resume;
