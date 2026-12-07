import React, { useEffect, useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ExperienceSection from './Component/ExperienceSection';
import ScrollProgress from './Component/ScrollProgress';
import StatsSection from './Component/StatsSection';
import { CinematicFooter } from './components/ui/motion-footer';
import SplashScreen from './Component/SplashScreen';
import ErrorBoundary from './Component/ErrorBoundary';
import NotFound from './Component/NotFound';
import SectionDivider from './Component/SectionDivider';

// Blog and admin pages (and the Supabase client they pull in) load only when
// visited, so the home page downloads much less JavaScript.
const BlogPage = lazy(() => import('./Component/BlogPage'));
const BlogPost = lazy(() => import('./Component/BlogPost'));
const AdminLayout = lazy(() => import('./Component/AdminLayout'));
const AdminLogin = lazy(() => import('./Component/AdminLogin'));
const AdminDashboard = lazy(() => import('./Component/AdminDashboard'));
const AdminPosts = lazy(() => import('./Component/AdminPosts'));
const AdminPostEditor = lazy(() => import('./Component/AdminPostEditor'));
const AdminAnalytics = lazy(() => import('./Component/AdminAnalytics'));

function RouteLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]" role="status" aria-label="Loading">
      <div className="w-8 h-8 border-2 border-[#BF00FF]/30 border-t-[#BF00FF] rounded-full animate-spin" />
    </div>
  );
}

gsap.registerPlugin(ScrollTrigger);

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
  const [lenis, setLenis] = useState(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setLenis(createNativeScroller(false));
      return;
    }

    try {
      const lenisInstance = new Lenis({
        lerp: 0.09,            // lower = silkier glide, higher = snappier
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.5,  // touch stays native; this only tunes sync
      });

      // One animation loop for everything: GSAP's ticker drives Lenis,
      // and every Lenis scroll tells ScrollTrigger to update in the same frame.
      lenisInstance.on('scroll', ScrollTrigger.update);
      const tick = (time) => lenisInstance.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      setLenis(lenisInstance);

      return () => {
        gsap.ticker.remove(tick);
        lenisInstance.off('scroll', ScrollTrigger.update);
        lenisInstance.destroy();
      };
    } catch (err) {
      console.error("Lenis init failed:", err);
      setLenis(createNativeScroller(true));
    }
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
          <SectionDivider />
          <ContactSection />
        </main>
        <CinematicFooter />
      </div>
    </LenisContext.Provider>
  );
}

function App() {
  useEffect(() => {
    const blockKeys = (e) => {
      if (e.key === 'F12') { e.preventDefault(); return; }
      if (e.ctrlKey && e.shiftKey && ['I', 'i', 'J', 'j', 'C', 'c'].includes(e.key)) {
        e.preventDefault(); return;
      }
      if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
        e.preventDefault(); return;
      }
    };
    document.addEventListener('keydown', blockKeys);
    const blockContext = (e) => e.preventDefault();
    document.addEventListener('contextmenu', blockContext);
    return () => {
      document.removeEventListener('keydown', blockKeys);
      document.removeEventListener('contextmenu', blockContext);
    };
  }, []);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route path="/" element={<PortfolioPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:id" element={<BlogPost />} />

          <Route path="/gate" element={<AdminLogin />} />
          <Route path="/v1cky" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
          <Route path="/v1cky/posts" element={<AdminLayout><AdminPosts /></AdminLayout>} />
          <Route path="/v1cky/posts/new" element={<AdminLayout><AdminPostEditor /></AdminLayout>} />
          <Route path="/v1cky/posts/edit/:id" element={<AdminLayout><AdminPostEditor /></AdminLayout>} />
          <Route path="/v1cky/analytics" element={<AdminLayout><AdminAnalytics /></AdminLayout>} />

          <Route path="/admin" element={<NotFound />} />
          <Route path="/admin/*" element={<NotFound />} />
          <Route path="/dashboard" element={<NotFound />} />
          <Route path="/panel" element={<NotFound />} />
          <Route path="/cms" element={<NotFound />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
