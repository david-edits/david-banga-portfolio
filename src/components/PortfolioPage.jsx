import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Film, Play, Sparkles, X } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import Tilt3DCard from './Tilt3DCard';
import KineticHeading from './KineticHeading';
import { PORTFOLIO_NICHES, PORTFOLIO_VIDEOS } from '../data/portfolioVideos';

const PORTFOLIO_QUOTES = [
  'Cinema is a matter of what’s in the frame and what’s out — every cut shapes the emotion.',
  'Great editing is invisible rhythm: turning raw moments into stories people feel.',
  'Pacing, sound, and color work together to hold attention from the very first frame.',
  'A story isn’t just shot on set—it is discovered, sculpted, and brought alive in the timeline.',
  'From the first hook to the final frame, every transition is built to move the viewer.',
];

function PortfolioTile({ item, onOpen }) {
  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);

  // Lazy-load video metadata only when near the viewport so 30 cards never saturate connections
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleMouseEnter = () => {
    setHovered(true);
    setInView(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  return (
    <Tilt3DCard
      maxTilt={8}
      data-cursor="play"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onOpen(item)}
      className="group overflow-hidden rounded-3xl border border-white/12 bg-[#0d0d12] p-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.65)] transition-all duration-300 hover:border-[#FF5E14]/60 hover:shadow-[0_0_50px_rgba(255,94,20,0.32)]"
    >
      <div ref={cardRef} className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#0e0e14]">
        <video
          ref={videoRef}
          src={inView ? `${assetUrl(item.videoSrc)}#t=0.15` : undefined}
          muted
          loop
          playsInline
          preload={inView ? 'metadata' : 'none'}
          onLoadedMetadata={(e) => {
            if (e.currentTarget.currentTime === 0) {
              e.currentTarget.currentTime = 0.15;
            }
          }}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent" />

        {/* Category Pill */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          <Film className="h-3 w-3 text-[#FF5E14]" />
          {item.niche}
        </div>

        {/* Center Play Icon */}
        <div
          className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
            hovered ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-md">
            <Play className="ml-0.5 h-5 w-5 fill-white" />
          </span>
        </div>
      </div>
    </Tilt3DCard>
  );
}

export default function PortfolioPage({ onGoHome }) {
  const [activeNiche, setActiveNiche] = useState('All');
  const [selected, setSelected] = useState(null);
  const modalVideoRef = useRef(null);
  const dynamicQuote = useMemo(
    () => PORTFOLIO_QUOTES[Math.floor(Math.random() * PORTFOLIO_QUOTES.length)],
    []
  );

  useEffect(() => {
    if (selected && modalVideoRef.current) {
      modalVideoRef.current.play().catch(() => {});
    }
  }, [selected]);

  const filtered =
    activeNiche === 'All'
      ? PORTFOLIO_VIDEOS
      : PORTFOLIO_VIDEOS.filter((v) => v.niche.toLowerCase() === activeNiche.toLowerCase());

  return (
    <section className="relative min-h-screen pt-28 pb-24 sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <button
              type="button"
              onClick={onGoHome}
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/80 transition-colors hover:border-[#FF5E14]/60 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#FF5E14]" />
              Back to Main Site
            </button>

            <div className="block">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FF5E14]/35 bg-[#FF5E14]/10 px-3 py-1 text-xs font-medium text-[#FF7A2F]">
                <Sparkles className="h-3.5 w-3.5" />
                Full Video Archive • {PORTFOLIO_VIDEOS.length} Edits
              </div>
            </div>

            <KineticHeading
              as="h1"
              className="mt-3 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-5xl"
              segments={[
                { text: 'Complete' },
                { text: 'Portfolio', className: 'text-[#FF5E14]', accentOnHover: true },
              ]}
            />
          </div>

          <p className="max-w-md text-sm leading-relaxed text-white/65">
            {dynamicQuote}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-8 flex flex-wrap gap-2">
          {PORTFOLIO_NICHES.map((niche) => {
            const active = activeNiche === niche;
            return (
              <button
                key={niche}
                type="button"
                onClick={() => setActiveNiche(niche)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 ${
                  active
                    ? 'bg-[#FF5E14] text-white shadow-[0_0_20px_rgba(255,94,20,0.45)]'
                    : 'border border-white/12 bg-white/[0.04] text-white/70 hover:border-white/25 hover:text-white'
                }`}
              >
                {niche}
              </button>
            );
          })}
        </div>

        {/* 30-Tile Responsive Video Grid */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <PortfolioTile key={item.id} item={item} onOpen={setSelected} />
          ))}
        </div>
      </div>

      {/* Fullscreen Preview Modal (Portaled to document.body so it always centers in viewport) */}
      {selected &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl"
            onClick={() => setSelected(null)}
          >
            <div
              className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-white/15 bg-[#0d0d12] p-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">{selected.niche}</h3>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <video
                ref={modalVideoRef}
                key={selected.id}
                src={assetUrl(selected.videoSrc)}
                controls
                autoPlay
                loop
                playsInline
                preload="auto"
                className="max-h-[70vh] w-full rounded-2xl bg-black object-contain"
              />
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
