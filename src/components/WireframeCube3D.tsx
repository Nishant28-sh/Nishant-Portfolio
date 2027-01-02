import { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

interface WireframeCube3DProps {
  size?: number;
  className?: string;
}

const buildFaces = (half: number) => [
  `translateZ(${half}px)`,
  `rotateY(180deg) translateZ(${half}px)`,
  `rotateY(90deg) translateZ(${half}px)`,
  `rotateY(-90deg) translateZ(${half}px)`,
  `rotateX(90deg) translateZ(${half}px)`,
  `rotateX(-90deg) translateZ(${half}px)`,
];

/**
 * Lightweight, zero-WebGL architectural 3D wireframe sculpture built with
 * pure CSS transform-style: preserve-3d. Nested counter-rotating cubes with
 * subtle pointer tilt give authentic spatial depth in both Light & Dark themes.
 */
const WireframeCube3D = ({ size = 180, className = '' }: WireframeCube3DProps) => {
  const half = size / 2;
  const innerSize = Math.round(size * 0.56);
  const innerHalf = innerSize / 2;

  const shiftX = useMotionValue(0);
  const shiftY = useMotionValue(0);
  const smoothX = useSpring(shiftX, { stiffness: 60, damping: 18 });
  const smoothY = useSpring(shiftY, { stiffness: 60, damping: 18 });

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 26;
      const ny = (e.clientY / window.innerHeight - 0.5) * 22;
      shiftX.set(nx);
      shiftY.set(ny);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [shiftX, shiftY]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ perspective: '900px' }}
    >
      <motion.div
        style={{
          x: smoothX,
          y: smoothY,
          width: size,
          height: size,
          transformStyle: 'preserve-3d',
        }}
        className="relative"
      >
        {/* Outer rotating wireframe cube */}
        <div
          className="absolute inset-0 animate-cube-spin will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {buildFaces(half).map((transform, i) => (
            <div
              key={`outer-${i}`}
              className="absolute inset-0 border border-[var(--brand-border)]"
              style={{
                transform,
                backgroundColor: 'rgba(229, 159, 62, 0.025)',
                backfaceVisibility: 'visible',
              }}
            />
          ))}
        </div>

        {/* Inner counter-rotating core cube */}
        <div
          className="absolute animate-cube-spin-reverse will-change-transform"
          style={{
            width: innerSize,
            height: innerSize,
            top: (size - innerSize) / 2,
            left: (size - innerSize) / 2,
            transformStyle: 'preserve-3d',
          }}
        >
          {buildFaces(innerHalf).map((transform, i) => (
            <div
              key={`inner-${i}`}
              className="absolute inset-0 border border-[var(--surface-border-strong)]"
              style={{
                transform,
                backgroundColor: 'rgba(229, 159, 62, 0.055)',
                backfaceVisibility: 'visible',
              }}
            />
          ))}
        </div>

        {/* Glowing center anchor dot */}
        <div
          className="absolute rounded-full"
          style={{
            width: 8,
            height: 8,
            top: half - 4,
            left: half - 4,
            backgroundColor: 'var(--brand)',
            boxShadow: '0 0 18px 4px var(--brand-soft)',
            transform: 'translateZ(0px)',
          }}
        />
      </motion.div>
    </div>
  );
};

export default WireframeCube3D;
