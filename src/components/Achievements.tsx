import { motion } from 'framer-motion';
import { Award, BadgeCheck, Medal, Sparkles, Trophy, Users } from 'lucide-react';
import { achievements, certifications, type AchievementItem } from '@/data/portfolio';
import { ScrollRule, STUDIO_EASE } from './MotionPrimitives';

const kindIcon: Record<AchievementItem['kind'], typeof Trophy> = {
  trophy: Trophy,
  medal: Medal,
  finalist: Sparkles,
  lead: Users,
};

const Achievements = () => {
  return (
    <section id="achievements" className="py-20 sm:py-28 px-4 sm:px-6 scroll-mt-24">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted mb-3">
              (05) — Recognition
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-ink">
              Wins, leadership &amp;{' '}
              <span
                className="font-serif italic font-normal"
                style={{ color: 'var(--brand-text)' }}
              >
                credentials.
              </span>
            </h2>
          </div>
        </div>

        <ScrollRule className="mb-10" />

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Open Typographic Achievement Rows */}
          <div className="lg:col-span-7 divide-y divide-[var(--surface-border)] border-b border-[var(--surface-border)]">
            {achievements.map((item, idx) => {
              const Icon = kindIcon[item.kind];
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.6, delay: idx * 0.07, ease: STUDIO_EASE }}
                  className="group flex items-start justify-between gap-6 py-6 first:pt-0"
                >
                  <div className="flex items-start gap-4">
                    <span
                      className="mt-1 flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
                      style={{ color: 'var(--brand-text)' }}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="space-y-1">
                      <h3 className="font-display text-lg font-medium text-ink group-hover:text-[var(--brand-text)] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-sm text-ink-muted leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-ink-faint flex-shrink-0 mt-1">
                    {item.year}
                  </span>
                </motion.div>
              );
            })}
          </div>

          {/* Certifications Editorial List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.65, delay: 0.12, ease: STUDIO_EASE }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="flex items-center gap-2.5">
              <Award className="w-4 h-4" style={{ color: 'var(--brand-text)' }} />
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
                Certifications
              </h3>
            </div>

            <div className="divide-y divide-[var(--surface-border)] border-t border-b border-[var(--surface-border)]">
              {certifications.map((cert) => (
                <div
                  key={cert.title}
                  className="flex items-start gap-3.5 py-5"
                >
                  <BadgeCheck
                    className="w-4 h-4 mt-1 flex-shrink-0"
                    style={{ color: 'var(--brand-text)' }}
                  />
                  <div>
                    <p className="text-sm font-medium text-ink">{cert.title}</p>
                    <p className="text-xs font-mono text-ink-faint mt-1">
                      {cert.issuer}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Achievements;
