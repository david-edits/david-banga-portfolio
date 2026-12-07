import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { SOCIAL_LINKS } from './data/socials';
import IntroOverlay from './components/IntroOverlay';
import SpideyGreeter from './components/SpideyGreeter';
import AppleCursor from './components/AppleCursor';
import FluidBackground from './components/FluidBackground';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import WorkflowMarquee from './components/WorkflowMarquee';
import WorkSection from './components/WorkSection';
import LiveProjectsLab from './components/LiveProjectsLab';
import AboutSoftwareSection from './components/AboutSoftwareSection';
import FaqSection from './components/FaqSection';
import ContactSection from './components/ContactSection';
import PortfolioPage from './components/PortfolioPage';
import AiChatbot from './components/AiChatbot';

const BASE_PREFIX = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

function getNormalizedRoute() {
  let path = window.location.pathname.toLowerCase();
  if (BASE_PREFIX && path.startsWith(BASE_PREFIX.toLowerCase())) {
    path = path.slice(BASE_PREFIX.length) || '/';
  }
  if (path === '/portfolio' || path === '/porfolio') return '/portfolio';
  return '/';
}

export default function App() {
  const lenisRef = useRef(null);
  const [route, setRoute] = useState(getNormalizedRoute);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('david_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [introBlurred, setIntroBlurred] = useState(() => getNormalizedRoute() === '/');
  const [introDone, setIntroDone] = useState(() => getNormalizedRoute() !== '/');

  useEffect(() => {
    const isLight = theme === 'light';
    document.documentElement.classList.toggle('light', isLight);
    try {
      localStorage.setItem('david_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const handleIntroReveal = useCallback(() => setIntroBlurred(false), []);
  const handleIntroDone = useCallback(() => {
    setIntroBlurred(false);
    setIntroDone(true);
  }, []);

  const navigateTo = useCallback(
    (target) => {
      if (target === '/portfolio') {
        const portfolioUrl = `${BASE_PREFIX}/portfolio`;
        if (window.location.pathname !== portfolioUrl) {
          window.history.pushState({}, '', portfolioUrl);
        }
        setRoute('/portfolio');
        setIntroBlurred(false);
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }

      const scrollSection = () => {
        const el = document.querySelector(target);
        if (!el) return;
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el, { offset: -72, duration: 1.1 });
        } else {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };

      if (route !== '/') {
        const homeUrl = `${BASE_PREFIX}/`;
        window.history.pushState({}, '', homeUrl);
        setRoute('/');
        setIntroBlurred(false);
        setTimeout(scrollSection, 60);
      } else {
        scrollSection();
      }
    },
    [route]
  );

  useEffect(() => {
    const onPopState = () => {
      const next = getNormalizedRoute();
      setRoute(next);
      setIntroBlurred(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    let lenis = null;
    let rafId = 0;

    if (isFinePointer) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      function raf(time) {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      }
      rafId = requestAnimationFrame(raf);
    }

    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      e.preventDefault();
      navigateTo(targetId);
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('click', handleAnchorClick);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, [navigateTo]);

  return (
    <div className="relative min-h-screen bg-[#070709] text-white" style={{ overflowX: 'clip' }}>
      {route === '/' && (
        <IntroOverlay onReveal={handleIntroReveal} onDone={handleIntroDone} />
      )}
      <SpideyGreeter active={route === '/' && introDone} />
      <FluidBackground theme={theme} />
      <AppleCursor />
      <Navbar currentRoute={route} onNavigate={navigateTo} theme={theme} onToggleTheme={toggleTheme} />

      <main
        style={
          introBlurred
            ? {
                filter: 'blur(14px)',
                transition: 'filter 1100ms cubic-bezier(0.16, 1, 0.3, 1)',
              }
            : {
                transition: 'filter 1100ms cubic-bezier(0.16, 1, 0.3, 1)',
              }
        }
        className="relative z-10"
      >
        {route === '/portfolio' ? (
          <PortfolioPage onGoHome={() => navigateTo('#home')} />
        ) : (
          <>
            <HeroSection />

            <WorkflowMarquee label="Consistent Editing & AI Production Stack" />

            <WorkSection />

            <WorkflowMarquee reverse label="From Raw Log To Cinema Finish" />

            <LiveProjectsLab />

            <AboutSoftwareSection />

            <WorkflowMarquee label="DaVinci Resolve • After Effects • Premiere • Higgsfield • Claude • ChatGPT" />

            <FaqSection />

            <ContactSection />
          </>
        )}
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-[#050507]/85 pt-8 pb-20 text-center text-xs text-white/45 backdrop-blur-md lg:py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 lg:flex-row lg:px-6 lg:pr-36">
          <span>© {new Date().getFullYear()} David Banga. All rights reserved.</span>
          <div className="flex items-center gap-3">
            {SOCIAL_LINKS.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.name}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] transition-transform hover:scale-110 hover:border-[#FF5E14]/60"
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
          <span className="font-mono-tech text-[11px] text-white/40">
            CRAFTED FOR CINEMA, SHORT-FORM & AI STORYTELLING
          </span>
        </div>
      </footer>

      <AiChatbot />
    </div>
  );
}
