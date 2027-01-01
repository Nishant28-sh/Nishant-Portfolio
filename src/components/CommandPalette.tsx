import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Copy,
  FileText,
  FolderGit2,
  Github,
  Linkedin,
  Mail,
  Moon,
  Navigation,
  Search,
  Sun,
  Twitter,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { navLinks, profile, projects, skillCategories } from '@/data/portfolio';
import { useTheme } from './ThemeProvider';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  icon: typeof Navigation;
  action: () => void;
}

const CommandPalette = ({ open, onClose }: CommandPaletteProps) => {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const commands = useMemo<CommandItem[]>(() => {
    const navigateTo = (id: string) => {
      onClose();
      window.location.hash = id;
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    };

    return [
      {
        id: 'toggle-theme',
        label: `Switch to ${theme === 'dark' ? 'Light (Alabaster)' : 'Dark (Obsidian)'} theme`,
        group: 'Appearance',
        hint: theme === 'dark' ? 'Light' : 'Dark',
        icon: theme === 'dark' ? Sun : Moon,
        action: () => {
          toggleTheme();
          toast.success(`Switched to ${theme === 'dark' ? 'light' : 'dark'} theme`);
          onClose();
        },
      },
      ...navLinks.map((link) => ({
        id: `nav-${link.id}`,
        label: `Go to ${link.label}`,
        group: 'Navigation',
        hint: `#${link.id}`,
        icon: Navigation,
        action: () => navigateTo(link.id),
      })),
      {
        id: 'copy-email',
        label: 'Copy email address',
        group: 'Quick Actions',
        hint: profile.email,
        icon: Copy,
        action: () => {
          navigator.clipboard?.writeText(profile.email);
          toast.success('Email copied to clipboard');
          onClose();
        },
      },
      {
        id: 'open-resume',
        label: 'Open Resume Page',
        group: 'Quick Actions',
        hint: '/resume',
        icon: FileText,
        action: () => {
          navigate('/resume');
          onClose();
        },
      },
      {
        id: 'open-resume-pdf',
        label: 'Download Resume PDF',
        group: 'Quick Actions',
        hint: 'PDF',
        icon: FileText,
        action: () => {
          window.open(profile.resumeUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'send-email',
        label: 'Send an email',
        group: 'Quick Actions',
        hint: 'mailto:',
        icon: Mail,
        action: () => {
          window.location.href = `mailto:${profile.email}`;
          onClose();
        },
      },
      ...projects.map((p) => ({
        id: `proj-${p.id}`,
        label: `${p.index} · ${p.title} — ${p.subtitle}`,
        group: 'Projects',
        hint: p.live ? 'Live' : 'View',
        icon: FolderGit2,
        action: () => {
          if (p.live) {
            window.open(p.live, '_blank', 'noopener,noreferrer');
            onClose();
          } else {
            navigateTo('projects');
          }
        },
      })),
      ...skillCategories.map((cat) => ({
        id: `skill-cat-${cat.id}`,
        label: `${cat.title}: ${cat.items.map((i) => i.name).join(', ')}`,
        group: 'Skills & Stack',
        hint: `${cat.items.length} skills`,
        icon: Navigation,
        action: () => navigateTo('skills'),
      })),
      {
        id: 'social-github',
        label: 'Open GitHub Profile',
        group: 'Social',
        hint: '@Nishant28-sh',
        icon: Github,
        action: () => {
          window.open(profile.socials.github, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'social-linkedin',
        label: 'Open LinkedIn Profile',
        group: 'Social',
        hint: 'Connect',
        icon: Linkedin,
        action: () => {
          window.open(profile.socials.linkedin, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'social-x',
        label: 'Open X (Twitter)',
        group: 'Social',
        hint: '@er_Nishant_sh',
        icon: Twitter,
        action: () => {
          window.open(profile.socials.twitter, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
    ];
  }, [navigate, onClose, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        c.hint?.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].action();
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, filtered, activeIndex, onClose]);

  const grouped = useMemo(() => {
    const map = new Map<string, { item: CommandItem; flatIndex: number }[]>();
    filtered.forEach((item, flatIndex) => {
      const list = map.get(item.group) ?? [];
      list.push({ item, flatIndex });
      map.set(item.group, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/55 dark:bg-black/72 backdrop-blur-md px-4 pt-[14vh]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--surface-border-strong)] shadow-2xl"
            style={{ backgroundColor: 'var(--surface-card-solid)' }}
          >
            {/* Search Bar */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--surface-border)]">
              <Search className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--brand-text)' }} />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sections, projects, skills, or switch theme..."
                className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="p-1 rounded-md text-ink-muted hover:text-ink hover:bg-[var(--surface-chip-hover)] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[360px] overflow-y-auto p-2 scrollbar-hide">
              {grouped.length === 0 ? (
                <p className="py-10 text-center text-sm text-ink-muted">
                  No matching commands for “{query}”.
                </p>
              ) : (
                grouped.map(([groupName, entries]) => (
                  <div key={groupName} className="mb-2 last:mb-0">
                    <p className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-faint">
                      {groupName}
                    </p>
                    {entries.map(({ item, flatIndex }) => {
                      const isActive = flatIndex === activeIndex;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={item.action}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-colors ${
                            isActive ? 'text-ink' : 'text-ink-secondary'
                          }`}
                          style={isActive ? { backgroundColor: 'var(--brand-soft)' } : undefined}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <Icon
                              className="w-4 h-4 flex-shrink-0"
                              style={{ color: isActive ? 'var(--brand-text)' : 'var(--ink-faint)' }}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          <span className="flex items-center gap-1.5 text-[11px] font-mono text-ink-faint flex-shrink-0">
                            {item.hint && <span className="hidden sm:inline">{item.hint}</span>}
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-[var(--surface-border)] bg-[var(--surface-subtle)] text-[11px] font-mono text-ink-faint">
              <div className="flex items-center gap-3">
                <span>↑↓ navigate</span>
                <span>↵ open</span>
              </div>
              <span>esc to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
