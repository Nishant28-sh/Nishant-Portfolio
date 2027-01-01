import { useEffect } from 'react';

/**
 * Lightweight, theme-aware architectural backdrop.
 * Adapts seamlessly between Obsidian Dark and Warm Alabaster Light
 * with zero requestAnimationFrame loops.
 */
const PageBackground = () => {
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
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-300"
      style={{ backgroundColor: 'var(--surface-canvas)' }}
      aria-hidden="true"
    >
      {/* Architectural Grid */}
      <div className="absolute inset-0 bg-grid-pattern mask-radial-fade opacity-90" />

      {/* Top warm horizon glow */}
      <div
        className="absolute -top-[28vh] left-1/2 -translate-x-1/2 w-[92vw] max-w-[1280px] h-[62vh] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, var(--glow-primary) 0%, transparent 70%)',
        }}
      />

      {/* Secondary cool counterbalance */}
      <div
        className="absolute top-[36vh] -right-[14vw] w-[56vw] h-[56vh] rounded-full"
        style={{
          background:
            'radial-gradient(circle, var(--glow-secondary) 0%, transparent 68%)',
        }}
      />

      {/* Lower warm depth */}
      <div
        className="absolute -bottom-[22vh] -left-[10vw] w-[55vw] h-[52vh] rounded-full"
        style={{
          background:
            'radial-gradient(circle, var(--glow-primary) 0%, transparent 72%)',
        }}
      />

      {/* Passive cursor spotlight */}
      <div
        className="hidden md:block absolute inset-0"
        style={{
          background:
            'radial-gradient(540px circle at var(--spotlight-x) var(--spotlight-y), var(--spotlight-ambient), transparent 65%)',
        }}
      />

      {/* Whisper-subtle analog film grain to eliminate flat digital feel */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.032] dark:opacity-[0.038]"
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
            'radial-gradient(ellipse 92% 82% at 50% 45%, transparent 48%, var(--vignette-edge) 100%)',
        }}
      />
    </div>
  );
};

export default PageBackground;
