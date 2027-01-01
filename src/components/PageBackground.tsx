import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Full-viewport ambient background featuring:
 * - Bespoke editorial architectural WebP artwork with subtle scroll parallax + Ken Burns drift
 * - Theme-aware blending (crisp in both Obsidian Dark & Gallery Linen Light)
 * - Slow GPU-composited aurora light orbs
 * - Subtle gliding light beams along the hairline architectural grid
 * - Passive cursor spotlight + delicate analog film grain
 */
const PageBackground = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const bgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.02, 1.08, 1.04]);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let frame = 0;
    const handleMove = (event: PointerEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--spotlight-x', `${event.clientX}px`);
        document.documentElement.style.setProperty('--spotlight-y', `${event.clientY}px`);
        frame = 0;
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-500"
      style={{ backgroundColor: 'var(--surface-canvas)' }}
      aria-hidden="true"
    >
      {/* Bespoke Architectural Background Artwork (Parallax + Slow Ken Burns) */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute -inset-[10%] will-change-transform"
      >
        <img
          src="/bg-hero-editorial.webp"
          alt=""
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover animate-ken-burns opacity-[0.14] dark:opacity-[0.38] invert dark:invert-0 mix-blend-multiply dark:mix-blend-screen transition-opacity duration-500"
        />
      </motion.div>

      {/* Soft readable wash over artwork */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background:
            'linear-gradient(to bottom, transparent 0%, var(--surface-canvas) 62%, var(--surface-canvas) 100%)',
          opacity: 0.72,
        }}
      />

      {/* Architectural Hairline Grid */}
      <div className="absolute inset-0 bg-grid-pattern mask-radial-fade opacity-95" />

      {/* Gliding Light Beams along the Grid */}
      <div className="absolute top-[22%] left-0 h-px w-[32vw] animate-beam-x bg-gradient-to-r from-transparent via-amber-500/45 to-transparent" />
      <div
        className="absolute top-[68%] left-0 h-px w-[26vw] animate-beam-x bg-gradient-to-r from-transparent via-amber-400/35 to-transparent"
        style={{ animationDelay: '-7s', animationDuration: '19s' }}
      />
      <div
        className="hidden md:block absolute top-0 left-[24%] w-px h-[28vh] animate-beam-y bg-gradient-to-b from-transparent via-amber-500/35 to-transparent"
        style={{ animationDelay: '-4s' }}
      />
      <div
        className="hidden md:block absolute top-0 right-[18%] w-px h-[24vh] animate-beam-y bg-gradient-to-b from-transparent via-amber-400/30 to-transparent"
        style={{ animationDelay: '-11s', animationDuration: '23s' }}
      />

      {/* Slowly Drifting Ambient Orbs (GPU transform-only) */}
      <div
        className="animate-aurora-1 absolute -top-[24vh] left-[8%] w-[68vw] max-w-[980px] h-[56vh] rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(ellipse at center, var(--glow-primary) 0%, transparent 68%)',
        }}
      />

      <div
        className="animate-aurora-2 absolute top-[34vh] -right-[16vw] w-[58vw] max-w-[880px] h-[56vh] rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle, var(--glow-primary) 0%, transparent 70%)',
        }}
      />

      <div
        className="animate-aurora-1 absolute -bottom-[22vh] -left-[8vw] w-[56vw] h-[52vh] rounded-full blur-2xl"
        style={{
          animationDelay: '-9s',
          background:
            'radial-gradient(circle, var(--glow-secondary) 0%, transparent 72%)',
        }}
      />

      {/* Passive Cursor Spotlight */}
      <div
        className="hidden md:block absolute inset-0"
        style={{
          background:
            'radial-gradient(560px circle at var(--spotlight-x) var(--spotlight-y), var(--spotlight-ambient), transparent 65%)',
        }}
      />

      {/* Whisper-subtle analog film grain */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.032] dark:opacity-[0.04]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="studio-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#studio-grain)" />
      </svg>

      {/* Soft edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 92% 84% at 50% 45%, transparent 46%, var(--vignette-edge) 100%)',
        }}
      />
    </div>
  );
};

export default PageBackground;
