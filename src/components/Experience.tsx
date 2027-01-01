import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { experiences } from '@/data/portfolio';
import { ScrollRule, STUDIO_EASE } from './MotionPrimitives';

const Experience = () => {
  return (
    <section id="experience" className="py-20 sm:py-28 px-4 sm:px-6 scroll-mt-24">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted mb-3">
              (02) — Experience
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink">
              Where I&apos;ve{' '}
              <span
                className="font-serif italic font-normal"
                style={{ color: 'var(--brand-text)' }}
              >
                contributed.
              </span>
            </h2>
          </div>
          <span className="font-mono text-xs text-ink-faint">
            2025 — Present
          </span>
        </div>

        {/* Swiss Editorial Ledger Rows */}
        <div className="divide-y divide-[var(--surface-border)] border-t border-b border-[var(--surface-border-strong)]">
          {experiences.map((exp, index) => (
            <motion.article
              key={`${exp.company}-${exp.date}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.65, delay: index * 0.08, ease: STUDIO_EASE }}
              className="group relative grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 py-8 sm:py-10 px-2 sm:px-4 -mx-2 sm:-mx-4 rounded-xl transition-colors duration-300 hover:bg-[var(--surface-chip)]"
            >
              {/* Date / Type */}
              <div className="md:col-span-3 space-y-1">
                <p className="font-mono text-xs text-ink">{exp.date}</p>
                <p className="font-mono text-[11px] text-ink-faint">
                  {exp.type} · {exp.duration}
                </p>
              </div>

              {/* Role & Summary */}
              <div className="md:col-span-6 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-medium text-ink group-hover:text-[var(--brand-text)] transition-colors">
                      {exp.title}
                    </h3>
                    <p className="text-sm font-medium text-ink-secondary mt-0.5">
                      {exp.company}
                    </p>
                  </div>
                </div>
                <ul className="space-y-1.5">
                  {exp.points.map((point) => (
                    <li
                      key={point}
                      className="text-sm text-ink-muted leading-relaxed"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Skills Column */}
              <div className="md:col-span-3 flex flex-wrap md:justify-end content-start gap-1.5">
                {exp.skills.map((skill) => (
                  <span
                    key={skill}
                    className="theme-chip px-2.5 py-1 rounded-full font-mono text-[10px]"
                  >
                    {skill}
                  </span>
                ))}
                <ArrowUpRight className="hidden md:block w-4 h-4 text-ink-faint opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ml-1 self-center" />
              </div>
            </motion.article>
          ))}
        </div>

        <ScrollRule className="mt-1 opacity-0 pointer-events-none" />
      </div>
    </section>
  );
};

export default Experience;
