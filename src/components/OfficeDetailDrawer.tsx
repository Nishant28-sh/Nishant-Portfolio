import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Copy,
  FileText,
  FolderGit2,
  Github,
  Mail,
  Phone,
  Star,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  achievements,
  certifications,
  experiences,
  profile,
  projects,
  skillCategories,
} from '@/data/portfolio';

export type OfficePanel =
  | 'about'
  | 'projects'
  | 'skills'
  | 'experience'
  | 'contact'
  | null;

interface OfficeDetailDrawerProps {
  panel: OfficePanel;
  onClose: () => void;
  onSwitchPanel: (panel: OfficePanel) => void;
}

const tabs: { id: Exclude<OfficePanel, null>; label: string; icon: typeof User }[] = [
  { id: 'about', label: 'About', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'contact', label: 'Contact', icon: Mail },
];

const OfficeDetailDrawer = ({
  panel,
  onClose,
  onSwitchPanel,
}: OfficeDetailDrawerProps) => {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (key: string, value: string, label: string) => {
    navigator.clipboard?.writeText(value);
    setCopied(key);
    toast.success(`${label} copied`);
    window.setTimeout(() => setCopied(null), 1600);
  };

  return (
    <AnimatePresence>
      {panel && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center sm:justify-end p-0 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Nishant Sharma Portfolio Details"
        >
          <motion.aside
            initial={{ x: 60, y: 40, opacity: 0 }}
            animate={{ x: 0, y: 0, opacity: 1 }}
            exit={{ x: 60, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-xl max-h-[86vh] sm:max-h-[92vh] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border border-[var(--surface-border-strong)] shadow-2xl"
            style={{ backgroundColor: 'var(--surface-card-solid)' }}
          >
            {/* Mobile sheet handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-0.5" aria-hidden="true">
              <div className="w-10 h-1 rounded-full bg-[var(--surface-border-strong)]" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 sm:py-4 border-b border-[var(--surface-border)]">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={profile.avatarWebp}
                  alt={profile.name}
                  className="w-10 h-10 rounded-full object-cover object-top border border-[var(--brand-border)]"
                />
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold text-ink truncate">
                    {profile.name}
                  </h2>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted truncate">
                    Reception Desk · Official Dossier
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="theme-chip w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Section Tabs */}
            <div className="flex items-center gap-1 px-4 py-2.5 border-b border-[var(--surface-border)] overflow-x-auto scrollbar-hide">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = panel === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSwitchPanel(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                      active ? '' : 'text-ink-muted hover:text-ink'
                    }`}
                    style={
                      active
                        ? { backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }
                        : undefined
                    }
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 scrollbar-hide">
              {panel === 'about' && (
                <div className="space-y-5">
                  <div className="space-y-2.5">
                    <p
                      className="font-mono text-[11px] uppercase tracking-[0.2em]"
                      style={{ color: 'var(--brand-text)' }}
                    >
                      Welcome Note
                    </p>
                    <h3 className="font-display text-2xl font-medium text-ink leading-tight">
                      Full-stack systems built to{' '}
                      <span className="font-serif italic" style={{ color: 'var(--brand-text)' }}>
                        scale &amp; feel effortless.
                      </span>
                    </h3>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      I&apos;m <strong className="text-ink">{profile.name}</strong>, a
                      final-year <strong className="text-ink">{profile.degree}</strong> student
                      at <strong className="text-ink">{profile.university}</strong>. I build
                      scalable full-stack web apps with Java, JavaScript, TypeScript, React.js,
                      Node.js, Express.js, and MongoDB.
                    </p>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      Highlights include <strong className="text-ink">IDEAS 4.0</strong> (a
                      university exhibition platform serving 4,000+ users with Bayesian
                      leaderboard ranking) and{' '}
                      <strong className="text-ink">Enclave Portal</strong> (RBAC, JWT/Zod
                      security, rate limiting, Groq AI assistant &amp; Docker).
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { val: '4,000+', lbl: 'IDEAS Users' },
                      { val: '500+', lbl: 'Residents' },
                      { val: '90+', lbl: 'Lighthouse' },
                    ].map((s) => (
                      <div
                        key={s.lbl}
                        className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-3 text-center"
                      >
                        <p className="font-display text-lg font-bold text-ink">{s.val}</p>
                        <p className="font-mono text-[10px] text-ink-faint">{s.lbl}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      to="/resume"
                      className="btn-brand inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Open Resume Page
                    </Link>
                    <button
                      type="button"
                      onClick={() => onSwitchPanel('projects')}
                      className="theme-chip inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium"
                    >
                      Browse Projects →
                    </button>
                  </div>
                </div>
              )}

              {panel === 'projects' && (
                <div className="space-y-4">
                  {projects.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className="font-mono text-[10px]"
                              style={{ color: 'var(--brand-text)' }}
                            >
                              {p.index}
                            </span>
                            <h3 className="font-display font-semibold text-ink">{p.title}</h3>
                            {p.flagship && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[9px] font-bold uppercase"
                                style={{
                                  backgroundColor: 'var(--brand)',
                                  color: 'var(--brand-ink)',
                                }}
                              >
                                <Star className="w-2.5 h-2.5 fill-current" />
                                Flagship
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-ink-muted mt-0.5">{p.subtitle}</p>
                        </div>
                        <span className="font-mono text-[10px] text-ink-faint">{p.year}</span>
                      </div>

                      <p className="text-xs text-ink-secondary leading-relaxed">
                        {p.description}
                      </p>

                      <div className="flex flex-wrap gap-1">
                        {p.tech.map((t) => (
                          <span
                            key={t}
                            className="theme-chip px-2 py-0.5 rounded-full font-mono text-[10px]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {p.live && (
                          <a
                            href={p.live}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-brand-soft inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold"
                          >
                            Live Demo
                            <ArrowUpRight className="w-3 h-3" />
                          </a>
                        )}
                        {p.github && (
                          <a
                            href={p.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="theme-chip inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium"
                          >
                            <Github className="w-3 h-3" />
                            GitHub
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {panel === 'skills' && (
                <div className="space-y-3.5">
                  {skillCategories.map((cat) => (
                    <div
                      key={cat.id}
                      className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-sm font-semibold text-ink">
                          {cat.title}
                        </h3>
                        <span className="font-mono text-[10px] text-ink-faint">
                          {cat.number}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {cat.items.map((item) => (
                          <span
                            key={`${cat.id}-${item.name}`}
                            className="theme-chip px-2.5 py-1 rounded-md text-xs"
                          >
                            {item.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {panel === 'experience' && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-faint">
                      Experience
                    </h3>
                    {experiences.map((exp) => (
                      <div
                        key={`${exp.company}-${exp.date}`}
                        className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-4 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="font-display text-sm font-semibold text-ink">
                            {exp.title}
                          </p>
                          <span className="font-mono text-[10px] text-ink-faint">
                            {exp.date}
                          </span>
                        </div>
                        <p className="text-xs font-medium" style={{ color: 'var(--brand-text)' }}>
                          {exp.company}
                        </p>
                        <p className="text-xs text-ink-muted leading-relaxed">
                          {exp.points.join(' ')}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-faint flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" style={{ color: 'var(--brand-text)' }} />
                      Achievements &amp; Certifications
                    </h3>
                    {achievements.map((a) => (
                      <div
                        key={a.title}
                        className="border-b border-[var(--surface-border)] pb-2.5 last:border-b-0"
                      >
                        <div className="flex justify-between gap-2">
                          <p className="text-sm font-medium text-ink">{a.title}</p>
                          <span className="font-mono text-[10px] text-ink-faint">{a.year}</span>
                        </div>
                        <p className="text-xs text-ink-muted">{a.desc}</p>
                      </div>
                    ))}
                    <p className="text-xs text-ink-faint pt-1">
                      <strong className="text-ink-secondary">Certs:</strong>{' '}
                      {certifications.map((c) => `${c.title} (${c.issuer})`).join(' · ')}
                    </p>
                  </div>
                </div>
              )}

              {panel === 'contact' && (
                <div className="space-y-4">
                  <p className="text-sm text-ink-muted leading-relaxed">
                    Ready to schedule a chat, discuss an SDE role, or collaborate on a product?
                    Reach Nishant directly below:
                  </p>

                  <div className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Mail className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--brand-text)' }} />
                      <a
                        href={`mailto:${profile.email}`}
                        className="text-sm font-medium text-ink truncate hover:text-[var(--brand-text)]"
                      >
                        {profile.email}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('email', profile.email, 'Email')}
                      className="theme-chip w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                      aria-label="Copy email"
                    >
                      {copied === 'email' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Phone className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--brand-text)' }} />
                      <a
                        href={profile.phoneHref}
                        className="text-sm font-medium text-ink truncate hover:text-[var(--brand-text)]"
                      >
                        {profile.phone}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy('phone', profile.phone, 'Phone')}
                      className="theme-chip w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                      aria-label="Copy phone"
                    >
                      {copied === 'phone' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <a
                      href={profile.socials.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="theme-chip inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-medium"
                    >
                      LinkedIn
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={profile.socials.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="theme-chip inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-medium"
                    >
                      GitHub
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={profile.socials.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="theme-chip inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-medium"
                    >
                      X (Twitter)
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                    <Link
                      to="/resume"
                      className="btn-brand inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Resume PDF
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OfficeDetailDrawer;
