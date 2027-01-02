import { Suspense, lazy, useCallback, useState } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import PageBackground from '@/components/PageBackground';
import ScrollProgress from '@/components/ScrollProgress';
import LazySection from '@/components/LazySection';
import PaperBurnIntro from '@/components/PaperBurnIntro';

const CommandPalette = lazy(() => import('@/components/CommandPalette'));

const loadAbout = () => import('@/components/About');
const loadExperience = () => import('@/components/Experience');
const loadSkills = () => import('@/components/Skills');
const loadBanner = () => import('@/components/AtmosphericBanner');
const loadProjects = () => import('@/components/Projects');
const loadAchievements = () => import('@/components/Achievements');
const loadContact = () => import('@/components/Contact');
const loadFooter = () => import('@/components/Footer');

const Index = () => {
  const [commandOpen, setCommandOpen] = useState(false);

  const openCommand = useCallback(() => setCommandOpen(true), []);
  const closeCommand = useCallback(() => setCommandOpen(false), []);

  return (
    <div className="relative min-h-screen bg-canvas text-ink transition-colors duration-300">
      <PaperBurnIntro />
      <ScrollProgress />
      <PageBackground />

      <div className="relative z-10">
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>

        <Header onOpenCommand={openCommand} />

        <main id="main-content">
          <Hero onOpenCommand={openCommand} />

          <LazySection id="about" loader={loadAbout} minHeightClass="min-h-[420px]" />
          <LazySection id="experience" loader={loadExperience} minHeightClass="min-h-[380px]" />
          <LazySection id="skills" loader={loadSkills} minHeightClass="min-h-[420px]" />
          <LazySection loader={loadBanner} minHeightClass="min-h-[240px]" />
          <LazySection id="projects" loader={loadProjects} minHeightClass="min-h-[520px]" />
          <LazySection
            id="achievements"
            loader={loadAchievements}
            minHeightClass="min-h-[360px]"
          />
          <LazySection id="contact" loader={loadContact} minHeightClass="min-h-[460px]" />
        </main>

        <LazySection loader={loadFooter} minHeightClass="min-h-[200px]" rootMargin="360px 0px" />
      </div>

      {commandOpen && (
        <Suspense fallback={null}>
          <CommandPalette open={commandOpen} onClose={closeCommand} />
        </Suspense>
      )}
    </div>
  );
};

export default Index;
