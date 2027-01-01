import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface LazyImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  width?: number;
  height?: number;
  eager?: boolean;
  priority?: 'high' | 'low' | 'auto';
}

const LazyImage = ({
  src,
  fallbackSrc,
  alt,
  className,
  wrapperClassName,
  width,
  height,
  eager = false,
  priority = 'auto',
}: LazyImageProps) => {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setCurrentSrc(src);
    setFailed(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      return;
    }
    setFailed(true);
    setLoaded(true);
  };

  return (
    <div
      className={cn('relative overflow-hidden', wrapperClassName)}
      style={{ backgroundColor: 'var(--surface-subtle)' }}
    >
      {!loaded && <div className="absolute inset-0 skeleton-shimmer" aria-hidden="true" />}

      {!failed ? (
        <img
          ref={imgRef}
          src={currentSrc}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
          fetchPriority={priority}
          onLoad={() => setLoaded(true)}
          onError={handleError}
          className={cn(
            'h-full w-full object-cover transition-all duration-700 ease-out',
            loaded ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-[1.03] blur-sm',
            className
          )}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-xs font-mono uppercase tracking-widest text-ink-muted">
          Preview unavailable
        </div>
      )}
    </div>
  );
};

export default LazyImage;
