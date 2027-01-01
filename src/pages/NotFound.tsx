import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-6 text-ink">
      <div className="bento-card max-w-md w-full p-10 text-center space-y-5">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-[var(--brand-text)]">
          Error 404
        </p>
        <h1 className="text-4xl font-bold font-display text-ink">Page not found</h1>
        <p className="text-sm text-ink-muted">
          The route <code className="text-ink-secondary">{location.pathname}</code> doesn&apos;t
          exist on this portfolio.
        </p>
        <Link
          to="/"
          className="btn-brand inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
