import { useEffect, useRef, useState } from 'react';
import { FolderOpen, Folder, ArrowUpRight } from 'lucide-react';
import { SOCIAL_LINKS } from '../data/socials';

/**
 * Transparent Liquid-Glass 3D Orbit Folder.
 * - Desktop: hover orbits in 3D & fans out cards; leave springs back & closes.
 * - Mobile/Touch: tap toggles open/closed, and tapping outside or scrolling away auto-closes cleanly.
 */
export default function SocialsFolder() {
  const stageRef = useRef(null);
  const folderRef = useRef(null);
  const glareRef = useRef(null);
  const orbitRafRef = useRef(0);
  const pendingOrbitRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Auto-close pinned folder when tapping outside on mobile/desktop
  useEffect(() => {
    if (!pinned) return;
    const handleOutside = (e) => {
      if (stageRef.current && !stageRef.current.contains(e.target)) {
        setPinned(false);
        setHovered(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [pinned]);

  const isOpen = hovered || pinned;

  const fanTransforms = isMobile
    ? [
        'translate3d(-98px, -118px, 45px) rotate(-9deg)',
        'translate3d(0px, -138px, 60px) rotate(0deg)',
        'translate3d(98px, -118px, 45px) rotate(9deg)',
      ]
    : [
        'translate3d(-126px, -124px, 55px) rotate(-10deg)',
        'translate3d(0px, -148px, 75px) rotate(0deg)',
        'translate3d(126px, -124px, 55px) rotate(10deg)',
      ];

  const isFineHover = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const handleMouseEnter = () => {
    if (!isFineHover()) return;
    setHovered(true);
  };

  const handleMouseMove = (e) => {
    if (!isFineHover()) return;
    pendingOrbitRef.current = { clientX: e.clientX, clientY: e.clientY };
    if (orbitRafRef.current) return;

    orbitRafRef.current = requestAnimationFrame(() => {
      orbitRafRef.current = 0;
      const coords = pendingOrbitRef.current;
      const el = stageRef.current;
      if (!coords || !el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (coords.clientX - rect.left) / rect.width;
      const py = (coords.clientY - rect.top) / rect.height;

      const ry = (px - 0.5) * 48;
      const rx = (0.5 - py) * 34;

      if (folderRef.current) {
        folderRef.current.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(circle 220px at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255, 94, 20, 0.25), rgba(255,255,255,0.04) 55%, transparent 80%)`;
      }
    });
  };

  const handleMouseLeave = () => {
    if (orbitRafRef.current) {
      cancelAnimationFrame(orbitRafRef.current);
      orbitRafRef.current = 0;
    }
    pendingOrbitRef.current = null;
    setHovered(false);
    if (folderRef.current) {
      folderRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
    if (glareRef.current) {
      glareRef.current.style.background =
        'radial-gradient(circle 220px at 50% 50%, rgba(255, 94, 20, 0.25), rgba(255,255,255,0.04) 55%, transparent 80%)';
    }
  };

  return (
    <div id="socials" className="mt-20 flex flex-col items-center scroll-mt-28">
      <div className="mb-3 text-center font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF7A2F]">
        {isMobile ? 'Tap Folder to Open • Tap Outside to Close' : 'Move Cursor to 3D Orbit • Click to Pin Open'}
      </div>

      {/* 3D Orbit Stage */}
      <div
        ref={stageRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative flex h-80 w-full max-w-lg items-end justify-center pb-12 select-none"
        style={{ perspective: '1200px' }}
      >
        {/* Orbiting & Floating 3D Folder */}
        <div
          ref={folderRef}
          onClick={() => setPinned((v) => !v)}
          data-cursor="inspect"
          className={`relative cursor-pointer preserve-3d will-change-transform ${isOpen ? '' : 'animate-float-air'}`}
          style={{
            transform: 'rotateX(0deg) rotateY(0deg)',
            transition: hovered
              ? 'transform 90ms linear'
              : 'transform 550ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Back Transparent Liquid-Glass Folder Plate */}
          <div
            style={{ transform: 'translateZ(-16px)' }}
            className="socials-folder-back relative h-40 w-60 rounded-3xl border border-white/25 bg-white/[0.05] backdrop-blur-2xl shadow-[0_30px_80px_rgba(0,0,0,0.75),inset_0_1px_1px_rgba(255,255,255,0.45)] preserve-3d sm:h-44 sm:w-68"
          >
            {/* Liquid Folder Tab */}
            <div className="socials-folder-tab absolute -top-4 left-0 h-6 w-24 rounded-t-2xl border-t border-l border-r border-white/25 bg-white/[0.08] backdrop-blur-2xl sm:w-28" />

            {/* Specular Liquid Refraction */}
            <div
              ref={glareRef}
              className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300"
              style={{
                opacity: isOpen ? 1 : 0.35,
                background:
                  'radial-gradient(circle 220px at 50% 50%, rgba(255, 94, 20, 0.25), rgba(255,255,255,0.04) 55%, transparent 80%)',
              }}
            />

            {/* Popping Real-Logo Social Cards */}
            <div className="absolute inset-0 flex items-center justify-center preserve-3d">
              {SOCIAL_LINKS.map((social, idx) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      transform: isOpen
                        ? fanTransforms[idx] || 'translate3d(0, -130px, 60px)'
                        : `translate3d(${(idx - 1) * 12}px, ${-8 - idx * 3}px, ${idx * 4}px) scale(0.84)`,
                      opacity: isOpen ? 1 : 0.7,
                      transitionDelay: isOpen ? `${idx * 50}ms` : '0ms',
                    }}
                    className={`absolute flex w-24 flex-col items-center rounded-2xl border border-white/25 bg-[#101016]/85 p-2.5 text-center backdrop-blur-2xl shadow-[0_18px_40px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.3)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#FF5E14] hover:shadow-[0_0_30px_rgba(255,94,20,0.55)] sm:w-30 sm:p-3.5 ${
                      isOpen ? 'pointer-events-auto z-30' : 'pointer-events-none z-10'
                    }`}
                  >
                    <Icon className="h-8 w-8 drop-shadow-[0_6px_14px_rgba(0,0,0,0.6)] sm:h-9 sm:w-9" />
                    <span className="mt-1.5 text-[11px] font-semibold text-white sm:mt-2 sm:text-xs">
                      {social.name}
                    </span>
                    <span className="mt-0.5 inline-flex items-center gap-0.5 text-[9px] text-white/60 sm:text-[10px]">
                      {social.handle}
                      <ArrowUpRight className="h-2.5 w-2.5 text-[#FF5E14]" />
                    </span>
                  </a>
                );
              })}
            </div>

            {/* Front Liquid-Glass Flap (richer dark frost when closed so inner cards never bleed through text) */}
            <div
              style={{
                transformOrigin: 'bottom center',
                transform: isOpen
                  ? 'translateZ(26px) rotateX(-38deg) translateY(8px)'
                  : 'translateZ(18px) rotateX(0deg)',
              }}
              className={`socials-folder-flap relative z-20 flex h-full w-full flex-col items-center justify-center rounded-3xl border border-white/30 backdrop-blur-2xl shadow-[inset_0_1px_2px_rgba(255,255,255,0.55),0_20px_50px_rgba(0,0,0,0.45)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isOpen
                  ? 'socials-folder-flap-open bg-gradient-to-br from-white/[0.14] via-[#101016]/75 to-[#FF5E14]/[0.1]'
                  : 'bg-gradient-to-br from-[#191922]/95 via-[#0f0f15]/95 to-[#09090d]/95'
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/10 text-[#FF7A2F] backdrop-blur-md shadow-[0_0_24px_rgba(255,94,20,0.35)]">
                {isOpen ? <FolderOpen className="h-5 w-5" /> : <Folder className="h-5 w-5" />}
              </div>
              <div className="mt-2.5 font-display text-sm font-bold tracking-widest uppercase text-white">
                Socials
              </div>
              <div className="font-mono-tech text-[10px] text-white/60">
                {isOpen ? 'IG • BEHANCE • LINKEDIN' : 'LIQUID 3D ARCHIVE'}
              </div>
            </div>
          </div>
        </div>

        {/* Breathing Air Shadow below floating folder */}
        <div className="animate-float-shadow pointer-events-none absolute bottom-2 h-4 w-52 rounded-full bg-[#FF5E14]/25 blur-md" />
      </div>
    </div>
  );
}
