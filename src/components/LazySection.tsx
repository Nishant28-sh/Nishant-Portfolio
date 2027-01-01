import { ComponentType, ReactNode, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';

interface LazySectionProps {
  id?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  loader: () => Promise<{ default: ComponentType<any> }>;
  fallback?: ReactNode;
  rootMargin?: string;
  minHeightClass?: string;
}

const DefaultSectionSkeleton = ({ minHeightClass = 'min-h-[360px]' }: { minHeightClass?: string }) => (
  <div className={`w-full max-w-6xl mx-auto px-6 py-20 ${minHeightClass}`} aria-hidden="true">
    <div className="space-y-4 mb-10">
      <div className="h-3 w-28 rounded-full skeleton-shimmer" />
      <div className="h-10 w-64 sm:w-80 rounded-xl skeleton-shimmer" />
    </div>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="h-44 rounded-2xl border border-[var(--surface-border)] skeleton-shimmer"
        />
      ))}
    </div>
  </div>
);

/**
 * Defers downloading and mounting below-the-fold sections until they approach
 * the viewport (or when explicitly navigated to via hash link).
 */
const LazySection = ({
  id,
  loader,
  fallback,
  rootMargin = '280px 0px',
  minHeightClass = 'min-h-[360px]',
}: LazySectionProps) => {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (id && window.location.hash === `#${id}`) return true;
    return false;
  });

  const LazyComponent = useMemo(() => lazy(loader), [loader]);

  useEffect(() => {
    if (shouldLoad) return;

    const handleHashChange = () => {
      if (id && window.location.hash === `#${id}`) {
        setShouldLoad(true);
      }
    };

    window.addEventListener('hashchange', handleHashChange);

    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return () => window.removeEventListener('hashchange', handleHashChange);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      observer.disconnect();
    };
  }, [id, rootMargin, shouldLoad]);

  const skeleton = fallback ?? <DefaultSectionSkeleton minHeightClass={minHeightClass} />;

  return (
    <div ref={sentinelRef} id={!shouldLoad ? id : undefined} className="w-full scroll-mt-24">
      {shouldLoad ? (
        <Suspense fallback={skeleton}>
          <LazyComponent />
        </Suspense>
      ) : (
        skeleton
      )}
    </div>
  );
};

export default LazySection;
