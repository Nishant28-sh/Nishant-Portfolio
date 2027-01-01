import { useRef, type ReactNode, type PointerEvent } from 'react';
import { cn } from '@/lib/utils';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  spotlightColor?: string;
}

/**
 * Theme-aware Raycast/Linear-style card with zero React re-renders.
 * Uses CSS variables from the active Obsidian Dark or Alabaster Light theme.
 */
const SpotlightCard = ({
  children,
  className,
  contentClassName,
  spotlightColor = 'var(--brand-soft)',
}: SpotlightCardProps) => {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--card-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--card-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      className={cn(
        'group/spot bento-card bento-card-hover',
        className
      )}
    >
      {/* Interactive radial spotlight layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{
          background: `radial-gradient(420px circle at var(--card-x, 50%) var(--card-y, 50%), ${spotlightColor}, transparent 62%)`,
        }}
      />
      {/* Top specular hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{
          background: 'linear-gradient(to right, transparent, var(--brand-border), transparent)',
        }}
      />
      <div className={cn('relative z-10 h-full', contentClassName)}>{children}</div>
    </div>
  );
};

export default SpotlightCard;
