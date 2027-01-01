import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Command, Menu, Moon, Sun, X } from 'lucide-react';
import { navLinks, profile } from '@/data/portfolio';
import { useTheme } from './ThemeProvider';

interface HeaderProps {
  onOpenCommand: () => void;
}

const Header = ({ onOpenCommand }: HeaderProps) => {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenCommand();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onOpenCommand]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const sectionIds = navLinks.map((l) => l.id);
    const ratios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestId = '';
        let bestRatio = 0;
        ratios.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });
        if (bestId) setActiveSection(bestId);
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0, 0.25, 0.5, 0.75] }
    );

    const observeAll = () => {
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    };

    observeAll();
    const mutationObserver = new MutationObserver(observeAll);
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.history.replaceState(null, '', `#${id}`);
    } else {
      window.location.hash = id;
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 pt-4 sm:pt-5 pointer-events-none">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3 pointer-events-auto">
        {/* Brand pill */}
        <a
          href="#"
          aria-label="Nishant Sharma Home"
          className={`theme-pill flex items-center gap-2.5 px-3.5 py-2 rounded-full transition-all duration-300 ${
            scrolled ? 'shadow-lg shadow-black/15 dark:shadow-black/45' : ''
          }`}
        >
          <span
            className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold font-display"
            style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
          >
            N
          </span>
          <span className="font-display text-sm font-semibold tracking-tight text-ink">
            {profile.shortName}
            <span style={{ color: 'var(--brand-text)' }}>.</span>
          </span>
        </a>

        {/* Center Desktop Nav Pill */}
        <nav
          aria-label="Primary navigation"
          className={`theme-pill hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full transition-all duration-300 ${
            scrolled ? 'shadow-lg shadow-black/15 dark:shadow-black/45' : ''
          }`}
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 ${
                  isActive ? '' : 'text-ink-muted hover:text-ink'
                }`}
                style={isActive ? { color: 'var(--brand-ink)' } : undefined}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: 'var(--brand)' }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Theme Switcher */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="theme-pill flex items-center justify-center w-9 h-9 rounded-full text-ink-secondary hover:text-[var(--brand-text)] transition-all"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                transition={{ duration: 0.16 }}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command palette"
            className="theme-pill flex items-center gap-2 px-3 py-2 rounded-full text-ink-secondary hover:text-ink transition-all text-xs font-mono"
          >
            <Command className="w-3.5 h-3.5" style={{ color: 'var(--brand-text)' }} />
            <span className="hidden sm:inline">K</span>
          </button>

          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-brand hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"
          >
            Resume
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="theme-pill md:hidden flex items-center justify-center w-9 h-9 rounded-full text-ink"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="md:hidden max-w-6xl mx-auto mt-3 p-3 bento-card shadow-2xl pointer-events-auto"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-left text-sm font-medium transition-colors ${
                    activeSection === link.id
                      ? 'btn-brand-soft'
                      : 'text-ink-secondary hover:bg-black/5 dark:hover:bg-white/[0.05] hover:text-ink border border-transparent'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-[var(--surface-border)] flex items-center justify-between gap-2">
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-brand flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold"
              >
                View Resume
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenCommand();
                }}
                className="theme-chip px-4 py-2.5 rounded-xl text-xs font-mono"
              >
                ⌘K
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
