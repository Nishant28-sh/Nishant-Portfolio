import { Suspense, lazy } from 'react';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider, useTheme } from '@/components/ThemeProvider';
import ThemePullCord from '@/components/ThemePullCord';

const Office3D = lazy(() => import('./pages/Office3D'));
const Index = lazy(() => import('./pages/Index'));
const Resume = lazy(() => import('./pages/Resume'));
const NotFound = lazy(() => import('./pages/NotFound'));

const RouteFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-canvas">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-brand/25 border-t-brand animate-spin" />
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-ink-muted">
        Loading
      </span>
    </div>
  </div>
);

const AppShell = () => {
  const { theme } = useTheme();
  return (
    <>
      <Sonner position="bottom-right" theme={theme} richColors />
      <ThemePullCord />
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Office3D />} />
            <Route path="/office" element={<Office3D />} />
            <Route path="/classic" element={<Index />} />
            <Route path="/resume" element={<Resume />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  );
};

const App = () => (
  <ThemeProvider>
    <AppShell />
  </ThemeProvider>
);

export default App;
