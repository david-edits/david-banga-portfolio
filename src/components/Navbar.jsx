import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X, Film, Folder, FolderOpen } from 'lucide-react';
import { SOCIAL_LINKS } from '../data/socials';
import { assetUrl } from '../utils/assetUrl';
import ThemeLiquidToggle from './ThemeLiquidToggle';

const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'work', label: 'Work', href: '#work' },
  { id: 'portfolio', label: 'Portfolio', href: '/portfolio', isRoute: true },
  { id: 'live-lab', label: 'Live Lab', href: '#live-lab' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'faqs', label: 'FAQs', href: '#faqs' },
  { id: 'socials', label: 'Socials', href: '#socials' },
];

const SECTION_LABELS = {
  home: 'Home',
  work: 'Work',
  portfolio: 'Portfolio',
  'live-lab': 'Live Lab',
  about: 'About',
  faqs: 'FAQs',
  socials: 'Socials',
  contact: 'Contact',
};

export default function Navbar({ currentRoute = '/', onNavigate, theme = 'dark', onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [socialsOpen, setSocialsOpen] = useState(false);
  const [activeId, setActiveId] = useState(currentRoute === '/portfolio' ? 'portfolio' : 'home');
  const [scrollDir, setScrollDir] = useState('down');
  const [bubbleStyle, setBubbleStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const linkRefs = useRef({});
  const listRef = useRef(null);
  const clickLockUntilRef = useRef(0);
  const hoverCloseTimerRef = useRef(null);
  const socialsCloseTimerRef = useRef(null);
  const lastScrollYRef = useRef(0);

  // Full navbar on Home page or Portfolio page OR whenever hovered; Dynamic Island mode when scrolled past Home
  const isFullBar = currentRoute === '/portfolio' || activeId === 'home' || isHovered;

  useEffect(() => {
    if (currentRoute === '/portfolio') {
      setActiveId('portfolio');
    } else if (activeId === 'portfolio') {
      setActiveId('home');
    }
  }, [currentRoute]);

  const updateBubble = useCallback((id) => {
    const el = linkRefs.current[id];
    const container = listRef.current;
    if (!container) return;
    if (!el) {
      setBubbleStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    const elRect = el.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    if (elRect.width === 0) return;
    setBubbleStyle({
      left: elRect.left - containerRect.left,
      width: elRect.width,
      opacity: 1,
    });
  }, []);

  useEffect(() => {
    updateBubble(activeId);
    const raf = requestAnimationFrame(() => updateBubble(activeId));
    const t1 = setTimeout(() => updateBubble(activeId), 180);
    const t2 = setTimeout(() => updateBubble(activeId), 520);
    const onResize = () => updateBubble(activeId);
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', onResize);
    };
  }, [activeId, isFullBar, updateBubble]);

  // Smooth scroll-spy tracking current section (only on Home route)
  useEffect(() => {
    if (currentRoute === '/portfolio') return;
    const allIds = [...NAV_LINKS.filter((l) => !l.isRoute).map((l) => l.id), 'contact'];
    const handleScroll = () => {
      const y = window.scrollY;
      if (y !== lastScrollYRef.current) {
        setScrollDir(y > lastScrollYRef.current ? 'down' : 'up');
        lastScrollYRef.current = y;
      }

      if (performance.now() < clickLockUntilRef.current) return;

      const triggerY = window.innerHeight * 0.35;
      let current = NAV_LINKS[0].id;

      for (const id of allIds) {
        const sec = document.getElementById(id);
        if (!sec) continue;
        const rect = sec.getBoundingClientRect();
        if (rect.top <= triggerY) {
          current = id;
        }
      }

      setActiveId((prev) => (prev === current ? prev : current));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentRoute]);

  const handleNavEnter = () => {
    if (hoverCloseTimerRef.current) clearTimeout(hoverCloseTimerRef.current);
    setIsHovered(true);
  };

  const handleNavLeave = () => {
    hoverCloseTimerRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 160);
  };

  const handleSocialsEnter = () => {
    if (socialsCloseTimerRef.current) clearTimeout(socialsCloseTimerRef.current);
    setSocialsOpen(true);
  };

  const handleSocialsLeave = () => {
    socialsCloseTimerRef.current = setTimeout(() => {
      setSocialsOpen(false);
    }, 180);
  };

  const handleNavClick = (e, link) => {
    e.preventDefault();
    const id = typeof link === 'string' ? link : link.id;
    const isRoute = typeof link !== 'string' && link.isRoute;

    clickLockUntilRef.current = performance.now() + 1150;
    setActiveId(id);
    setOpen(false);

    if (isRoute) {
      onNavigate?.('/portfolio');
      return;
    }

    if (onNavigate) {
      onNavigate(`#${id}`);
    } else {
      const target = document.getElementById(id);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeLabel = SECTION_LABELS[activeId] || 'Home';

  return (
    <>
      <header className="fixed top-4 left-0 right-0 z-[60] flex items-center justify-center gap-2 px-3 sm:px-6 pointer-events-none">
        {/* Main Navbar / Dynamic Island: on Mobile & Tablet (< lg) stays a smooth consistent Dynamic Island pill; Desktop (lg+) stays untouched */}
        <div
          onMouseEnter={handleNavEnter}
          onMouseLeave={handleNavLeave}
          className={`pointer-events-auto flex justify-center transition-[max-width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] w-full ${
            isFullBar ? 'max-w-[235px] sm:max-w-[260px] lg:max-w-5xl' : 'max-w-[230px] sm:max-w-[245px]'
          }`}
        >
          <nav className="flex w-full items-center justify-between overflow-hidden rounded-full border border-white/15 bg-[#0c0c10]/80 px-3.5 py-2 backdrop-blur-xl shadow-[0_14px_45px_rgba(0,0,0,0.7)] transition-[box-shadow,background-color,border-color] duration-300">
            {/* Brand */}
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, 'home')}
              className="flex shrink-0 items-center gap-2 text-sm font-semibold tracking-tight text-white transition-opacity hover:opacity-90"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#FF5E14] to-[#ff8c42] text-white shadow-[0_0_16px_rgba(255,94,20,0.5)]">
                <Film className="h-3.5 w-3.5" />
              </span>
              <span className="font-display text-sm font-bold tracking-wide sm:text-base">
                DAVID<span className="text-[#FF5E14]">.</span>
              </span>
            </a>

            {/* Compact Dynamic Island Section Pill (always visible on < lg, and on lg+ when scrolled) */}
            <div
              className={`flex items-center gap-2 overflow-hidden transition-all duration-300 ease-out ${
                isFullBar
                  ? 'max-w-[140px] opacity-100 px-2 lg:max-w-0 lg:opacity-0 lg:px-0'
                  : 'max-w-[140px] opacity-100 px-2'
              }`}
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF5E14] shadow-[0_0_8px_#FF5E14]" />
              <span
                key={`${activeId}-${scrollDir}`}
                className="inline-flex overflow-hidden whitespace-nowrap font-mono-tech text-[11px] font-medium uppercase tracking-wider text-white/90"
              >
                {activeLabel.split(' ').map((word, wIdx) => (
                  <span
                    key={wIdx}
                    style={{ animationDelay: `${wIdx * 55}ms` }}
                    className={`inline-block ${
                      scrollDir === 'down' ? 'animate-island-down' : 'animate-island-up'
                    } ${wIdx > 0 ? 'ml-1' : ''}`}
                  >
                    {word}
                  </span>
                ))}
              </span>
            </div>

            {/* Full Desktop Links (lg+ so 768px Tablet never overlaps Socials/Contact) */}
            <ul
              ref={listRef}
              className={`relative hidden lg:flex items-center gap-0.5 overflow-hidden transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isFullBar
                  ? 'max-w-[630px] opacity-100 pointer-events-auto'
                  : 'max-w-0 opacity-0 pointer-events-none'
              }`}
            >
              <div
                aria-hidden="true"
                style={{
                  transform: `translate3d(${bubbleStyle.left}px, 0, 0)`,
                  width: `${bubbleStyle.width}px`,
                  opacity: isFullBar ? bubbleStyle.opacity : 0,
                }}
                className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-full border border-white/25 bg-gradient-to-b from-white/20 via-white/10 to-[#FF5E14]/20 backdrop-blur-xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_4px_20px_rgba(255,94,20,0.28)] transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />

              {NAV_LINKS.map((link) => {
                const isActive = activeId === link.id;
                const resolvedHref = link.isRoute
                  ? assetUrl('/portfolio')
                  : currentRoute === '/portfolio'
                  ? assetUrl(`/#${link.id}`)
                  : link.href;
                return (
                  <li key={link.href} className="relative z-10">
                    <a
                      ref={(el) => {
                        linkRefs.current[link.id] = el;
                      }}
                      href={resolvedHref}
                      onClick={(e) => handleNavClick(e, link)}
                      className={`block whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors duration-200 ${
                        isActive ? 'text-white' : 'text-white/65 hover:text-white'
                      }`}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>

            {/* Right Socials + Contact CTA (lg+) & Mobile/Tablet Toggle */}
            <div className="flex shrink-0 items-center gap-2">
              <div
                className={`hidden lg:flex items-center gap-2 overflow-hidden transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isFullBar
                    ? 'max-w-[260px] opacity-100 pointer-events-auto'
                    : 'max-w-0 opacity-0 pointer-events-none'
                }`}
              >
                <div className="hidden items-center gap-1.5 xl:flex">
                  {SOCIAL_LINKS.map((social) => {
                    const Icon = social.icon;
                    return (
                      <a
                        key={social.name}
                        href={social.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={social.name}
                        title={`${social.name} (${social.handle})`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] transition-all duration-200 hover:scale-105 hover:border-[#FF5E14]/60 hover:bg-[#FF5E14]/15 hover:shadow-[0_0_16px_rgba(255,94,20,0.4)]"
                      >
                        <Icon className="h-4 w-4" />
                      </a>
                    );
                  })}
                </div>

                <a
                  href={currentRoute === '/portfolio' ? assetUrl('/#contact') : '#contact'}
                  onClick={(e) => handleNavClick(e, 'contact')}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FF5E14] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-[0_0_24px_rgba(255,94,20,0.45)] transition-all duration-200 hover:bg-[#ff7332] hover:shadow-[0_0_32px_rgba(255,94,20,0.7)]"
                >
                  Contact
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label="Toggle Menu"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white lg:hidden"
              >
                {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </nav>
        </div>

        {/* Backdrop tap-to-close for Mobile/Tablet Drawer */}
        <div
          onClick={() => setOpen(false)}
          className={`fixed inset-0 z-[-1] bg-black/45 backdrop-blur-xs transition-opacity duration-300 lg:hidden ${
            open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
          }`}
        />

        {/* Mobile/Tablet Drawer (always mounted for silky-smooth open/close transition, lg+ hidden) */}
        <div
          className={`fixed top-16 left-4 right-4 mx-auto max-w-md origin-top rounded-3xl border border-white/15 bg-[#0c0c10]/92 p-4 backdrop-blur-2xl shadow-[0_24px_60px_rgba(0,0,0,0.85)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
            open
              ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none -translate-y-3 scale-95 opacity-0'
          }`}
        >
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              const resolvedHref = link.isRoute
                ? assetUrl('/portfolio')
                : currentRoute === '/portfolio'
                ? assetUrl(`/#${link.id}`)
                : link.href;
              return (
                <a
                  key={link.href}
                  href={resolvedHref}
                  onClick={(e) => handleNavClick(e, link)}
                  className={`rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'border border-white/25 bg-gradient-to-b from-white/20 via-white/10 to-[#FF5E14]/20 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]'
                      : 'text-white/75 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, 'contact')}
              className="mt-1.5 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#FF5E14] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-[0_0_20px_rgba(255,94,20,0.45)]"
            >
              Contact David
              <ArrowUpRight className="h-4 w-4" />
            </a>

            <div className="mt-2 flex items-center justify-center gap-3 border-t border-white/10 pt-3">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.name}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 hover:border-[#FF5E14]"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Apple Liquid Glass Dark / Light Toggle Pill — always visible on Mobile, Tablet & Desktop */}
        <div className="pointer-events-auto shrink-0">
          <ThemeLiquidToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </header>

      {/* Top-Right Floating Socials Folder (appears when scrolled past Home on lg+ desktop, opens downward with zero hover gap!) */}
      <div
        onMouseEnter={handleSocialsEnter}
        onMouseLeave={handleSocialsLeave}
        className={`fixed top-4 right-5 z-[65] hidden lg:block transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          !isFullBar
            ? 'translate-y-0 scale-100 opacity-100 pointer-events-auto'
            : '-translate-y-3 scale-90 opacity-0 pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={() => setSocialsOpen((v) => !v)}
          className="flex items-center gap-2 rounded-full border border-white/15 bg-[#0c0c10]/85 px-3.5 py-2 text-xs font-medium text-white/90 backdrop-blur-2xl shadow-[0_14px_45px_rgba(0,0,0,0.75)] transition-all duration-200 hover:border-[#FF5E14]/60"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF5E14]/20 text-[#FF7A2F]">
            {socialsOpen ? (
              <FolderOpen className="h-3.5 w-3.5" />
            ) : (
              <Folder className="h-3.5 w-3.5" />
            )}
          </span>
          <span className="font-mono-tech text-[11px] uppercase tracking-wider">Socials</span>
        </button>

        {/* Seamless Downward Hover Bridge + Liquid-Glass Popover */}
        <div
          className={`absolute top-full right-0 pt-2.5 w-52 origin-top-right transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            socialsOpen
              ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none -translate-y-2 scale-95 opacity-0'
          }`}
        >
          <div className="rounded-2xl border border-white/20 bg-[#0d0d13]/92 p-2 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
            <div className="px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-white/45">
              Connect with David
            </div>
            <div className="mt-1 flex flex-col gap-1">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl px-2.5 py-2 text-xs text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span className="font-medium">{social.name}</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#FF7A2F]" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
