import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Command, Github, Linkedin, Twitter } from 'lucide-react';
import { profile } from '@/data/portfolio';
import LazyImage from './LazyImage';
import {
  AnimatedCounter,
  Magnetic,
  RevealLine,
  ScrollRule,
  STUDIO_EASE,
} from './MotionPrimitives';
import Tilt3D, { DepthLayer } from './Tilt3D';
import WireframeCube3D from './WireframeCube3D';

const useIstTime = () => {
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => {
      try {
        setTime(
          new Intl.DateTimeFormat('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          }).format(new Date())
        );
      } catch {
        setTime('IST');
      }
    };
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, []);
  return time;
};

interface HeroProps {
  onOpenCommand: () => void;
}

const Hero = ({ onOpenCommand }: HeroProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const istTime = useIstTime();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, 28]);

  const socials = [
    { icon: Github, href: profile.socials.github, label: 'GitHub' },
    { icon: Linkedin, href: profile.socials.linkedin, label: 'LinkedIn' },
    { icon: Twitter, href: profile.socials.twitter, label: 'X' },
  ];

  const metrics = [
    { value: 4000, suffix: '+', label: 'Peak users on IDEAS 4.0' },
    { value: 86, suffix: '', label: 'Projects ranked via Bayesian' },
    { value: 500, suffix: '+', label: 'Residents on Enclave Portal' },
    { value: 90, suffix: '+', label: 'Lighthouse performance score' },
  ];

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative min-h-[100svh] flex flex-col justify-between pt-28 sm:pt-32 pb-12 px-4 sm:px-6 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col justify-between gap-12">
        {/* Top Editorial Metadata Strip */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: STUDIO_EASE }}
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-4 border-b border-[var(--surface-border)] font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted"
        >
          <span className="inline-flex items-center gap-2.5 text-ink">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            Available for SDE Roles · 2027
          </span>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline">Haryana, India</span>
            {istTime && (
              <>
                <span className="hidden sm:inline text-ink-faint">/</span>
                <span className="text-ink-secondary">{istTime} IST</span>
              </>
            )}
          </div>
        </motion.div>

        {/* Main Asymmetric Editorial Grid */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-end my-auto">
          {/* Left — Monumental Typography */}
          <motion.div style={{ y: headlineY }} className="lg:col-span-8 space-y-7">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted">
              {profile.name} — Software Development Engineer
            </p>

            <h1 className="font-display font-medium text-[clamp(2.85rem,7.2vw,6.2rem)] leading-[0.96] tracking-[-0.045em] text-ink">
              <RevealLine delay={0.08}>Full-stack</RevealLine>
              <RevealLine delay={0.18}>
                systems built to{' '}
                <span
                  className="font-serif italic font-normal tracking-[-0.01em]"
                  style={{ color: 'var(--brand-text)' }}
                >
                  scale
                </span>
              </RevealLine>
              <RevealLine delay={0.28}>
                &amp; feel{' '}
                <span className="font-serif italic font-normal tracking-[-0.01em]">
                  effortless.
                </span>
              </RevealLine>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.42, ease: STUDIO_EASE }}
              className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-xl"
            >
              Final-year CS engineer crafting resilient APIs, real-time Socket.io platforms,
              and clean React interfaces — from a 4,000+ user university exhibition hub to
              Dockerized society infrastructure.
            </motion.p>

            {/* Editorial Action Row */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.52, ease: STUDIO_EASE }}
              className="flex flex-wrap items-center gap-4 pt-1"
            >
              <Magnetic>
                <a
                  href="#projects"
                  className="btn-brand inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-semibold"
                >
                  View Selected Work
                  <ArrowDownRight className="w-4 h-4" />
                </a>
              </Magnetic>

              <Magnetic strength={0.16}>
                <Link
                  to="/resume"
                  className="group inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-ink border-b border-[var(--surface-border-strong)] hover:border-[var(--brand)] hover:text-[var(--brand-text)] transition-colors"
                >
                  Resume
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </Magnetic>

              <button
                type="button"
                onClick={onOpenCommand}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--surface-border)] hover:border-[var(--brand-border)] font-mono text-[11px] text-ink-muted hover:text-ink transition-colors"
              >
                <Command className="w-3 h-3" />
                K
              </button>

              <div className="flex items-center gap-1.5 sm:ml-auto">
                {socials.map((s) => {
                  const Icon = s.icon;
                  return (
                    <Magnetic key={s.label} strength={0.25}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label}
                        title={s.label}
                        className="theme-chip w-9 h-9 rounded-full flex items-center justify-center hover:text-[var(--brand-text)]"
                      >
                        <Icon className="w-4 h-4" />
                      </a>
                    </Magnetic>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>

          {/* Right — Magazine Editorial Portrait with Parallax + 3D Tilt & Sculpture */}
          <motion.div
            style={{ y: portraitY }}
            initial={{ opacity: 0, clipPath: 'inset(14% 0% 0% 0% round 16px)' }}
            animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 16px)' }}
            transition={{ duration: 0.95, delay: 0.25, ease: STUDIO_EASE }}
            className="lg:col-span-4 max-w-xs sm:max-w-sm lg:max-w-none w-full mx-auto lg:mx-0 relative"
          >
            {/* Floating 3D Architectural Wireframe Sculpture (desktop) */}
            <WireframeCube3D
              size={148}
              className="hidden lg:block absolute -top-12 -left-14 z-0 opacity-75"
            />

            {/* Subtle ambient halo behind portrait (desktop only, zero blur cost) */}
            <div
              aria-hidden="true"
              className="hidden md:block animate-aurora-2 absolute -inset-8 rounded-full opacity-75 -z-10 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, var(--glow-primary) 0%, transparent 68%)',
              }}
            />

            <Tilt3D maxTilt={9} perspective={1100} className="relative z-10">
              <div className="group relative overflow-hidden rounded-2xl border border-[var(--surface-border-strong)] bg-[var(--surface-subtle)] shadow-2xl shadow-black/25">
                <div className="aspect-[4/5] relative overflow-hidden">
                  <LazyImage
                    src={profile.avatarWebp}
                    fallbackSrc={profile.avatarFallback}
                    alt={profile.name}
                    width={640}
                    height={800}
                    eager
                    priority="high"
                    wrapperClassName="w-full h-full"
                    className="object-top grayscale-[35%] contrast-[1.04] group-hover:grayscale-0 group-hover:scale-[1.04] transition-all duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-85" />
                  <DepthLayer depth={28} className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white pointer-events-none">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/75">
                        B.Tech CSE · &apos;27
                      </p>
                      <p className="font-display text-sm font-medium">
                        K.R. Mangalam Univ.
                      </p>
                    </div>
                    <span className="font-mono text-[10px] text-amber-300">@Nishant28-sh</span>
                  </DepthLayer>
                </div>
              </div>
            </Tilt3D>
          </motion.div>
        </div>

        {/* Bottom Hairline Metrics Strip */}
        <div className="pt-4">
          <ScrollRule />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
            {metrics.map((m, idx) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.6 + idx * 0.08, ease: STUDIO_EASE }}
                className="space-y-1"
              >
                <p className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
                  <AnimatedCounter value={m.value} suffix={m.suffix} />
                </p>
                <p className="text-xs font-mono text-ink-muted">{m.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
