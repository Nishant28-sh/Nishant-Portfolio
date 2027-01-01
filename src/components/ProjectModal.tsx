import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Github,
  Layers,
  Star,
  X,
} from 'lucide-react';
import type { ProjectItem } from '@/data/portfolio';
import LazyImage from './LazyImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

const ProjectModal = ({ project, onClose, onPrev, onNext }: ProjectModalProps) => {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [project, onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} case study`}
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 dark:bg-black/78 backdrop-blur-md p-4"
        >
          <motion.div
            key={project.id}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--surface-border-strong)] shadow-2xl scrollbar-hide"
            style={{ backgroundColor: 'var(--surface-card-solid)' }}
          >
            {/* Preview Header */}
            <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[var(--surface-border)]">
              <LazyImage
                src={project.image}
                fallbackSrc={project.fallbackImage}
                alt={project.title}
                eager
                wrapperClassName="w-full h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study modal"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/65 border border-white/20 backdrop-blur-md flex items-center justify-center text-white hover:border-amber-400 hover:text-amber-400 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {project.flagship && (
                <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-black font-mono text-[10px] font-bold uppercase tracking-wider shadow-lg">
                  <Star className="w-3 h-3 fill-black" />
                  Flagship Project
                </div>
              )}

              <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-amber-400 mb-1">
                    Project {project.index} · {project.year}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-200 mt-0.5">{project.subtitle}</p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-7 space-y-6">
              <div className="grid grid-cols-3 gap-3">
                {project.highlights.map((h) => (
                  <div
                    key={h.label}
                    className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-3 text-center"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                      {h.label}
                    </p>
                    <p className="font-display text-sm sm:text-base font-semibold text-ink mt-0.5">
                      {h.value}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-ink-faint mb-2">
                  Overview
                </h4>
                <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
                  {project.description}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-4 space-y-2">
                <div
                  className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] font-medium"
                  style={{ color: 'var(--brand-text)' }}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Architecture Snapshot
                </div>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  {project.architecture}
                </p>
              </div>

              <div>
                <h4 className="font-mono text-xs uppercase tracking-[0.2em] text-ink-faint mb-3">
                  Key Highlights
                </h4>
                <ul className="space-y-2">
                  {project.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-ink-secondary">
                      <CheckCircle2
                        className="w-4 h-4 mt-0.5 flex-shrink-0"
                        style={{ color: 'var(--brand-text)' }}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-full text-xs font-mono border"
                    style={{
                      backgroundColor: 'var(--brand-soft)',
                      borderColor: 'var(--brand-border)',
                      color: 'var(--brand-text)',
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--surface-border)]">
                <div className="flex flex-wrap items-center gap-2.5">
                  {project.live && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-brand inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold"
                    >
                      Open Live Demo
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="theme-chip inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium"
                    >
                      <Github className="w-4 h-4" />
                      Source Code
                    </a>
                  )}
                </div>

                {(onPrev || onNext) && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onPrev}
                      aria-label="Previous project"
                      className="theme-chip inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-mono"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={onNext}
                      aria-label="Next project"
                      className="theme-chip inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-mono"
                    >
                      Next
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProjectModal;
