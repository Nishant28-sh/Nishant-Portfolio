import { useEffect, useRef, useState } from 'react';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
  hue: number;
}

let hasPlayedIntro = false;

const ORIGIN_PCT_X = 0.96;
const ORIGIN_PCT_Y = 0.96;

/**
 * 60 FPS Paper Burn Intro optimized for both desktop and mobile GPUs.
 * Zero React re-renders inside the animation loop — mutates DOM/SVG attributes
 * directly via refs, eliminates expensive mobile canvas shadowBlur, and uses
 * a lightweight radial-ember composite on coarse/mobile devices.
 */
const PaperBurnIntro = () => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (hasPlayedIntro) return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasPlayedIntro = true;
      return false;
    }
    return true;
  });

  const [isMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.innerWidth < 768 ||
      window.matchMedia('(pointer: coarse)').matches
    );
  });

  const overlayRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Desktop SVG element refs (mutated directly — zero React re-renders)
  const holeRef = useRef<SVGCircleElement>(null);
  const charOuterRef = useRef<SVGCircleElement>(null);
  const charInnerRef = useRef<SVGCircleElement>(null);
  const emberOuterRef = useRef<SVGCircleElement>(null);
  const emberInnerRef = useRef<SVGCircleElement>(null);

  // Mobile GPU-composited mask overlay ref
  const mobileSheetRef = useRef<HTMLDivElement>(null);

  const rafRef = useRef(0);
  const skipRef = useRef(false);

  const finishIntro = () => {
    if (skipRef.current) return;
    skipRef.current = true;
    hasPlayedIntro = true;
    window.cancelAnimationFrame(rafRef.current);
    if (overlayRef.current) {
      overlayRef.current.style.opacity = '0';
    }
    window.setTimeout(() => setVisible(false), 300);
  };

  useEffect(() => {
    if (!visible) return;

    const burnDuration = isMobile ? 3800 : 5400;
    const ignitionDelay = isMobile ? 280 : 420;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    let W = window.innerWidth;
    let H = window.innerHeight;
    // Cap DPR to 1 on mobile for massive canvas speed win
    const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      if (!canvas || !ctx) return;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const sparks: Spark[] = [];
    const maxR = Math.hypot(W, H) * 1.1;
    let startTime: number | null = null;
    let frameCount = 0;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        finishIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const spawnSparks = (currentPxRadius: number, count: number) => {
      const cx = W * ORIGIN_PCT_X;
      const cy = H * ORIGIN_PCT_Y;
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * (0.95 + Math.random() * 0.62);
        const jitter = (Math.random() - 0.5) * 32;
        const dist = Math.max(10, currentPxRadius + jitter);
        const px = cx + Math.cos(angle) * dist;
        const py = cy + Math.sin(angle) * dist;
        if (px < -16 || px > W + 16 || py < -16 || py > H + 16) continue;

        sparks.push({
          x: px,
          y: py,
          vx: -0.35 - Math.random() * 0.95 + (Math.random() - 0.5) * 0.45,
          vy: -0.8 - Math.random() * 1.75,
          r: 1.0 + Math.random() * 2.0,
          alpha: 0.88 + Math.random() * 0.12,
          life: 0,
          maxLife: isMobile ? 26 + Math.random() * 22 : 38 + Math.random() * 40,
          hue: 20 + Math.random() * 26,
        });
      }
    };

    const tick = (now: number) => {
      if (skipRef.current) return;
      if (startTime === null) startTime = now;
      frameCount += 1;

      const elapsed = now - startTime;
      const activeElapsed = Math.max(0, elapsed - ignitionDelay);
      const t = Math.min(activeElapsed / burnDuration, 1);

      const eased =
        t < 0.22
          ? 1.7 * t * t
          : t < 0.82
          ? 0.082 + ((t - 0.22) / 0.6) * 0.69
          : 0.772 + (1 - Math.pow(1 - (t - 0.82) / 0.18, 2)) * 0.228;

      const currentPct = Math.min(1, eased) * 100;
      const pxRadius = (currentPct / 100) * maxR;

      // Update quote opacity directly via ref
      if (textRef.current) {
        textRef.current.style.opacity = String(
          Math.max(0, 1 - Math.max(0, t - 0.34) * 2.2)
        );
      }

      if (isMobile) {
        // Ultra-fast GPU radial-gradient mask burn with glowing ember & char rim
        if (mobileSheetRef.current) {
          const r = pxRadius.toFixed(1);
          const charEdge = (pxRadius + 22).toFixed(1);
          const emberInner = Math.max(0, pxRadius - 2).toFixed(1);
          const emberMid = (pxRadius + 6).toFixed(1);
          const emberOuter = (pxRadius + 15).toFixed(1);
          const maskVal = `radial-gradient(circle at 96% 96%, transparent ${r}px, rgba(0,0,0,0.92) ${emberOuter}px, #000 ${charEdge}px)`;
          mobileSheetRef.current.style.maskImage = maskVal;
          mobileSheetRef.current.style.webkitMaskImage = maskVal;
          mobileSheetRef.current.style.background = `
            radial-gradient(circle at 96% 96%,
              transparent ${emberInner}px,
              rgba(255, 200, 80, 0.92) ${emberMid}px,
              rgba(255, 96, 12, 0.88) ${emberOuter}px,
              rgba(32, 19, 11, 0.95) ${charEdge}px,
              rgba(108, 68, 34, 0.32) ${(pxRadius + 46).toFixed(1)}px,
              transparent ${(pxRadius + 95).toFixed(1)}px),
            linear-gradient(135deg, #f6f1e6 0%, #eae1d0 65%, #d8ccb5 100%)
          `;
        }
      } else {
        // Desktop SVG turbulence-displaced burn — direct attribute mutation
        const holeR = (currentPct / 100) * 150;
        const charR = holeR + 1.85;
        const emberR = holeR + 0.7;
        const showEmber = currentPct > 0.2 && currentPct < 98 ? '0.95' : '0';

        holeRef.current?.setAttribute('r', holeR.toFixed(2));
        charOuterRef.current?.setAttribute('r', charR.toFixed(2));
        charInnerRef.current?.setAttribute('r', (charR + 1.15).toFixed(2));
        emberOuterRef.current?.setAttribute('r', emberR.toFixed(2));
        emberOuterRef.current?.setAttribute('opacity', showEmber);
        emberInnerRef.current?.setAttribute('r', Math.max(0, emberR - 0.15).toFixed(2));
        emberInnerRef.current?.setAttribute('opacity', showEmber);
      }

      // Draw sparks (NO expensive shadowBlur — use layered soft halo circle instead!)
      if (ctx) {
        ctx.clearRect(0, 0, W, H);
        const shouldSpawn = elapsed > ignitionDelay * 0.45 && t < 0.95;
        if (shouldSpawn && (!isMobile || frameCount % 2 === 0)) {
          spawnSparks(pxRadius, isMobile ? 2 : 3);
        }

        // Cap max active sparks for silky consistency
        if (sparks.length > (isMobile ? 42 : 95)) {
          sparks.splice(0, sparks.length - (isMobile ? 42 : 95));
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.life += 1;
          s.x += s.vx + Math.sin(s.life * 0.22) * 0.3;
          s.y += s.vy;
          s.vy *= 0.99;
          const lifeRatio = 1 - s.life / s.maxLife;
          if (lifeRatio <= 0) {
            sparks.splice(i, 1);
            continue;
          }

          const radiusNow = s.r * (0.55 + lifeRatio * 0.55);
          // Soft outer glow (zero shadowBlur!)
          ctx.beginPath();
          ctx.arc(s.x, s.y, radiusNow * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${s.hue}, 100%, 58%, ${0.24 * lifeRatio})`;
          ctx.fill();

          // Bright ember core
          ctx.beginPath();
          ctx.arc(s.x, s.y, radiusNow, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${s.hue}, 100%, ${62 + lifeRatio * 18}%, ${s.alpha * lifeRatio})`;
          ctx.fill();
        }
      }

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        hasPlayedIntro = true;
        if (overlayRef.current) {
          overlayRef.current.style.opacity = '0';
        }
        window.setTimeout(() => setVisible(false), 300);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, isMobile]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      aria-label="Opening animation"
      style={{ transition: 'opacity 300ms ease-out' }}
      className="fixed inset-0 z-[120] overflow-hidden select-none print:hidden"
    >
      {isMobile ? (
        /* Silky 60 FPS GPU-composited parchment burn sheet for mobile */
        <div
          ref={mobileSheetRef}
          aria-hidden="true"
          className="absolute inset-0 will-change-[mask-image]"
          style={{
            background: 'linear-gradient(135deg, #f6f1e6 0%, #eae1d0 65%, #d8ccb5 100%)',
          }}
        />
      ) : (
        /* Full organic SVG turbulence burn sheet for desktop */
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="parchment-bg" cx="50%" cy="50%" r="72%">
              <stop offset="0%" stopColor="#f6f1e6" />
              <stop offset="68%" stopColor="#eae1d0" />
              <stop offset="100%" stopColor="#d8ccb5" />
            </radialGradient>

            <filter
              id="burn-edge-filter"
              x="-40"
              y="-40"
              width="200"
              height="200"
              filterUnits="userSpaceOnUse"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.065"
                numOctaves="2"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="9"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>

            <mask id="paper-burn-mask">
              <rect x="0" y="0" width="100" height="100" fill="white" />
              <circle
                ref={holeRef}
                cx="96"
                cy="96"
                r="0"
                fill="black"
                filter="url(#burn-edge-filter)"
              />
            </mask>
          </defs>

          <g mask="url(#paper-burn-mask)">
            <rect x="0" y="0" width="100" height="100" fill="url(#parchment-bg)" />

            <circle
              ref={charOuterRef}
              cx="96"
              cy="96"
              r="1.85"
              fill="none"
              stroke="#1b120b"
              strokeWidth="3.8"
              opacity="0.92"
              filter="url(#burn-edge-filter)"
            />
            <circle
              ref={charInnerRef}
              cx="96"
              cy="96"
              r="3"
              fill="none"
              stroke="#5b3416"
              strokeWidth="1.9"
              opacity="0.58"
              filter="url(#burn-edge-filter)"
            />
            <circle
              ref={emberOuterRef}
              cx="96"
              cy="96"
              r="0.7"
              fill="none"
              stroke="#ff6a00"
              strokeWidth="1.05"
              opacity="0"
              filter="url(#burn-edge-filter)"
            />
            <circle
              ref={emberInnerRef}
              cx="96"
              cy="96"
              r="0.55"
              fill="none"
              stroke="#ffd466"
              strokeWidth="0.55"
              opacity="0"
            />
          </g>
        </svg>
      )}

      {/* Letterpress Quote */}
      <div
        ref={textRef}
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6"
      >
        <p className="font-serif italic text-xl sm:text-3xl text-[#5c4a36] max-w-xl leading-snug mb-5">
          &ldquo;Every great system begins on a blank page.&rdquo;
        </p>
        <div className="w-10 h-px bg-[#b45309]/45 mb-5" />
        <p className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.035em] text-[#1c1914]">
          Nishant{' '}
          <span className="font-serif italic font-normal text-[#b45309]">
            Sharma.
          </span>
        </p>
        <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#7a6852] mt-3">
          Software Development Engineer
        </p>
      </div>

      {/* Lightweight Sparks Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      />

      {/* Skip control */}
      <button
        type="button"
        onClick={finishIntro}
        className="fixed bottom-6 left-6 px-4 py-2 rounded-full border border-[#1c1914]/20 bg-[#f6f1e6]/85 hover:bg-[#1c1914] text-[#1c1914] hover:text-[#f6f1e6] font-mono text-[11px] uppercase tracking-[0.18em] transition-colors shadow-sm"
      >
        Skip →
      </button>
    </div>
  );
};

export default PaperBurnIntro;
