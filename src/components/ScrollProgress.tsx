import { motion, useScroll, useSpring } from 'framer-motion';

const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        background: 'linear-gradient(to right, var(--brand-strong), var(--brand), var(--brand-strong))',
      }}
      className="fixed top-0 left-0 right-0 z-[70] h-[2px] origin-left pointer-events-none"
    />
  );
};

export default ScrollProgress;
