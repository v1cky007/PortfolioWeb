import React, { useEffect, useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import './index.css';
import './theme.css';
import LandingPage from './Component/LandingPage';
import AboutMe from './Component/AboutMe';
import Navbar from './Component/Navbar';
import SkillsSection from './Component/SkillsSection';
import { ProjectsSection } from './Component/ProjectsSection';
import { ContactSection } from './Component/ContactSection';
import { LenisContext } from './Component/LenisContext';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import ExperienceSection from './Component/ExperienceSection';
import ScrollProgress from './Component/ScrollProgress';
import StatsSection from './Component/StatsSection';
import { CinematicFooter } from './components/ui/motion-footer';
import SplashScreen from './Component/SplashScreen';
import ErrorBoundary from './Component/ErrorBoundary';
import NotFound from './Component/NotFound';
import SectionDivider from './Component/SectionDivider';
import GithubActivity from './Component/GithubActivity';
import { useDocumentTitle } from './hooks/useDocumentTitle';

// Blog pages load only when visited, so the home page downloads less JavaScript.
const BlogPage = lazy(() => import('./Component/BlogPage'));
const BlogPost = lazy(() => import('./Component/BlogPost'));

function RouteLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]" role="status" aria-label="Loading">
      <div className="w-8 h-8 border-2 border-[#BF00FF]/30 border-t-[#BF00FF] rounded-full animate-spin" />
    </div>
  );
}

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Native-scroll stand-in with the same API surface the app uses
// (scrollTo / on / off / start / stop). Used when the user prefers
// reduced motion or Lenis fails to start.
function createNativeScroller(smooth) {
  const handlers = new Map();
  return {
    scrollTo(target, opts = {}) {
      const offset = opts.offset || 0;
      const top =
        typeof target === 'number'
          ? target
          : target.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
    },
    on(event, cb) {
      if (event !== 'scroll') return;
      const h = () => cb({ scroll: window.scrollY });
      handlers.set(cb, h);
      window.addEventListener('scroll', h, { passive: true });
    },
    off(event, cb) {
      const h = handlers.get(cb);
      if (h) window.removeEventListener('scroll', h);
      handlers.delete(cb);
    },
    start() {},
    stop() {},
  };
}

function PortfolioPage() {
  useDocumentTitle(null); // default site title
  // Reduced motion: plain native scrolling, available on the first render.
  const [lenis, setLenis] = useState(() =>
    prefersReducedMotion() ? createNativeScroller(false) : null
  );

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let instance;
    try {
      instance = new Lenis({
        lerp: 0.09,            // lower = silkier glide, higher = snappier
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.5,
        autoRaf: true,         // Lenis runs its own animation loop
      });
    } catch (err) {
      console.error("Lenis init failed:", err);
      instance = createNativeScroller(true);
    }

    // Lenis is an external system: it must be created after mount and
    // destroyed on unmount, so the instance is handed to React from here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(instance);

    return () => instance.destroy?.();
  }, []);

  if (!lenis) return <SplashScreen />;

  return (
    <LenisContext.Provider value={lenis}>
      <div className="min-h-screen relative section-dark text-themed">
        <ScrollProgress />
        <a href="#about" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:bg-white focus:text-black focus:px-4 focus:py-2 focus:rounded">Skip to main content</a>
        <Navbar />
        <main className="relative z-10">
          <LandingPage />
          <SectionDivider variant="wave" />
          <AboutMe />
          <SectionDivider />
          <ExperienceSection />
          <SectionDivider />
          <StatsSection />
          <SectionDivider variant="wave" />
          <SkillsSection />
          <SectionDivider />
          <ProjectsSection />
          <GithubActivity />
          <SectionDivider />
          <ContactSection />
        </main>
        <CinematicFooter />
      </div>
    </LenisContext.Provider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route path="/" element={<PortfolioPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:id" element={<BlogPost />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
      {/* Privacy-friendly page-view stats (no cookies). Enable "Web Analytics" in the Vercel dashboard. */}
      <Analytics />
    </ErrorBoundary>
  );
}

export default App;
