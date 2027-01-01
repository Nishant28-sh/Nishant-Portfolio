import { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

const BASE_CORD_HEIGHT = 76; // resting length in px (desktop)
const PULL_THRESHOLD = 36; // px downward drag needed to trigger toggle
const MAX_PULL = 86;

/** Synthesizes a crisp, subtle physical lamp-switch click using Web Audio API. */
const playSwitchClick = () => {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.028);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.032);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.035);
    osc.onended = () => ctx.close().catch(() => {});
  } catch {
    // Audio optional — ignore browser autoplay restrictions
  }
};

/**
 * Tactile hanging lamp pull-cord fixed to the top-right edge.
 * Pull it downward (or tap/click) to snap-toggle between Light and Dark themes.
 */
const ThemePullCord = () => {
  const { theme, toggleTheme } = useTheme();
  const pullY = useMotionValue(0);
  const swayRotate = useMotionValue(0);
  const proximityRotate = useMotionValue(0);
  const smoothProximity = useSpring(proximityRotate, {
    stiffness: 180,
    damping: 10,
    mass: 0.6,
  });
  const totalRotate = useTransform(
    [swayRotate, smoothProximity],
    ([a, b]) => (a as number) + (b as number)
  );
  const [dragging, setDragging] = useState(false);
  const [flash, setFlash] = useState(false);
  const [hovered, setHovered] = useState(false);

  const cordBoxRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ y: number; x: number } | null>(null);
  const lastPointerRef = useRef<{ x: number; t: number } | null>(null);
  const movedDistRef = useRef(0);
  const triggeredRef = useRef(false);
  const draggingRef = useRef(false);

  useEffect(() => {
    draggingRef.current = dragging;
  }, [dragging]);

  // Real proximity breeze & cursor-brush sway physics (zero React re-renders)
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let resetTimer = 0;

    const handleGlobalMove = (e: PointerEvent) => {
      if (draggingRef.current || !cordBoxRef.current) return;

      const rect = cordBoxRef.current.getBoundingClientRect();
      const anchorX = rect.left + rect.width / 2;
      const midY = rect.top + BASE_CORD_HEIGHT * 0.65;

      const dx = e.clientX - anchorX;
      const dy = e.clientY - midY;
      const dist = Math.hypot(dx, dy);

      const now = performance.now();
      let vx = 0;
      if (lastPointerRef.current) {
        const dt = Math.max(8, now - lastPointerRef.current.t);
        vx = (e.clientX - lastPointerRef.current.x) / dt; // px/ms
      }
      lastPointerRef.current = { x: e.clientX, t: now };

      const radius = 140;
      if (dist < radius && e.clientY < rect.bottom + 85) {
        const falloff = Math.pow(1 - dist / radius, 1.3);
        // Gentle repulsion push + air-brush impulse from horizontal cursor velocity
        const pushDir = dx >= 0 ? 1 : -1;
        const brush = Math.max(-16, Math.min(16, -vx * 9));
        const target = Math.max(
          -20,
          Math.min(20, pushDir * falloff * 11 + brush * falloff)
        );
        proximityRotate.set(target);

        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          proximityRotate.set(0);
        }, 160);
      } else {
        proximityRotate.set(0);
      }
    };

    const handlePointerLeaveWindow = () => {
      proximityRotate.set(0);
    };

    window.addEventListener('pointermove', handleGlobalMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeaveWindow);

    return () => {
      window.clearTimeout(resetTimer);
      window.removeEventListener('pointermove', handleGlobalMove);
      document.removeEventListener('mouseleave', handlePointerLeaveWindow);
    };
  }, [proximityRotate]);

  // Dynamic SVG cord length follows the pull handle smoothly
  const cordLength = useTransform(pullY, (v) => BASE_CORD_HEIGHT + Math.max(-6, v));
  const cordPath = useTransform(pullY, (v) => {
    const len = BASE_CORD_HEIGHT + Math.max(-6, v);
    const curve = v < 0 ? 4 : Math.max(0, 1.5 - v * 0.03);
    return `M 12 0 Q ${12 + curve} ${len * 0.52} 12 ${len}`;
  });
  const handleOpacity = useTransform(pullY, [0, PULL_THRESHOLD], [0.85, 1]);

  const fireToggle = () => {
    playSwitchClick();
    toggleTheme();
    setFlash(true);
    window.setTimeout(() => setFlash(false), 380);
  };

  const snapBackWithSway = (velX = 0) => {
    animate(pullY, 0, {
      type: 'spring',
      stiffness: 420,
      damping: 16,
      mass: 0.7,
    });
    const impulse = Math.max(-14, Math.min(14, velX * 0.08 + (Math.random() > 0.5 ? 6 : -6)));
    animate(swayRotate, [impulse, -impulse * 0.55, impulse * 0.25, 0], {
      duration: 1.35,
      ease: 'easeOut',
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    triggeredRef.current = false;
    movedDistRef.current = 0;
    dragStartRef.current = { y: e.clientY, x: e.clientX };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dy = e.clientY - dragStartRef.current.y;
    const dx = e.clientX - dragStartRef.current.x;
    movedDistRef.current = Math.hypot(dx, dy);

    // Rubber-band resistance when pulling past threshold
    const clamped =
      dy <= 0
        ? dy * 0.15
        : dy <= MAX_PULL
        ? dy
        : MAX_PULL + (dy - MAX_PULL) * 0.22;
    pullY.set(clamped);

    // Slight realistic angle following lateral pull
    swayRotate.set(Math.max(-18, Math.min(18, -dx * 0.22)));

    if (!triggeredRef.current && dy >= PULL_THRESHOLD) {
      triggeredRef.current = true;
      fireToggle();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    setDragging(false);
    const dx = dragStartRef.current ? e.clientX - dragStartRef.current.x : 0;
    dragStartRef.current = null;

    // Simple click/tap (minimal drag) also toggles theme effortlessly
    if (!triggeredRef.current && movedDistRef.current < 8) {
      animate(pullY, [0, 32, 0], {
        duration: 0.42,
        ease: [0.22, 1, 0.36, 1],
      });
      fireToggle();
      animate(swayRotate, [6, -3.5, 1.5, 0], { duration: 1.2, ease: 'easeOut' });
      return;
    }

    snapBackWithSway(dx);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fireToggle();
      animate(pullY, [0, 30, 0], { duration: 0.38 });
      animate(swayRotate, [5, -2.5, 0], { duration: 0.9 });
    }
  };

  const isDark = theme === 'dark';

  return (
    <>
      {/* Subtle overhead light pulse when pulled */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: flash ? 0.55 : 0 }}
        transition={{ duration: 0.32 }}
        className="pointer-events-none fixed top-0 right-0 z-[55] w-72 h-72 rounded-full blur-3xl print:hidden"
        style={{
          transform: 'translate(25%, -35%)',
          background: isDark
            ? 'radial-gradient(circle, rgba(229,159,62,0.45) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(255,244,214,0.85) 0%, transparent 70%)',
        }}
      />

      {/* Hanging Pull-Cord Assembly */}
      <div
        ref={cordBoxRef}
        className="fixed top-0 right-3 sm:right-6 lg:right-9 z-[65] flex flex-col items-center select-none pointer-events-none print:hidden"
        onMouseEnter={() => {
          setHovered(true);
          if (!dragging) {
            animate(swayRotate, [5, -3, 1.5, 0], {
              duration: 1.05,
              ease: 'easeOut',
            });
          }
        }}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Brass Ceiling Grommet / Canopy */}
        <div
          aria-hidden="true"
          className="w-5 h-2.5 rounded-b-full border-x border-b border-[var(--surface-border-strong)] shadow-sm"
          style={{
            background: isDark
              ? 'linear-gradient(to bottom, #3a3228, #1d1914)'
              : 'linear-gradient(to bottom, #cbb592, #8f7247)',
          }}
        />

        {/* Swinging Rope + Bead Knob */}
        <motion.div
          style={{
            rotate: totalRotate,
            transformOrigin: 'top center',
          }}
          className="relative flex flex-col items-center pointer-events-auto"
        >
          {/* Braided Cord SVG */}
          <motion.svg
            width="24"
            style={{ height: cordLength }}
            className="overflow-visible pointer-events-none -mt-[1px]"
            aria-hidden="true"
          >
            <motion.path
              d={cordPath}
              fill="none"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="3 2.5"
              style={{
                stroke: isDark ? 'rgba(229, 159, 62, 0.72)' : 'rgba(130, 96, 52, 0.78)',
              }}
            />
            <motion.path
              d={cordPath}
              fill="none"
              strokeWidth="1"
              strokeLinecap="round"
              style={{
                stroke: isDark ? 'rgba(242, 240, 236, 0.25)' : 'rgba(255, 250, 240, 0.45)',
              }}
            />
          </motion.svg>

          {/* Draggable Pull Handle / Finial Knob */}
          <motion.button
            type="button"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
            aria-label={`Pull cord to switch to ${isDark ? 'light' : 'dark'} theme`}
            title={`Pull or click for ${isDark ? 'light' : 'dark'} mode`}
            style={{
              opacity: handleOpacity,
              touchAction: 'none',
            }}
            className={`group -mt-1.5 relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] rounded-full ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {/* Top collar bead */}
            <span
              className="w-2.5 h-2 rounded-full border border-black/15"
              style={{
                background: isDark
                  ? 'linear-gradient(135deg, #f0b35a, #9a6522)'
                  : 'linear-gradient(135deg, #d7b98c, #7a5828)',
              }}
            />

            {/* Main sculpted knob */}
            <span
              className="relative -mt-0.5 w-7 h-9 rounded-full border flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-105"
              style={{
                borderColor: isDark
                  ? 'rgba(240, 179, 90, 0.55)'
                  : 'rgba(130, 96, 52, 0.45)',
                background: isDark
                  ? 'radial-gradient(circle at 35% 30%, #3d352a 0%, #191613 70%)'
                  : 'radial-gradient(circle at 35% 28%, #fffdf8 0%, #ded4c1 72%)',
                boxShadow: isDark
                  ? '0 8px 20px -4px rgba(0,0,0,0.75), 0 0 18px -4px rgba(229,159,62,0.45)'
                  : '0 8px 18px -6px rgba(20,19,17,0.28), inset 0 1px 1px rgba(255,255,255,0.9)',
              }}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.7)]" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#5c4727]" />
              )}
            </span>

            {/* Bottom tassel tip */}
            <span
              className="w-1.5 h-1.5 rounded-full -mt-0.5"
              style={{
                backgroundColor: isDark ? '#e59f3e' : '#8f7247',
              }}
            />

            {/* Subtle hover/drag hint tooltip */}
            <motion.span
              initial={false}
              animate={{
                opacity: hovered || dragging ? 1 : 0,
                x: hovered || dragging ? 0 : 6,
              }}
              transition={{ duration: 0.18 }}
              className="pointer-events-none absolute right-9 top-1/2 -translate-y-1/2 whitespace-nowrap px-2.5 py-1 rounded-full border border-[var(--surface-border-strong)] font-mono text-[10px] uppercase tracking-wider shadow-md"
              style={{
                backgroundColor: 'var(--surface-card-solid)',
                color: 'var(--ink-secondary)',
              }}
            >
              {dragging ? 'Release' : `Pull · ${isDark ? 'Light' : 'Dark'}`}
            </motion.span>
          </motion.button>
        </motion.div>
      </div>
    </>
  );
};

export default ThemePullCord;
