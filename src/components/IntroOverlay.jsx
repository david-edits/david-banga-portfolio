import { useEffect, useState } from 'react';

const ICONS = [
  {
    id: 'keyframe',
    step: -2.5,
    svg: (
      <svg viewBox="0 0 32 32" className="h-10 w-10 sm:h-12 sm:w-12" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="16,4 28,16 16,28 4,16" />
        <circle cx="16" cy="16" r="2.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'pen',
    step: -1.5,
    svg: (
      <svg viewBox="0 0 32 32" className="h-10 w-10 sm:h-12 sm:w-12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 4 L25 18 L20 26 L12 26 L7 18 Z" />
        <line x1="16" y1="4" x2="16" y2="16" />
        <circle cx="16" cy="18" r="2" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'trim',
    step: -0.5,
    svg: (
      <svg viewBox="0 0 32 32" className="h-10 w-10 sm:h-12 sm:w-12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 5 V23 H27" />
        <path d="M5 9 H23 V27" />
      </svg>
    ),
  },
  {
    id: 'cut',
    step: 0.5,
    svg: (
      <svg viewBox="0 0 32 32" className="h-10 w-10 sm:h-12 sm:w-12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="10" r="3.8" />
        <circle cx="9" cy="22" r="3.8" />
        <line x1="12" y1="12.5" x2="26" y2="23" />
        <line x1="12" y1="19.5" x2="26" y2="9" />
      </svg>
    ),
  },
  {
    id: 'split',
    step: 1.5,
    svg: (
      <svg viewBox="0 0 32 32" className="h-10 w-10 sm:h-12 sm:w-12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="7" width="8" height="18" rx="1.5" />
        <rect x="19" y="7" width="8" height="18" rx="1.5" />
        <line x1="16" y1="4" x2="16" y2="28" strokeDasharray="2.5 2.5" />
      </svg>
    ),
  },
  {
    id: 'music',
    step: 2.5,
    svg: (
      <svg viewBox="0 0 32 32" className="h-10 w-10 sm:h-12 sm:w-12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22 V8 L25 5 V19" />
        <circle cx="9" cy="23" r="3.2" />
        <circle cx="22" cy="20" r="3.2" />
      </svg>
    ),
  },
];

export default function IntroOverlay({ onReveal, onDone }) {
  // init -> enter -> converge -> name -> reveal -> done
  const [phase, setPhase] = useState('init');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('done');
      onReveal?.();
      onDone?.();
      return;
    }

    const t1 = setTimeout(() => setPhase('enter'), 50);
    const t2 = setTimeout(() => setPhase('converge'), 800);
    const t3 = setTimeout(() => setPhase('name'), 1360);
    const t4 = setTimeout(() => {
      setPhase('reveal');
      onReveal?.();
    }, 2300);
    const t5 = setTimeout(() => {
      setPhase('done');
      onDone?.();
    }, 3450);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [onReveal, onDone]);

  if (phase === 'done') return null;

  const isEnter = phase === 'enter';
  const isConverge = phase === 'converge';
  const isName = phase === 'name';
  const isReveal = phase === 'reveal';

  return (
    <div
      style={{
        transitionProperty: 'opacity',
        transitionDuration: '1100ms',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={`fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-[#070709] will-change-[opacity] ${
        isReveal ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Center Stage: 6 White Editing Icons -> Pure White "David Banga" Apple-Style Zoom Dissolve */}
      <div className="relative z-20 flex items-center justify-center">
        {ICONS.map((icon, idx) => {
          const xPos = `calc(${icon.step} * min(124px, 15.2vw))`;
          let transform = `translate3d(${xPos}, 0px, 0) scale(0.75)`;
          let opacity = 0;
          let filter = 'blur(0px)';

          if (isEnter) {
            transform = `translate3d(${xPos}, 0px, 0) scale(1)`;
            opacity = 1;
          } else if (isConverge) {
            transform = 'translate3d(0px, 0px, 0) scaleX(1.2) scaleY(0.85)';
            opacity = 0;
            filter = 'blur(4px)';
          } else {
            transform = 'translate3d(0px, 0px, 0) scale(0.4)';
            opacity = 0;
          }

          return (
            <div
              key={icon.id}
              style={{
                transform,
                opacity,
                filter,
                transitionProperty: 'transform, opacity, filter',
                transitionDuration: isConverge ? '560ms' : '460ms',
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                transitionDelay: isEnter ? `${idx * 35}ms` : '0ms',
              }}
              className="absolute flex items-center justify-center text-white will-change-transform"
            >
              {icon.svg}
            </div>
          );
        })}

        {/* Pure White "David Banga" (SF Pro Display, no glow) -> Silky Smooth Zoom Dissolve */}
        <div
          style={{
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
            transform: isReveal
              ? 'scale(1.45)'
              : isName
              ? 'scale(1)'
              : 'scale(0.72)',
            opacity: isName ? 1 : 0,
            filter: isReveal ? 'blur(4px)' : 'blur(0px)',
            transitionProperty: 'transform, opacity, filter',
            transitionDuration: isReveal ? '1050ms' : '650ms',
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className="whitespace-nowrap text-center text-4xl font-bold tracking-[-0.02em] text-white sm:text-5xl md:text-6xl will-change-transform"
        >
          David Banga
        </div>
      </div>

      {/* Skip Button */}
      {!isReveal && (
        <button
          type="button"
          onClick={() => {
            setPhase('done');
            onReveal?.();
            onDone?.();
          }}
          className="absolute right-6 bottom-6 z-30 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-white/65 backdrop-blur-md transition-colors hover:border-white/40 hover:text-white"
        >
          Skip Intro →
        </button>
      )}
    </div>
  );
}
