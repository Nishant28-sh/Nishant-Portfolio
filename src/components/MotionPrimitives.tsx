import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
} from 'framer-motion';

/** Editorial expo-out easing — taut, decisive, zero bouncy slop. */
// eslint-disable-next-line react-refresh/only-export-components
export const STUDIO_EASE = [0.22, 1, 0.36, 1] as const;

interface RevealLineProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/** Masked typographic line reveal inspired by editorial print sites. */
export const RevealLine = ({ children, delay = 0, className = '' }: RevealLineProps) => (
  <span className={`block overflow-hidden ${className}`}>
    <motion.span
      className="block"
      initial={{ y: '108%', opacity: 0.001 }}
      animate={{ y: '0%', opacity: 1 }}
      transition={{ duration: 0.85, delay, ease: STUDIO_EASE }}
    >
      {children}
    </motion.span>
  </span>
);

interface ScrollRuleProps {
  className?: string;
  delay?: number;
}

/** Architectural hairline divider that draws itself across the viewport. */
export const ScrollRule = ({ className = '', delay = 0 }: ScrollRuleProps) => (
  <motion.div
    aria-hidden="true"
    initial={{ scaleX: 0 }}
    whileInView={{ scaleX: 1 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.9, delay, ease: STUDIO_EASE }}
    className={`h-px w-full origin-left ${className}`}
    style={{ backgroundColor: 'var(--surface-border-strong)' }}
  />
);

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}

/** Rolls numbers smoothly into place once scrolled into view. */
export const AnimatedCounter = ({
  value,
  suffix = '',
  prefix = '',
  duration = 1200,
  className = '',
}: AnimatedCounterProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }

    let start: number | null = null;
    let raf = 0;

    const tick = (timestamp: number) => {
      if (start === null) start = timestamp;
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [inView, value, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {display.toLocaleString('en-US')}
      {suffix}
    </span>
  );
};

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/** Tactile magnetic pull on desktop fine pointers. */
export const Magnetic = ({ children, className = '', strength = 0.22 }: MagneticProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 280, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 280, damping: 20, mass: 0.4 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !ref.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
};
