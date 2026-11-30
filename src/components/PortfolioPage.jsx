import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Film,
  GalleryHorizontalEnd,
  LayoutGrid,
  Orbit,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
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

        <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          <Film className="h-3 w-3 text-[#FF5E14]" />
          {item.niche}
        </div>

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

/**
 * True Real-Time 3D Cylinder Carousel:
 * - Rotating 3D drum (`translateZ(-R) rotateY(angle)`), each card positioned radially (`rotateY(i*step) translateZ(R)`).
 * - `backfaceVisibility: hidden` prevents mirrored backwards cards.
 * - Center video plays in full and automatically rotates to the next video on `ended`.
 * - Smooth real-time drag/swipe + inertia + snap to nearest slot.
 */
function Orbit3DStage({ items, onOpen }) {
  const ringCount = Math.min(items.length, 10);
  const ringItems = useMemo(() => items.slice(0, ringCount), [items, ringCount]);

  const drumRef = useRef(null);
  const cardRefs = useRef([]);
  const videoRefs = useRef([]);

  const angleRef = useRef(0);
  const targetAngleRef = useRef(0);
  const draggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const lastXRef = useRef(0);
  const velocityRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [radius, setRadius] = useState(460);

  const stepDeg = 360 / Math.max(1, ringItems.length);

  // Compute responsive cylinder radius so cards sit cleanly around the 3D drum on Mobile, Tablet & Desktop
  useEffect(() => {
    const updateRadius = () => {
      const w = window.innerWidth;
      const cardW = w < 640 ? 175 : w < 1024 ? 220 : 250;
      const gap = w < 640 ? 18 : w < 1024 ? 30 : 44;
      const r = Math.round(((cardW + gap) / 2) / Math.tan(Math.PI / Math.max(3, ringItems.length)));
      setRadius(Math.max(210, r));
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, [ringItems.length]);

  useEffect(() => {
    angleRef.current = 0;
    targetAngleRef.current = 0;
    velocityRef.current = 0;
    setActiveIndex(0);
  }, [ringItems.length, items]);

  // Play only the front-center video from start when it becomes active
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === activeIndex) {
        vid.currentTime = 0;
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [activeIndex, ringItems]);

  // Real-time 60/120fps 3D drum rotation loop
  useEffect(() => {
    if (!ringItems.length) return;
    let rafId = 0;

    const tick = () => {
      if (!draggingRef.current) {
        if (Math.abs(velocityRef.current) > 0.08) {
          targetAngleRef.current += velocityRef.current;
          velocityRef.current *= 0.9;
          if (Math.abs(velocityRef.current) <= 0.15) {
            velocityRef.current = 0;
            targetAngleRef.current = Math.round(targetAngleRef.current / stepDeg) * stepDeg;
          }
        }
        angleRef.current += (targetAngleRef.current - angleRef.current) * 0.12;
      }

      if (drumRef.current) {
        drumRef.current.style.transform = `translate3d(0, 0, ${-radius}px) rotateY(${angleRef.current.toFixed(2)}deg)`;
      }

      // Compute which panel is currently facing straight forward (cos closest to +1)
      let bestIdx = 0;
      let bestCos = -2;
      for (let i = 0; i < ringItems.length; i++) {
        const worldDeg = angleRef.current + i * stepDeg;
        const cos = Math.cos((worldDeg * Math.PI) / 180);
        if (cos > bestCos) {
          bestCos = cos;
          bestIdx = i;
        }
        const el = cardRefs.current[i];
        if (el) {
          const vis = Math.max(0.18, (cos + 0.35) / 1.35);
          el.style.opacity = vis.toFixed(2);
        }
      }

      setActiveIndex((prev) => (prev === bestIdx ? prev : bestIdx));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [ringItems.length, stepDeg, radius]);

  if (!ringItems.length) return null;

  const snapToIndex = (idx) => {
    const current = angleRef.current;
    const desired = -idx * stepDeg;
    const delta = ((((desired - current) % 360) + 540) % 360) - 180;
    targetAngleRef.current = current + delta;
    velocityRef.current = 0;
  };

  const stepPrev = () => {
    targetAngleRef.current = Math.round(targetAngleRef.current / stepDeg) * stepDeg + stepDeg;
    velocityRef.current = 0;
  };

  const stepNext = () => {
    targetAngleRef.current = Math.round(targetAngleRef.current / stepDeg) * stepDeg - stepDeg;
    velocityRef.current = 0;
  };

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    dragMovedRef.current = false;
    lastXRef.current = e.clientX;
    velocityRef.current = 0;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    if (Math.abs(dx) > 3) dragMovedRef.current = true;
    lastXRef.current = e.clientX;
    const deltaDeg = dx * 0.32;
    angleRef.current += deltaDeg;
    targetAngleRef.current = angleRef.current;
    velocityRef.current = deltaDeg;
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (Math.abs(velocityRef.current) <= 0.15) {
      targetAngleRef.current = Math.round(targetAngleRef.current / stepDeg) * stepDeg;
    }
  };

  return (
    <div className="mt-10 select-none">
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative mx-auto flex h-[340px] w-full max-w-6xl cursor-grab items-center justify-center overflow-x-clip py-6 touch-pan-y active:cursor-grabbing sm:h-[430px] lg:h-[470px]"
        style={{ perspective: '1400px' }}
      >
        {/* Warm center stage glow */}
        <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#FF5E14]/15 blur-[90px]" />

        {/* True Rotating 3D Cylinder Drum */}
        <div
          ref={drumRef}
          className="relative flex h-full w-full items-center justify-center preserve-3d will-change-transform"
          style={{
            transform: `translate3d(0, 0, ${-radius}px) rotateY(0deg)`,
          }}
        >
          {ringItems.map((item, idx) => {
            const isCenter = idx === activeIndex;
            const panelDeg = idx * stepDeg;
            return (
              <div
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onClick={() => {
                  if (dragMovedRef.current) return;
                  if (isCenter) onOpen(item);
                  else snapToIndex(idx);
                }}
                data-cursor={isCenter ? 'play' : 'inspect'}
                style={{
                  transform: `rotateY(${panelDeg}deg) translate3d(0, 0, ${radius}px)`,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className={`absolute w-[175px] cursor-pointer overflow-hidden rounded-3xl border bg-[#0d0d12] p-2 shadow-[0_24px_70px_rgba(0,0,0,0.8)] transition-[border-color,box-shadow] duration-300 sm:w-[220px] sm:p-2.5 lg:w-[250px] ${
                  isCenter
                    ? 'border-[#FF5E14]/85 shadow-[0_0_55px_rgba(255,94,20,0.42)]'
                    : 'border-white/15'
                }`}
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#0e0e14]">
                  <video
                    ref={(el) => {
                      videoRefs.current[idx] = el;
                    }}
                    src={`${assetUrl(item.videoSrc)}#t=0.15`}
                    muted
                    playsInline
                    autoPlay={isCenter}
                    onEnded={() => {
                      if (isCenter) stepNext();
                    }}
                    preload={isCenter ? 'auto' : 'metadata'}
                    className="pointer-events-none h-full w-full object-cover"
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent" />

                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md sm:top-3 sm:left-3 sm:text-[11px]">
                    <Film className="h-3 w-3 text-[#FF5E14]" />
                    {item.niche}
                  </div>

                  {!isCenter && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-md sm:h-10 sm:w-10">
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-white sm:h-4 sm:w-4" />
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Orbit Controls */}
      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={stepPrev}
          aria-label="Previous Video"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-[#FF5E14] hover:bg-[#FF5E14]/20"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="font-mono-tech text-xs text-white/70">
          {String(activeIndex + 1).padStart(2, '0')} / {String(ringItems.length).padStart(2, '0')} •{' '}
          <span className="text-[#FF7A2F]">Auto-Advances on Finish • Drag to Rotate</span>
        </div>

        <button
          type="button"
          onClick={stepNext}
          aria-label="Next Video"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-[#FF5E14] hover:bg-[#FF5E14]/20"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

/**
 * Cinema Coverflow / Filmstrip Deck (3rd View Mode):
 * - Active video stands tall front-and-center; neighbors angle symmetrically left/right (±38deg).
 * - Interactive bottom filmstrip scrubber + swipe/drag + auto-advance on end.
 */
function CoverflowStage({ items, onOpen }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [dragStartX, setDragStartX] = useState(null);
  const [vw, setVw] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 1280));
  const centerVidRef = useRef(null);

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setActiveIdx(0);
  }, [items]);

  useEffect(() => {
    if (centerVidRef.current) {
      centerVidRef.current.currentTime = 0;
      centerVidRef.current.play().catch(() => {});
    }
  }, [activeIdx, items]);

  if (!items.length) return null;

  const total = items.length;
  const stepPrev = () => setActiveIdx((p) => (p - 1 + total) % total);
  const stepNext = () => setActiveIdx((p) => (p + 1) % total);

  const handlePointerDown = (e) => setDragStartX(e.clientX);
  const handlePointerUp = (e) => {
    if (dragStartX === null) return;
    const dx = e.clientX - dragStartX;
    if (dx > 40) stepPrev();
    else if (dx < -40) stepNext();
    setDragStartX(null);
  };

  return (
    <div className="mt-10 select-none">
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative mx-auto flex h-[340px] w-full max-w-6xl cursor-grab items-center justify-center overflow-x-clip py-6 touch-pan-y active:cursor-grabbing sm:h-[430px] lg:h-[470px]"
        style={{ perspective: '1200px' }}
      >
        <div className="relative flex h-full w-full items-center justify-center preserve-3d">
          {items.map((item, idx) => {
            let rel = idx - activeIdx;
            if (rel > total / 2) rel -= total;
            if (rel < -total / 2) rel += total;
            const absRel = Math.abs(rel);
            const maxVisible = vw < 640 ? 2 : 4;
            if (absRel > maxVisible) return null;

            const isCenter = rel === 0;
            const baseSpread = vw < 640 ? 86 : vw < 1024 ? 115 : 140;
            const stepSpread = vw < 640 ? 42 : vw < 1024 ? 58 : 72;
            const tx = isCenter ? 0 : Math.sign(rel) * (baseSpread + (absRel - 1) * stepSpread);
            const tz = isCenter ? 80 : -absRel * (vw < 640 ? 70 : 90);
            const ry = isCenter ? 0 : Math.sign(rel) * -38;
            const scale = isCenter ? 1 : Math.max(0.66, 0.86 - (absRel - 1) * 0.08);
            const opacity = isCenter ? 1 : Math.max(0.25, 0.8 - (absRel - 1) * 0.2);

            return (
              <div
                key={item.id}
                onClick={() => (isCenter ? onOpen(item) : setActiveIdx(idx))}
                data-cursor={isCenter ? 'play' : 'inspect'}
                style={{
                  transform: `translate3d(${tx}px, 0px, ${tz}px) rotateY(${ry}deg) scale(${scale})`,
                  opacity,
                  zIndex: 30 - absRel,
                  transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease',
                }}
                className={`absolute w-[175px] cursor-pointer overflow-hidden rounded-3xl border bg-[#0d0d12] p-2 shadow-[0_24px_70px_rgba(0,0,0,0.8)] sm:w-[220px] sm:p-2.5 lg:w-[260px] ${
                  isCenter
                    ? 'border-[#FF5E14]/85 shadow-[0_0_55px_rgba(255,94,20,0.42)]'
                    : 'border-white/15'
                }`}
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#0e0e14]">
                  <video
                    ref={isCenter ? centerVidRef : undefined}
                    src={`${assetUrl(item.videoSrc)}#t=0.15`}
                    muted
                    playsInline
                    autoPlay={isCenter}
                    onEnded={() => {
                      if (isCenter) stepNext();
                    }}
                    preload={absRel <= 1 ? 'auto' : 'metadata'}
                    className="pointer-events-none h-full w-full object-cover"
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent" />

                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md sm:top-3 sm:left-3 sm:text-[11px]">
                    <Film className="h-3 w-3 text-[#FF5E14]" />
                    {item.niche}
                  </div>

                  {!isCenter && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-md sm:h-10 sm:w-10">
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-white sm:h-4 sm:w-4" />
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filmstrip Scrubber + Controls */}
      <div className="mt-4 flex flex-col items-center gap-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={stepPrev}
            aria-label="Previous Reel"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-[#FF5E14] hover:bg-[#FF5E14]/20"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="font-mono-tech text-xs text-white/70">
            {String(activeIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} •{' '}
            <span className="text-[#FF7A2F]">Cinema Coverflow</span>
          </div>

          <button
            type="button"
            onClick={stepNext}
            aria-label="Next Reel"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-[#FF5E14] hover:bg-[#FF5E14]/20"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Interactive Scrubber Track */}
        <div className="flex max-w-full items-center gap-1 overflow-x-auto px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`Jump to ${item.niche} #${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === activeIdx
                  ? 'w-7 bg-[#FF5E14] shadow-[0_0_12px_rgba(255,94,20,0.8)]'
                  : 'w-2 bg-white/20 hover:bg-white/45'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function PortfolioPage({ onGoHome }) {
  const [activeNiche, setActiveNiche] = useState('All');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'orbit'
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

          <p className="max-w-md text-sm leading-relaxed text-white/65">{dynamicQuote}</p>
        </div>

        {/* Category Filter Pills + View Mode Switcher */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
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

          {/* Responsive View Mode Switcher: full-width 3-equal-column pill on Mobile, compact inline pill on Tablet/Desktop */}
          <div className="grid w-full grid-cols-3 rounded-full border border-white/15 bg-[#0c0c10]/85 p-1 backdrop-blur-xl sm:inline-flex sm:w-auto sm:self-start">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-[11px] font-medium transition-all sm:px-3.5 sm:py-1.5 sm:text-xs ${
                viewMode === 'grid'
                  ? 'bg-[#FF5E14] text-white shadow-[0_0_16px_rgba(255,94,20,0.45)]'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Grid Scroll</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('orbit')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-[11px] font-medium transition-all sm:px-3.5 sm:py-1.5 sm:text-xs ${
                viewMode === 'orbit'
                  ? 'bg-[#FF5E14] text-white shadow-[0_0_16px_rgba(255,94,20,0.45)]'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <Orbit className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">3D Orbit</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('coverflow')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-[11px] font-medium transition-all sm:px-3.5 sm:py-1.5 sm:text-xs ${
                viewMode === 'coverflow'
                  ? 'bg-[#FF5E14] text-white shadow-[0_0_16px_rgba(255,94,20,0.45)]'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <GalleryHorizontalEnd className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Coverflow</span>
            </button>
          </div>
        </div>

        {/* Active View */}
        {viewMode === 'orbit' ? (
          <Orbit3DStage items={filtered} onOpen={setSelected} />
        ) : viewMode === 'coverflow' ? (
          <CoverflowStage items={filtered} onOpen={setSelected} />
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item) => (
              <PortfolioTile key={item.id} item={item} onOpen={setSelected} />
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Preview Modal */}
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
