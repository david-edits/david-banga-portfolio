import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Play, Sparkles, Sliders, Volume2, Scissors, X } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import TimeGreetingBanner from './TimeGreetingBanner';
import Tilt3DCard from './Tilt3DCard';
import KineticHeading from './KineticHeading';

const HERO_QUOTES = [
  '“Every frame is a decision. Rhythm, sound, and color turn raw footage into pure emotion.”',
  '“Editing is the final rewrite—where timing, pacing, and sound give a story its heartbeat.”',
  '“Great cuts don’t just show what happened; they make the audience feel every second.”',
  '“From raw log to cinema finish—storytelling lives in the space between two frames.”',
  '“Visuals catch the eye, but rhythm and sound design lock the viewer in.”',
];

function Scroll3DShowreel() {
  const stageRef = useRef(null);
  const cardRef = useRef(null);
  const hoverTiltRef = useRef({ x: 0, y: 0 });
  const [reelOpen, setReelOpen] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const card = cardRef.current;
    if (!stage || !card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;

    const updateTransform = () => {
      rafId = 0;
      const rect = stage.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const center = rect.top + rect.height / 2;
      const rawP = (center - vh / 2) / (vh * 0.72);
      const p = Math.max(-1, Math.min(1, rawP));

      const rotX = p * 15 + hoverTiltRef.current.x;
      const rotY = p * -8 + hoverTiltRef.current.y;
      const transY = p * 24;
      const scale = 1 - Math.abs(p) * 0.06;

      card.style.transform = `perspective(900px) translate3d(0, ${transY.toFixed(1)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(${scale.toFixed(3)}, ${scale.toFixed(3)}, 1)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateTransform);
    };

    updateTransform();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    card.__update3D = onScroll;

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handlePointerMove = (e) => {
    const card = cardRef.current;
    if (!card || !window.matchMedia('(pointer: fine)').matches) return;
    const rect = card.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    hoverTiltRef.current = { x: -ny * 10, y: nx * 10 };
    card.__update3D?.();
  };

  const handlePointerLeave = () => {
    hoverTiltRef.current = { x: 0, y: 0 };
    cardRef.current?.__update3D?.();
  };

  return (
    <>
      <div ref={stageRef} className="mt-12 sm:mt-16">
        <div
          ref={cardRef}
          onMouseMove={handlePointerMove}
          onMouseLeave={handlePointerLeave}
          onClick={() => setReelOpen(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setReelOpen(true);
            }
          }}
          data-cursor="play"
          className="group relative mx-auto max-w-4xl cursor-pointer overflow-hidden rounded-[24px] border border-white/15 bg-[#0b0b0f] shadow-[0_32px_90px_rgba(0,0,0,0.85)] will-change-transform transition-[border-color,box-shadow] duration-300 hover:border-[#FF5E14]/60 hover:shadow-[0_32px_95px_rgba(255,94,20,0.22)]"
        >
          <div className="relative aspect-video w-full overflow-hidden rounded-[24px]">
            <video
              src={`${assetUrl('/demo-reel.mp4')}#t=0.2`}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/65 via-transparent to-black/25" />

            {/* Top-right PLAY REEL pill (Framer-inspired) */}
            <div className="pointer-events-none absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#070709] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-105">
              <Play className="h-3 w-3 fill-[#070709]" />
              Play Reel
            </div>

            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white/80">
              <span className="font-mono-tech uppercase tracking-widest text-[10px] sm:text-[11px]">
                Showreel • 3D Scroll Stage
              </span>
              <span className="hidden font-mono-tech text-[11px] text-white/55 sm:inline">
                Click for Full Sound
              </span>
            </div>
          </div>
        </div>
      </div>

      {reelOpen && (
        <div
          onClick={() => setReelOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#0b0b0f] shadow-[0_30px_90px_rgba(0,0,0,0.95)]"
          >
            <button
              type="button"
              onClick={() => setReelOpen(false)}
              aria-label="Close showreel"
              className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:bg-[#FF5E14]"
            >
              <X className="h-4 w-4" />
            </button>
            <video
              src={assetUrl('/demo-reel.mp4')}
              controls
              autoPlay
              playsInline
              className="aspect-video w-full bg-black"
            />
          </div>
        </div>
      )}
    </>
  );
}

export default function HeroSection() {
  const heroQuote = useMemo(
    () => HERO_QUOTES[Math.floor(Math.random() * HERO_QUOTES.length)],
    []
  );
  return (
    <section
      id="home"
      className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24"
    >
      {/* Atmospheric warm orange halo & volumetric beams (from references) */}
      <div className="hero-beam absolute inset-0" />
      <div className="hero-halo-ring absolute top-16 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full opacity-55 sm:h-[580px] sm:w-[580px]" />
      <div
        className="pointer-events-none absolute -top-24 left-1/4 h-[520px] w-[260px] rotate-[28deg] bg-gradient-to-b from-white/[0.06] via-[#FF5E14]/[0.05] to-transparent blur-2xl"
      />
      <div
        className="pointer-events-none absolute -top-10 right-1/5 h-[480px] w-[220px] -rotate-[24deg] bg-gradient-to-b from-[#FF5E14]/[0.08] via-white/[0.03] to-transparent blur-2xl"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {/* Time-based Greeting */}
        <div className="mb-8 flex justify-center">
          <TimeGreetingBanner />
        </div>

        {/* Main Hero Grid: Left Headline + CTAs, Right 3D Portrait & Quote Card */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 text-center lg:col-span-7 lg:text-left">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#FF5E14]/35 bg-[#FF5E14]/10 px-3.5 py-1 text-xs font-medium text-[#FF7A2F]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Video Editor • Filmmaker • AI-Driven Content</span>
            </div>

            <KineticHeading
              as="h1"
              className="font-display text-3xl font-extrabold uppercase leading-[1.15] tracking-tight text-white sm:text-5xl sm:leading-[1.08] lg:text-6xl"
              segments={[
                { text: 'Editing Stories' },
                { text: 'That Command', className: 'text-[#FF5E14]', accentOnHover: true },
                { text: 'Attention' },
              ]}
            />

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg lg:mx-0">
              I’m <span className="font-semibold text-white">David Banga</span> — transforming raw
              footage into high-retention short-form reels, cinema ads, luxury brand visuals, and
              AI-powered storytelling.
            </p>

            {/* Reference-inspired Dual CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <a
                href="#live-lab"
                className="group inline-flex items-center gap-2 rounded-full bg-[#FF5E14] px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-white shadow-[0_0_30px_rgba(255,94,20,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ff7332] hover:shadow-[0_0_40px_rgba(255,94,20,0.75)]"
              >
                Explore Live Lab
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <a
                href="#work"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/[0.1]"
              >
                <Play className="h-4 w-4 fill-[#FF5E14] text-[#FF5E14]" />
                View Client Work
              </a>
            </div>

            {/* Quick Niche Highlights */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/55 lg:justify-start">
              <span>• Short-Form & Reels</span>
              <span>• Commercial & Cinema Ads</span>
              <span>• Real Estate & Luxury Tiles</span>
              <span>• AI-Gen Filmmaking</span>
            </div>
          </div>

          {/* Right: 3D Depth Portrait + Editing Quote Card */}
          <div className="min-w-0 lg:col-span-5">
            <Tilt3DCard
              maxTilt={10}
              data-cursor="inspect"
              className="mx-auto w-full max-w-[340px] sm:max-w-md rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.08] to-[#0c0c10]/95 p-3 shadow-[0_30px_80px_rgba(0,0,0,0.85)] transition-all duration-300 hover:border-[#FF5E14]/60 hover:shadow-[0_0_55px_rgba(255,94,20,0.35)]"
            >
              <div className="relative overflow-hidden rounded-2xl bg-[#0b0b0f]">
                <img
                  src={assetUrl('/david-portrait.jpg')}
                  alt="David Banga — Video Editor and Filmmaker"
                  className="aspect-[4/3] w-full object-cover object-center transition-transform duration-500 hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent sm:from-[#070709] sm:via-[#070709]/25" />

                {/* Floating 3D Layer Badge */}
                <div
                  style={{ transform: 'translateZ(28px)' }}
                  className="absolute top-3 left-3 flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[10px] font-medium text-white backdrop-blur-md sm:py-1.5 sm:text-[11px]"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  David Banga • Director & Editor
                </div>

                {/* Quote Overlay on sm+; stacked cleanly below photo on mobile so photo is never cropped */}
                <div
                  style={{ transform: 'translateZ(36px)' }}
                  className="mt-2.5 rounded-2xl border border-white/12 bg-black/75 p-3.5 backdrop-blur-xl sm:absolute sm:right-3 sm:bottom-3 sm:left-3 sm:mt-0 sm:p-4"
                >
                  <p className="text-xs font-medium italic leading-relaxed text-white/90">
                    {heroQuote}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#FF7A2F]">
                    <span className="font-mono-tech uppercase tracking-wider">Edit Philosophy</span>
                    <span className="font-mono-tech text-white/50">24FPS / 4K</span>
                  </div>
                </div>
              </div>
            </Tilt3DCard>
          </div>
        </div>

        {/* 3D Scroll-Rotating Showreel Video */}
        <Scroll3DShowreel />

        {/* Interactive NLE Timeline Showcase Card (Inspired by Reference 2) */}
        <div className="mt-12">
          <Tilt3DCard
            maxTilt={4}
            className="rounded-3xl border border-white/12 bg-[#0d0d12]/90 p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.75)] backdrop-blur-xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="font-mono-tech text-xs text-white/60">
                  DAVID_BANGA_MASTER_TIMELINE.drp
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5E14]/40 bg-[#FF5E14]/15 px-3 py-1 text-[11px] font-medium text-[#FF7A2F]">
                  <Sliders className="h-3 w-3" /> Color Graded
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
                  <Volume2 className="h-3 w-3" /> 3-Stem Sound Mix
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/80">
                  <Scissors className="h-3 w-3" /> Dynamic Pacing
                </span>
              </div>
            </div>

            {/* Simulated NLE Tracks (responsive truncation so mobile never overlaps) */}
            <div className="mt-4 space-y-2.5 font-mono-tech text-[9px] sm:text-[11px]">
              <div className="flex items-center gap-2 sm:gap-3">
                <span className="w-12 shrink-0 text-white/45 sm:w-16">V2 • VFX</span>
                <div className="grid flex-1 grid-cols-12 gap-1 sm:gap-1.5">
                  <div className="col-span-4 truncate rounded-lg border border-[#FF5E14]/40 bg-[#FF5E14]/20 px-2 py-1.5 text-[#ffb085] sm:col-span-3 sm:px-2.5">
                    AI Hook
                  </div>
                  <div className="col-span-5 col-start-6 truncate rounded-lg border border-purple-400/35 bg-purple-500/15 px-2 py-1.5 text-purple-200 sm:col-span-4 sm:px-2.5">
                    3D Track
                  </div>
                  <div className="col-span-2 col-start-11 truncate rounded-lg border border-[#FF5E14]/40 bg-[#FF5E14]/20 px-1.5 py-1.5 text-[#ffb085] sm:px-2.5">
                    LUT
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <span className="w-12 shrink-0 text-white/45 sm:w-16">V1 • CUT</span>
                <div className="grid flex-1 grid-cols-12 gap-1 sm:gap-1.5">
                  <div className="col-span-4 truncate rounded-lg border border-white/15 bg-white/10 px-2 py-2 text-white/85 sm:px-2.5">
                    A-Roll<span className="hidden sm:inline">_Cinema_4K.mov</span>
                  </div>
                  <div className="col-span-5 truncate rounded-lg border border-white/15 bg-white/10 px-2 py-2 text-white/85 sm:px-2.5">
                    B-Roll<span className="hidden sm:inline">_Product_Macro.mov</span>
                  </div>
                  <div className="col-span-3 truncate rounded-lg border border-white/15 bg-white/10 px-2 py-2 text-white/85 sm:px-2.5">
                    Outro<span className="hidden sm:inline">.mov</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <span className="w-12 shrink-0 text-white/45 sm:w-16">A1 • SFX</span>
                <div className="grid flex-1 grid-cols-12 gap-1 sm:gap-1.5">
                  <div className="col-span-3 truncate rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2 py-1.5 text-emerald-300 sm:col-span-2 sm:px-2.5">
                    Whoosh
                  </div>
                  <div className="col-span-4 col-start-4 truncate rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2 py-1.5 text-emerald-300 sm:col-span-3 sm:px-2.5">
                    Sub_Boom
                  </div>
                  <div className="col-span-5 col-start-8 truncate rounded-lg border border-sky-400/30 bg-sky-500/15 px-2 py-1.5 text-sky-200 sm:col-span-4 sm:px-2.5">
                    Score<span className="hidden sm:inline">_Stem_Stereo.wav</span>
                  </div>
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </div>
    </section>
  );
}
