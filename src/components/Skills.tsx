import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Boxes,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileCode2,
  Gauge,
  GitBranch,
  Globe,
  Layers,
  LayoutGrid,
  List,
  Lock,
  MonitorSmartphone,
  Network,
  Route,
  ScrollText,
  Search,
  Server,
  ShieldCheck,
  TerminalSquare,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  FaCss3Alt,
  FaDocker,
  FaGitAlt,
  FaHtml5,
  FaJava,
  FaNodeJs,
  FaReact,
} from 'react-icons/fa';
import {
  SiCloudinary,
  SiExpress,
  SiGithubactions,
  SiGoogle,
  SiGraphql,
  SiJavascript,
  SiJsonwebtokens,
  SiMongodb,
  SiNetlify,
  SiPostman,
  SiRender,
  SiSocketdotio,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
  SiZod,
} from 'react-icons/si';
import { VscCode } from 'react-icons/vsc';
import type { ComponentType } from 'react';
import { skillCategories, type SkillCategoryGroup } from '@/data/portfolio';
import SpotlightCard from './SpotlightCard';
import { ScrollRule, STUDIO_EASE } from './MotionPrimitives';

type FilterTab = 'All' | SkillCategoryGroup['filterGroup'];

const filterTabs: FilterTab[] = [
  'All',
  'Core Stack',
  'Backend & Auth',
  'Cloud & DevOps',
  'Architecture & Tools',
];

const categoryIconMap: Record<string, ComponentType<{ className?: string }>> = {
  languages: Code2,
  frontend: MonitorSmartphone,
  frameworks: Layers,
  backend: Server,
  databases: Database,
  authentication: ShieldCheck,
  devops: Boxes,
  'cloud-deployment': Cloud,
  architecture: Network,
  tools: Wrench,
};

const skillMetaMap: Record<
  string,
  { icon: ComponentType<{ className?: string; style?: React.CSSProperties }>; color: string }
> = {
  Java: { icon: FaJava, color: '#EA580C' },
  JavaScript: { icon: SiJavascript, color: '#CA8A04' },
  TypeScript: { icon: SiTypescript, color: '#2563EB' },
  HTML5: { icon: FaHtml5, color: '#EA580C' },
  CSS3: { icon: FaCss3Alt, color: '#0284C7' },
  'React.js': { icon: FaReact, color: '#0EA5E9' },
  'Tailwind CSS': { icon: SiTailwindcss, color: '#06B6D4' },
  'Responsive Web Design': { icon: MonitorSmartphone, color: '#0284C7' },
  'Express.js': { icon: SiExpress, color: '#64748B' },
  'Socket.io': { icon: SiSocketdotio, color: '#64748B' },
  'Node.js': { icon: FaNodeJs, color: '#16A34A' },
  'REST APIs': { icon: Route, color: '#059669' },
  'MVC Architecture': { icon: Layers, color: '#10B981' },
  'API Optimization': { icon: Gauge, color: '#D97706' },
  MongoDB: { icon: SiMongodb, color: '#16A34A' },
  SQL: { icon: Database, color: '#2563EB' },
  Supabase: { icon: SiSupabase, color: '#10B981' },
  JWT: { icon: SiJsonwebtokens, color: '#DB2777' },
  'Google OAuth': { icon: SiGoogle, color: '#DC2626' },
  RBAC: { icon: Lock, color: '#E11D48' },
  'Zod Validation': { icon: SiZod, color: '#3E67B1' },
  Docker: { icon: FaDocker, color: '#0284C7' },
  'CI/CD': { icon: GitBranch, color: '#2563EB' },
  'GitHub Actions': { icon: SiGithubactions, color: '#2088FF' },
  Git: { icon: FaGitAlt, color: '#EA580C' },
  Vercel: { icon: SiVercel, color: '#64748B' },
  Render: { icon: SiRender, color: '#0D9488' },
  Netlify: { icon: SiNetlify, color: '#0891B2' },
  'MongoDB Atlas': { icon: SiMongodb, color: '#16A34A' },
  Cloudinary: { icon: SiCloudinary, color: '#2563EB' },
  'Microservices-oriented design': { icon: Boxes, color: '#D97706' },
  'Clean Architecture': { icon: FileCode2, color: '#B45309' },
  'Rate Limiting': { icon: Zap, color: '#EA580C' },
  'Scalable APIs': { icon: Cpu, color: '#D97706' },
  Postman: { icon: SiPostman, color: '#EA580C' },
  'VS Code': { icon: VscCode, color: '#0284C7' },
  Morgan: { icon: Activity, color: '#64748B' },
  Winston: { icon: ScrollText, color: '#475569' },
  GraphQL: { icon: SiGraphql, color: '#DB2777' },
};

const architecturePipeline = [
  { step: '01', title: 'Client Layer', stack: 'React.js · Tailwind · TypeScript', icon: Globe },
  { step: '02', title: 'Security & Guard', stack: 'JWT · OAuth · RBAC · Zod', icon: ShieldCheck },
  { step: '03', title: 'API & Realtime', stack: 'Node · Express · Socket.io · GraphQL', icon: Server },
  { step: '04', title: 'Data & Media', stack: 'MongoDB · SQL · Supabase · Cloudinary', icon: Database },
  { step: '05', title: 'Ship & Observe', stack: 'Docker · CI/CD · Vercel · Winston', icon: TerminalSquare },
];

const marqueeItems = [
  'Java',
  'TypeScript',
  'React.js',
  'Node.js',
  'Express.js',
  'Socket.io',
  'MongoDB',
  'Supabase',
  'GraphQL',
  'JWT & OAuth',
  'Zod Validation',
  'Docker',
  'CI/CD',
  'GitHub Actions',
  'Clean Architecture',
  'Rate Limiting',
  'Winston & Morgan',
];

const Skills = () => {
  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');

  const uniqueSkillCount = useMemo(() => {
    const set = new Set<string>();
    skillCategories.forEach((cat) => cat.items.forEach((item) => set.add(item.name)));
    return set.size;
  }, []);

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skillCategories
      .filter((cat) => activeTab === 'All' || cat.filterGroup === activeTab)
      .map((cat) => {
        if (!q) return cat;
        const catMatches = cat.title.toLowerCase().includes(q);
        const matchingItems = catMatches
          ? cat.items
          : cat.items.filter((item) => item.name.toLowerCase().includes(q));
        return { ...cat, items: matchingItems };
      })
      .filter((cat) => cat.items.length > 0);
  }, [activeTab, query]);

  return (
    <section id="skills" className="py-24 px-4 sm:px-6 scroll-mt-24">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: STUDIO_EASE }}
            className="space-y-3"
          >
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted">
              (03) — Technical Capabilities
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink">
              Production{' '}
              <span
                className="font-serif italic font-normal"
                style={{ color: 'var(--brand-text)' }}
              >
                stack
              </span>{' '}
              &amp; architecture.
            </h2>
            <p className="text-sm sm:text-base text-ink-muted max-w-2xl">
              End-to-end engineering capabilities spanning languages, secure APIs, real-time
              systems, containerization, cloud deployment, and clean system design.
            </p>
          </motion.div>

          <div className="flex items-center gap-3 self-start lg:self-auto">
            <div className="bento-card px-4 py-2.5 text-center">
              <p className="font-display text-xl font-bold text-ink leading-none">
                {skillCategories.length}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-widest text-ink-faint mt-1">
                Domains
              </p>
            </div>
            <div
              className="rounded-2xl border px-4 py-2.5 text-center"
              style={{
                backgroundColor: 'var(--brand-soft)',
                borderColor: 'var(--brand-border)',
              }}
            >
              <p
                className="font-display text-xl font-bold leading-none"
                style={{ color: 'var(--brand-text)' }}
              >
                {uniqueSkillCount}
              </p>
              <p
                className="font-mono text-[10px] uppercase tracking-widest mt-1"
                style={{ color: 'var(--brand-text)' }}
              >
                Skills
              </p>
            </div>
          </div>
        </div>

        <ScrollRule className="mb-8" />

        {/* Control Bar */}
        <div className="bento-card p-3 sm:p-4 mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div role="tablist" aria-label="Filter skill domains" className="flex flex-wrap items-center gap-1">
            {filterTabs.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab)}
                  className={`relative px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive ? '' : 'text-ink-muted hover:text-ink'
                  }`}
                  style={isActive ? { color: 'var(--brand-ink)' } : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="skillsFilterPill"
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

          <div className="flex items-center gap-2">
            <div className="relative flex-1 lg:w-56">
              <Search className="w-3.5 h-3.5 text-ink-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter skill (e.g. Docker)"
                aria-label="Search skills"
                className="theme-input w-full pl-8 pr-7 py-1.5 rounded-full text-xs"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear skill search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div
              className="inline-flex items-center rounded-full border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-0.5"
              role="group"
              aria-label="Skills view mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Card grid view"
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
                onClick={() => setViewMode('compact')}
                aria-label="Compact matrix view"
                aria-pressed={viewMode === 'compact'}
                className={`p-1.5 rounded-full transition-colors ${
                  viewMode === 'compact' ? '' : 'text-ink-muted hover:text-ink'
                }`}
                style={
                  viewMode === 'compact'
                    ? { backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }
                    : undefined
                }
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Skills Matrix */}
        {filteredCategories.length === 0 ? (
          <div className="bento-card p-12 text-center space-y-3">
            <p className="text-ink-secondary font-medium">No skills matched “{query}”.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveTab('All');
              }}
              className="text-xs font-mono hover:underline"
              style={{ color: 'var(--brand-text)' }}
            >
              Reset filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            <AnimatePresence mode="popLayout">
              {filteredCategories.map((cat) => {
                const CatIcon = categoryIconMap[cat.id] ?? Code2;
                return (
                  <motion.div
                    key={cat.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25 }}
                  >
                    <SpotlightCard className="h-full" contentClassName="p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="flex items-start gap-3">
                          <div
                            className="w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0"
                            style={{
                              backgroundColor: `${cat.accent}1a`,
                              borderColor: `${cat.accent}44`,
                              color: cat.accent,
                            }}
                          >
                            <CatIcon className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base sm:text-lg font-bold text-ink">
                                {cat.title}
                              </h3>
                              <span className="theme-chip font-mono text-[10px] px-2 py-0.5 rounded-full">
                                {cat.items.length}
                              </span>
                            </div>
                            <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
                              {cat.tagline}
                            </p>
                          </div>
                        </div>

                        <span className="font-mono text-[11px] text-ink-faint flex-shrink-0">
                          {cat.number}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-3 border-t border-[var(--surface-border)]">
                        {cat.items.map((item) => {
                          const meta = skillMetaMap[item.name];
                          const SkillIcon = meta?.icon ?? Code2;
                          const color = meta?.color ?? cat.accent;
                          return (
                            <span
                              key={`${cat.id}-${item.name}`}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--surface-border)] bg-[var(--surface-subtle)] hover:border-[var(--brand-border)] text-xs font-medium text-ink-secondary hover:text-ink transition-all duration-200"
                            >
                              <SkillIcon
                                className="w-3.5 h-3.5 flex-shrink-0"
                                style={{ color }}
                              />
                              <span>{item.name}</span>
                            </span>
                          );
                        })}
                      </div>
                    </SpotlightCard>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="bento-card overflow-hidden divide-y divide-[var(--surface-border)]">
            {filteredCategories.map((cat) => {
              const CatIcon = categoryIconMap[cat.id] ?? Code2;
              return (
                <div
                  key={cat.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 p-4 sm:p-5 hover:bg-[var(--surface-chip)] transition-colors items-start md:items-center"
                >
                  <div className="md:col-span-4 flex items-center gap-3">
                    <span className="font-mono text-[11px] text-ink-faint w-5">
                      {cat.number}
                    </span>
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{
                        backgroundColor: `${cat.accent}1f`,
                        color: cat.accent,
                      }}
                    >
                      <CatIcon className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm font-semibold text-ink">{cat.title}</span>
                  </div>
                  <div className="md:col-span-8 flex flex-wrap gap-2 pl-8 md:pl-0">
                    {cat.items.map((item) => {
                      const meta = skillMetaMap[item.name];
                      const SkillIcon = meta?.icon ?? Code2;
                      return (
                        <span
                          key={`${cat.id}-c-${item.name}`}
                          className="theme-chip inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs"
                        >
                          <SkillIcon
                            className="w-3 h-3 flex-shrink-0"
                            style={{ color: meta?.color ?? cat.accent }}
                          />
                          {item.name}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Architecture Flow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="mt-10 bento-card p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <p
              className="font-mono text-[11px] uppercase tracking-[0.22em] font-medium"
              style={{ color: 'var(--brand-text)' }}
            >
              How I Architect End-to-End Systems
            </p>
            <span className="font-mono text-[11px] text-ink-faint">
              Request → Secure → Ship → Observe
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {architecturePipeline.map((stage, idx) => {
              const Icon = stage.icon;
              return (
                <div
                  key={stage.step}
                  className="relative rounded-xl border border-[var(--surface-border)] bg-[var(--surface-subtle)] p-4 space-y-2 hover:border-[var(--brand-border)] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="font-mono text-[10px] font-medium"
                      style={{ color: 'var(--brand-text)' }}
                    >
                      {stage.step}
                    </span>
                    <Icon className="w-4 h-4" style={{ color: 'var(--brand-text)' }} />
                  </div>
                  <h4 className="text-sm font-semibold text-ink">{stage.title}</h4>
                  <p className="text-[11px] font-mono text-ink-muted leading-relaxed">
                    {stage.stack}
                  </p>
                  {idx < architecturePipeline.length - 1 && (
                    <ArrowRight
                      aria-hidden="true"
                      className="hidden lg:block w-3.5 h-3.5 text-ink-faint absolute -right-2.5 top-1/2 -translate-y-1/2 z-10"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Infinite Tech Marquee */}
        <div className="mt-12 pt-8 border-t border-[var(--surface-border)] overflow-hidden mask-horizontal-fade">
          <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="flex items-center gap-6 px-6 font-mono text-xs uppercase tracking-[0.2em] text-ink-faint whitespace-nowrap"
              >
                {item}
                <span
                  className="w-1 h-1 rounded-full opacity-70"
                  style={{ backgroundColor: 'var(--brand)' }}
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
