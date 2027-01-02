import { useRef, type ReactNode, type PointerEvent } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import { cn } from '@/lib/utils';

interface Tilt3DProps {
  children: ReactNode;
  className?: string;
  /** Maximum tilt rotation in degrees */
  maxTilt?: number;
  /** Show glossy specular light reflection following the cursor */
  glare?: boolean;
  /** Perspective distance in px */
  perspective?: number;
}

/**
 * Silky 60 FPS GPU-composited 3D tilt container.
 * Uses Framer Motion values + springs directly (zero React re-renders).
 * Automatically inert on coarse touch pointers and prefers-reduced-motion.
 */
const Tilt3D = ({
  children,
  className,
  maxTilt = 8,
  glare = true,
  perspective = 1100,
}: Tilt3DProps) => {
  const ref = useRef<HTMLDivElement>(null);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glareOpacity = useMotionValue(0);

  const smoothRotateX = useSpring(rotateX, { stiffness: 220, damping: 24, mass: 0.5 });
  const smoothRotateY = useSpring(rotateY, { stiffness: 220, damping: 24, mass: 0.5 });
  const smoothGlareX = useSpring(glareX, { stiffness: 240, damping: 28 });
  const smoothGlareY = useSpring(glareY, { stiffness: 240, damping: 28 });
  const smoothGlareOpacity = useSpring(glareOpacity, { stiffness: 260, damping: 30 });

  const glareBg = useMotionTemplate`radial-gradient(circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255, 245, 224, 0.24) 0%, rgba(229, 159, 62, 0.08) 32%, transparent 64%)`;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !ref.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width; // 0..1
    const py = (e.clientY - rect.top) / rect.height; // 0..1

    rotateY.set((px - 0.5) * (maxTilt * 2));
    rotateX.set((0.5 - py) * (maxTilt * 2));
    glareX.set(px * 100);
    glareY.set(py * 100);
    glareOpacity.set(1);
  };

  const handlePointerLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    glareOpacity.set(0);
  };

  return (
    <div
      style={{ perspective: `${perspective}px` }}
      className={cn('relative', className)}
    >
      <motion.div
        ref={ref}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX: smoothRotateX,
          rotateY: smoothRotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative h-full w-full will-change-transform"
      >
        {children}

        {glare && (
          <motion.div
            aria-hidden="true"
            style={{
              background: glareBg,
              opacity: smoothGlareOpacity,
              transform: 'translateZ(24px)',
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-soft-light hidden md:block"
          />
        )}
      </motion.div>
    </div>
  );
};

interface DepthLayerProps {
  children: ReactNode;
  depth?: number;
  className?: string;
}

/** Floats inner elements forward in 3D Z-space inside a Tilt3D wrapper. */
export const DepthLayer = ({ children, depth = 28, className }: DepthLayerProps) => (
  <div
    style={{
      transform: `translateZ(${depth}px)`,
      transformStyle: 'preserve-3d',
    }}
    className={className}
  >
    {children}
  </div>
);

export default Tilt3D;
