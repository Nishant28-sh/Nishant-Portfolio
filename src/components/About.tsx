import { motion } from 'framer-motion';
import { profile } from '@/data/portfolio';
import { ScrollRule, STUDIO_EASE } from './MotionPrimitives';

const pillars = [
  {
    index: 'I',
    title: 'Systems over hacks',
    desc: 'MVC & Clean Architecture, rate limiting, Zod schema validation, and structured Morgan/Winston logging baked in from day one.',
  },
  {
    index: 'II',
    title: 'Speed as a feature',
    desc: 'Optimized REST APIs (-30% latency), WebP media, lazy-loaded chunks, and 90+ Lighthouse scores across mobile and desktop.',
  },
  {
    index: 'III',
    title: 'Ship reliably',
    desc: 'Dockerized environments, GitHub Actions CI/CD under 2 minutes, and production hosting on Vercel, Render, Netlify & Atlas.',
  },
];

const About = () => {
  return (
    <section id="about" className="py-24 sm:py-32 px-4 sm:px-6 scroll-mt-24">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-baseline justify-between gap-4 mb-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted">
            (01) — About
          </p>
          <p className="hidden sm:block font-mono text-xs text-ink-faint">
            {profile.degree}
          </p>
        </div>
        <ScrollRule />

        {/* Asymmetric Editorial Statement */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 pt-12 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.75, ease: STUDIO_EASE }}
            className="lg:col-span-7"
          >
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.95rem] font-medium leading-[1.12] tracking-[-0.03em] text-ink text-balance">
              I like software that&apos;s calm on the surface and{' '}
              <span
                className="font-serif italic font-normal"
                style={{ color: 'var(--brand-text)' }}
              >
                obsessively engineered
              </span>{' '}
              underneath.
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.75, delay: 0.12, ease: STUDIO_EASE }}
            className="lg:col-span-5 space-y-5 text-sm sm:text-base text-ink-muted leading-relaxed"
          >
            <p>
              I&apos;m <span className="text-ink font-medium">{profile.name}</span>, studying
              Computer Science &amp; Engineering at{' '}
              <span className="text-ink font-medium">{profile.university}</span> (2023–2027).
              I build full-stack web applications with Java, JavaScript, TypeScript, React.js,
              Node.js, Express.js, and MongoDB.
            </p>
            <p>
              Most recently I built <span className="text-ink font-medium">IDEAS 4.0</span>,
              a university exhibition platform serving 4,000+ users with QR stall routing and
              Bayesian ranking — alongside <span className="text-ink font-medium">Enclave Portal</span>{' '}
              with JWT/Zod security, Groq AI assistance, and Dockerized workflows.
            </p>
          </motion.div>
        </div>

        {/* Hairline Studio Principles */}
        <ScrollRule />
        <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--surface-border)]">
          {pillars.map((pillar, idx) => (
            <motion.div
              key={pillar.index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.65, delay: idx * 0.1, ease: STUDIO_EASE }}
              className="py-8 md:py-10 md:px-8 first:md:pl-0 last:md:pr-0 space-y-3"
            >
              <span
                className="font-serif italic text-xl"
                style={{ color: 'var(--brand-text)' }}
              >
                {pillar.index}.
              </span>
              <h3 className="font-display text-lg font-semibold text-ink">
                {pillar.title}
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">{pillar.desc}</p>
            </motion.div>
          ))}
        </div>
        <ScrollRule />
      </div>
    </section>
  );
};

export default About;
