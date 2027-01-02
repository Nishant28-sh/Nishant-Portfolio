import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { STUDIO_EASE } from './MotionPrimitives';

const tickerWords = [
  'Full-Stack Engineering',
  'Clean Architecture',
  'Real-Time Systems',
  'Bayesian Ranking',
  'Docker & CI/CD',
  'Security & RBAC',
];

/**
 * Full-bleed atmospheric parallax image band + kinetic editorial marquee
 * placed between sections to create cinema-grade visual pacing.
 */
const AtmosphericBanner = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const imgY = useTransform(scrollYProgress, [0, 1], ['-14%', '14%']);
  const tickerX = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);

  return (
    <section
      ref={ref}
      aria-label="Engineering ethos"
      className="relative my-8 sm:my-12 overflow-hidden border-y border-[var(--surface-border)] bg-[#0c0b0a]"
    >
      {/* Parallax Background Artwork */}
      <motion.div
        style={{ y: imgY }}
        className="absolute -inset-y-16 inset-x-0 will-change-transform"
      >
        <img
          src="/bg-section-ambient.webp"
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover opacity-55"
        />
      </motion.div>

      {/* Atmospheric Dark Gradient Scrim for Crisp Typography */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/90 via-[#0a0a0a]/55 to-[#0a0a0a]/90"
      />

      {/* Ambient Floating Highlight (naturally soft gradient, zero blur filter) */}
      <div
        aria-hidden="true"
        className="hidden md:block animate-aurora-2 absolute top-1/2 left-1/3 -translate-y-1/2 w-[520px] h-56 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(245, 158, 11, 0.16) 0%, transparent 70%)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 py-14 sm:py-20 space-y-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.75, ease: STUDIO_EASE }}
            className="font-serif italic text-2xl sm:text-4xl text-[#f2f0ec] max-w-2xl leading-snug"
          >
            &ldquo;Design with restraint, engineer for scale, and ship software that feels
            quietly fast.&rdquo;
          </motion.p>
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-400/90 flex-shrink-0">
            4,000+ Users · 99%+ Uptime
          </span>
        </div>

        {/* Scroll-Driven Kinetic Typography Ticker */}
        <div className="overflow-hidden border-t border-white/10 pt-5">
          <motion.div
            style={{ x: tickerX }}
            className="flex items-center gap-10 whitespace-nowrap will-change-transform"
          >
            {[...tickerWords, ...tickerWords, ...tickerWords].map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="inline-flex items-center gap-10 font-display text-lg sm:text-2xl font-medium tracking-tight text-white/45"
              >
                {word}
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400/70" />
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AtmosphericBanner;
