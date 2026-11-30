import { useEffect, useState } from 'react';

/**
 * Toddler Spider-Man hanging upside-down on a silk web with a tiny spider:
 * drops down from the top on Home, waves "Hi! 👋", and zips completely out of view.
 */
export default function SpideyGreeter({ active = true }) {
  const [phase, setPhase] = useState('idle'); // idle -> down -> up -> gone

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const t1 = setTimeout(() => setPhase('down'), 350);
    const t2 = setTimeout(() => setPhase('up'), 4300);
    const t3 = setTimeout(() => setPhase('gone'), 5150);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [active]);

  if (!active || phase === 'idle' || phase === 'gone') return null;

  const isDown = phase === 'down';

  return (
    <div
      style={{
        transform: isDown ? 'translate3d(0, 0px, 0)' : 'translate3d(0, -210px, 0)',
        opacity: isDown ? 1 : 0,
        transition:
          'transform 760ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 420ms ease',
      }}
      className="pointer-events-none fixed top-0 left-4 z-[55] flex flex-col items-center select-none sm:left-10"
    >
      {/* Silk Web Strand + Tiny Spider at the top of the strand */}
      <div className="relative flex flex-col items-center">
        <div className="h-20 w-[1.5px] bg-gradient-to-b from-white/25 via-white/85 to-white sm:h-24" />
        {/* Tiny Spider attached to web */}
        <svg viewBox="0 0 24 24" className=" -mt-2 h-4 w-4 text-white drop-shadow">
          <circle cx="12" cy="12" r="3" fill="#111" stroke="#fff" strokeWidth="1.2" />
          <path
            d="M9 10 L4 6 M9 12 L3 12 M9 14 L4 18 M15 10 L20 6 M15 12 L21 12 M15 14 L20 18"
            stroke="#fff"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Toddler Spidey Hanging Upside-Down (feet at top on web, head down) + Upright "Hi!" Bubble */}
      <div className="relative -mt-1 flex items-center">
        <svg
          viewBox="0 0 96 104"
          style={{ transform: 'rotate(180deg)' }}
          className="h-20 w-20 drop-shadow-[0_14px_24px_rgba(0,0,0,0.8)] sm:h-24 sm:w-24"
        >
          {/* Left Arm */}
          <path
            d="M28 56 C18 60 16 70 22 74 C26 76 31 70 33 63"
            fill="#e11d48"
            stroke="#111"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Waving Right Arm */}
          <g className="animate-spidey-wave">
            <path
              d="M64 56 C76 48 83 36 80 28 C77 23 70 26 68 33 C66 40 62 48 60 52"
              fill="#e11d48"
              stroke="#111"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="77" cy="27" r="5" fill="#e11d48" stroke="#111" strokeWidth="1.8" />
          </g>

          {/* Chibi Torso (Red & Blue Suit) */}
          <rect
            x="30"
            y="50"
            width="36"
            height="30"
            rx="14"
            fill="#1d4ed8"
            stroke="#111"
            strokeWidth="2"
          />
          <path d="M36 51 H60 L56 71 H40 Z" fill="#e11d48" stroke="#111" strokeWidth="1.5" />
          <circle cx="48" cy="61" r="2.8" fill="#111" />

          {/* Feet holding the web at the top */}
          <rect x="35" y="76" width="10" height="16" rx="5" fill="#e11d48" stroke="#111" strokeWidth="2" />
          <rect x="51" y="76" width="10" height="16" rx="5" fill="#e11d48" stroke="#111" strokeWidth="2" />

          {/* Big Cute Chibi Head (at bottom when hanging upside-down) */}
          <ellipse cx="48" cy="31" rx="23" ry="21" fill="#e11d48" stroke="#111" strokeWidth="2.2" />
          <path
            d="M48 10 V52 M26 31 H70 M32 17 L64 45 M64 17 L32 45"
            stroke="#111"
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
          <path
            d="M31 28 C32 22 41 23 44 30 C40 35 33 34 31 28 Z"
            fill="#ffffff"
            stroke="#111"
            strokeWidth="2.2"
          />
          <path
            d="M65 28 C64 22 55 23 52 30 C56 35 63 34 65 28 Z"
            fill="#ffffff"
            stroke="#111"
            strokeWidth="2.2"
          />
        </svg>

        {/* Upright Speech Bubble */}
        <div
          style={{
            opacity: isDown ? 1 : 0,
            transform: isDown ? 'scale(1)' : 'scale(0.75)',
            transition: 'opacity 300ms ease 250ms, transform 300ms ease 250ms',
          }}
          className="-ml-1 mt-6 rounded-full border border-white/25 bg-white px-2.5 py-1 text-[11px] font-bold text-[#070709] shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
        >
          Hi! 👋
        </div>
      </div>
    </div>
  );
}
