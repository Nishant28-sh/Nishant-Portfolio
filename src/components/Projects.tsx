import { Suspense, lazy, useMemo, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Github,
  Layers,
  LayoutGrid,
  List,
  Star,
} from 'lucide-react';
import { projects, type ProjectCategory, type ProjectItem } from '@/data/portfolio';
import LazyImage from './LazyImage';
import SpotlightCard from './SpotlightCard';
import { AnimatedCounter, Magnetic, ScrollRule, STUDIO_EASE } from './MotionPrimitives';
import Tilt3D, { DepthLayer } from './Tilt3D';

const ProjectModal = lazy(() => import('./ProjectModal'));

const filterTabs: ProjectCategory[] = ['All', 'Full Stack', 'Real-Time', 'Frontend', 'Events'];

const Projects = () => {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hoveredListProject, setHoveredListProject] = useState<ProjectItem | null>(null);

  // Smooth spring cursor tracker for floating preview in List view
  const cursorX = useMotionValue(-300);
  const cursorY = useMotionValue(-300);
  const previewX = useSpring(cursorX, { stiffness: 260, damping: 28 });
  const previewY = useSpring(cursorY, { stiffness: 260, damping: 28 });

  const filtered = useMemo(
    () =>
      activeFilter === 'All'
        ? projects
        : projects.filter((project) => project.category.includes(activeFilter)),
    [activeFilter]
  );

  const selectedProject: ProjectItem | null =
    selectedIndex !== null ? projects[selectedIndex] ?? null : null;

  const openProject = (project: ProjectItem) => {
    const idx = projects.findIndex((p) => p.id === project.id);
    setSelectedIndex(idx >= 0 ? idx : null);
  };

  const handlePrev = () => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + projects.length) % projects.length
    );
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % projects.length));
  };

  const handleListPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    cursorX.set(e.clientX + 24);
    cursorY.set(e.clientY - 88);
  };

  return (
    <section id="projects" className="py-24 sm:py-32 px-4 sm:px-6 scroll-mt-24">
      <div className="max-w-6xl mx-auto">
        {/* Editorial Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: STUDIO_EASE }}
            className="space-y-3"
          >
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted">
              (04) — Selected Work
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink">
              Featured builds &amp;{' '}
              <span
                className="font-serif italic font-normal"
                style={{ color: 'var(--brand-text)' }}
              >
                case studies.
              </span>
            </h2>
          </motion.div>

          <p className="text-sm text-ink-muted max-w-sm leading-relaxed">
            Production software shipped across university events, society operations,
            real-time commerce, and web tooling.
          </p>
        </div>

        <ScrollRule className="mb-8" />

        {/* Minimal Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
          <div role="tablist" aria-label="Filter projects" className="flex flex-wrap items-center gap-1">
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab)}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    isActive ? '' : 'text-ink-muted hover:text-ink'
                  }`}
                  style={isActive ? { color: 'var(--brand-ink)' } : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="projectFilterPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: 'var(--brand)' }}
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="font-mono text-[11px] text-ink-faint">
              {String(filtered.length).padStart(2, '0')} shown
            </span>
            <div
              className="inline-flex items-center rounded-full border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-0.5"
              role="group"
              aria-label="Projects view mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Showcase grid view"
                aria-pressed={viewMode === 'grid'}
                className={`p-1.5 rounded-full transition-colors ${
                  viewMode === 'grid' ? '' : 'text-ink-muted hover:text-ink'
                }`}
                style={
                  viewMode === 'grid'
                    ? { backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }
                    : undefined
                }
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="Index list view"
                aria-pressed={viewMode === 'list'}
                className={`p-1.5 rounded-full transition-colors ${
                  viewMode === 'list' ? '' : 'text-ink-muted hover:text-ink'
                }`}
                style={
                  viewMode === 'list'
                    ? { backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }
                    : undefined
                }
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Projects Display */}
        {viewMode === 'grid' ? (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AnimatePresence mode="popLayout">
              {filtered.map((project, idx) => {
                const isFlagship = project.flagship && activeFilter === 'All' && idx === 0;
                return (
                  <motion.article
                    key={project.id}
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.65, delay: Math.min(idx * 0.06, 0.24), ease: STUDIO_EASE }}
                    className={isFlagship ? 'md:col-span-2' : ''}
                  >
                    <SpotlightCard
                      className="h-full group"
                      contentClassName={
                        isFlagship
                          ? 'grid grid-cols-1 lg:grid-cols-12 lg:items-stretch'
                          : 'flex flex-col'
                      }
                    >
                      {isFlagship ? (
                        <div className="lg:col-span-6 p-4 sm:p-5 lg:pr-2 flex flex-col">
                          <Tilt3D maxTilt={6} perspective={1100} className="flex-1 flex flex-col">
                            <button
                              type="button"
                              onClick={() => openProject(project)}
                              aria-label={`Inspect ${project.title} case study`}
                              className="relative flex-1 flex flex-col overflow-hidden rounded-xl border border-[var(--surface-border-strong)] bg-[#0e0d0c] text-left group/img shadow-xl shadow-black/20"
                            >
                              <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/[0.08] bg-white/[0.03]">
                                <div className="flex items-center gap-1.5">
                                  <span className="w-2 h-2 rounded-full bg-white/25" />
                                  <span className="w-2 h-2 rounded-full bg-white/15" />
                                  <span className="w-2 h-2 rounded-full bg-white/10" />
                                </div>
                                <span className="font-mono text-[10px] text-stone-300 truncate max-w-[230px]">
                                  ideasfeedback.krmangalam.edu.in
                                </span>
                                <span className="w-6" />
                              </div>

                              <div className="relative flex-1 aspect-[16/10] lg:aspect-auto lg:min-h-[300px] overflow-hidden">
                                <LazyImage
                                  src={project.image}
                                  fallbackSrc={project.fallbackImage}
                                  alt={project.title}
                                  width={1200}
                                  height={750}
                                  wrapperClassName="w-full h-full"
                                  className="group-hover/img:scale-[1.04] transition-transform duration-700 ease-out"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/15" />
                                <DepthLayer
                                  depth={22}
                                  className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none"
                                >
                                  <span className="font-mono text-[10px] uppercase tracking-widest text-white/85">
                                    K.R. Mangalam University
                                  </span>
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/75 border border-white/15 backdrop-blur-md text-[11px] font-medium text-white group-hover/img:bg-amber-400 group-hover/img:text-black transition-colors">
                                    <Eye className="w-3 h-3" />
                                    Inspect
                                  </span>
                                </DepthLayer>
                              </div>
                            </button>
                          </Tilt3D>
                        </div>
                      ) : (
                        <Tilt3D maxTilt={5} perspective={1000} className="w-full">
                          <button
                            type="button"
                            onClick={() => openProject(project)}
                            aria-label={`Inspect ${project.title} case study`}
                            className="relative overflow-hidden text-left block w-full aspect-[16/10] border-b border-[var(--surface-border)]"
                          >
                            <LazyImage
                              src={project.image}
                              fallbackSrc={project.fallbackImage}
                              alt={project.title}
                              width={1000}
                              height={625}
                              wrapperClassName="w-full h-full"
                              className="group-hover:scale-[1.05] transition-transform duration-700 ease-out"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-85" />
                            <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
                              <span className="px-2.5 py-1 rounded-full bg-black/70 border border-white/15 backdrop-blur-md font-mono text-[11px] text-amber-300">
                                {project.index}
                              </span>
                              <span className="px-2.5 py-1 rounded-full bg-black/65 border border-white/10 backdrop-blur-md font-mono text-[11px] text-stone-200">
                                {project.year}
                              </span>
                            </div>
                            <div className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/75 border border-white/15 backdrop-blur-md text-xs font-medium text-white group-hover:bg-amber-400 group-hover:text-black transition-colors">
                              <Eye className="w-3.5 h-3.5" />
                              Case Study
                            </div>
                          </button>
                        </Tilt3D>
                      )}

                      <div
                        className={`flex flex-col justify-between gap-5 flex-1 ${
                          isFlagship ? 'lg:col-span-6 p-5 sm:p-7 lg:p-9' : 'p-6'
                        }`}
                      >
                        <div className={isFlagship ? 'space-y-4' : 'space-y-3.5'}>
                          {isFlagship && (
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold uppercase tracking-wider"
                                style={{
                                  backgroundColor: 'var(--brand)',
                                  color: 'var(--brand-ink)',
                                }}
                              >
                                <Star className="w-3 h-3 fill-current" />
                                Flagship
                              </span>
                              <span className="font-mono text-[11px] text-ink-faint">
                                {project.index} / {project.year}
                              </span>
                            </div>
                          )}

                          <div>
                            <p
                              className="font-mono text-[11px] uppercase tracking-[0.18em] mb-1.5"
                              style={{ color: 'var(--brand-text)' }}
                            >
                              {project.subtitle}
                            </p>
                            <h3
                              className={`${
                                isFlagship ? 'text-3xl sm:text-4xl font-medium tracking-[-0.03em]' : 'text-2xl font-medium tracking-[-0.02em]'
                              } font-display text-ink group-hover:text-[var(--brand-text)] transition-colors`}
                            >
                              {project.title}
                            </h3>
                          </div>

                          <p className="text-sm text-ink-muted leading-relaxed">
                            {project.description}
                          </p>

                          {isFlagship && (
                            <div className="grid grid-cols-3 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-subtle)] divide-x divide-[var(--surface-border)]">
                              <div className="px-3 py-3 text-center">
                                <p className="font-display text-base sm:text-lg font-semibold text-ink">
                                  <AnimatedCounter value={4000} suffix="+" />
                                </p>
                                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint mt-0.5">
                                  Users
                                </p>
                              </div>
                              <div className="px-3 py-3 text-center">
                                <p className="font-display text-base sm:text-lg font-semibold text-ink">
                                  <AnimatedCounter value={86} />
                                </p>
                                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint mt-0.5">
                                  Projects
                                </p>
                              </div>
                              <div className="px-3 py-3 text-center">
                                <p className="font-serif italic text-base sm:text-lg text-ink">
                                  Bayesian
                                </p>
                                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint mt-0.5">
                                  Ranking
                                </p>
                              </div>
                            </div>
                          )}

                          {isFlagship && (
                            <ul className="space-y-1.5">
                              {project.features.slice(0, 2).map((feat) => (
                                <li
                                  key={feat}
                                  className="flex items-start gap-2 text-xs sm:text-sm text-ink-secondary"
                                >
                                  <CheckCircle2
                                    className="w-4 h-4 mt-0.5 flex-shrink-0"
                                    style={{ color: 'var(--brand-text)' }}
                                  />
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {!isFlagship && (
                            <div className="flex items-start gap-2 rounded-lg border border-[var(--surface-border)] bg-[var(--surface-subtle)] px-3 py-2.5 text-[11px] text-ink-muted leading-relaxed">
                              <Layers
                                className="w-3.5 h-3.5 mt-0.5 flex-shrink-0"
                                style={{ color: 'var(--brand-text)' }}
                              />
                              <span className="line-clamp-2">{project.architecture}</span>
                            </div>
                          )}

                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {project.tech.map((t) => (
                              <span
                                key={t}
                                className="theme-chip px-2.5 py-0.5 rounded-full text-[11px] font-mono"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--surface-border)]">
                          <div className="flex items-center gap-2">
                            {project.live && (
                              <Magnetic strength={0.18}>
                                <a
                                  href={project.live}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn-brand-soft inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold"
                                >
                                  Live Demo
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </a>
                              </Magnetic>
                            )}
                            {project.github && (
                              <a
                                href={project.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${project.title} source code on GitHub`}
                                className="theme-chip inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium"
                              >
                                <Github className="w-3.5 h-3.5" />
                                Code
                              </a>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => openProject(project)}
                            className="text-xs font-mono text-ink-muted hover:text-[var(--brand-text)] transition-colors"
                          >
                            {isFlagship ? 'Full Details →' : 'Case Study →'}
                          </button>
                        </div>
                      </div>
                    </SpotlightCard>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* Editorial Index List with Cursor-Following Floating Preview */
          <div
            onPointerMove={handleListPointerMove}
            onPointerLeave={() => setHoveredListProject(null)}
            className="border-t border-b border-[var(--surface-border-strong)] divide-y divide-[var(--surface-border)]"
          >
            {filtered.map((project) => (
              <div
                key={project.id}
                onPointerEnter={() => setHoveredListProject(project)}
                className="group grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 py-6 px-3 -mx-3 rounded-xl hover:bg-[var(--surface-chip)] transition-colors duration-200 items-center"
              >
                <div className="md:col-span-5 flex items-center gap-4 min-w-0">
                  <span
                    className="font-mono text-xs w-6 flex-shrink-0"
                    style={{ color: 'var(--brand-text)' }}
                  >
                    {project.index}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openProject(project)}
                        className="font-display text-xl sm:text-2xl font-medium text-ink group-hover:text-[var(--brand-text)] group-hover:translate-x-1 transition-all truncate"
                      >
                        {project.title}
                      </button>
                      {project.flagship && (
                        <span className="font-serif italic text-xs" style={{ color: 'var(--brand-text)' }}>
                          Flagship
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-muted truncate mt-0.5">
                      {project.subtitle}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-4 flex flex-wrap gap-1.5 pl-10 md:pl-0">
                  {project.tech.slice(0, 3).map((t) => (
                    <span key={t} className="font-mono text-[11px] text-ink-faint">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="md:col-span-3 flex items-center md:justify-end gap-2 pl-10 md:pl-0">
                  <span className="font-mono text-[11px] text-ink-faint mr-2">
                    {project.year}
                  </span>
                  {project.live && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${project.title} live demo`}
                      className="theme-chip w-8 h-8 rounded-full flex items-center justify-center"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${project.title} GitHub repository`}
                      className="theme-chip w-8 h-8 rounded-full flex items-center justify-center"
                    >
                      <Github className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => openProject(project)}
                    className="btn-brand-soft px-3 py-1.5 rounded-full font-mono text-[10px] font-semibold"
                  >
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cursor-following Floating Preview Thumbnail (List View Desktop Only) */}
      <AnimatePresence>
        {viewMode === 'list' && hoveredListProject && (
          <motion.div
            key={hoveredListProject.id}
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.22, ease: STUDIO_EASE }}
            style={{ x: previewX, y: previewY }}
            aria-hidden="true"
            className="hidden lg:block fixed top-0 left-0 z-40 w-64 aspect-[16/10] rounded-xl overflow-hidden border border-[var(--surface-border-strong)] shadow-2xl pointer-events-none bg-black"
          >
            <img
              src={hoveredListProject.image}
              alt=""
              className="w-full h-full object-cover"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {selectedProject && (
        <Suspense fallback={null}>
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedIndex(null)}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        </Suspense>
      )}
    </section>
  );
};

export default Projects;
