import { useEffect, useState } from 'react';

/**
 * Cute Chibi Toddler Spider-Man dropping down on a silk web from the top of the Home page,
 * waving "Hi!" and zipping back up (with a tiny top-edge peek to drop again on tap/hover).
 */
export default function SpideyGreeter({ active = true }) {
  const [state, setState] = useState('hidden'); // hidden -> dropped -> retracted

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const tDrop = setTimeout(() => setState('dropped'), 350);
    const tRetract = setTimeout(() => setState('retracted'), 4800);

    return () => {
      clearTimeout(tDrop);
      clearTimeout(tRetract);
    };
  }, [active]);

  if (!active || state === 'hidden') return null;

  const isDropped = state === 'dropped';

  return (
    <div
      onMouseEnter={() => setState('dropped')}
      onClick={() => setState((s) => (s === 'dropped' ? 'retracted' : 'dropped'))}
      title="Tap or hover to say Hi!"
      style={{
        transform: isDropped ? 'translate3d(0, 0px, 0)' : 'translate3d(0, -108px, 0)',
        transition: 'transform 780ms cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
      className="fixed top-0 left-3 z-[55] flex cursor-pointer flex-col items-center select-none sm:left-8"
    >
      {/* Silk Web Strand */}
      <div className="h-16 w-[1.5px] bg-gradient-to-b from-white/30 via-white/80 to-white sm:h-20" />

      {/* Toddler Chibi Spidey + Speech Bubble */}
      <div className="relative -mt-1 flex items-start">
        <svg
          viewBox="0 0 96 104"
          className="h-20 w-20 drop-shadow-[0_12px_24px_rgba(0,0,0,0.75)] sm:h-24 sm:w-24"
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
            {/* Tiny waving hand */}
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
          {/* Red Chest Panel */}
          <path
            d="M36 51 H60 L56 71 H40 Z"
            fill="#e11d48"
            stroke="#111"
            strokeWidth="1.5"
          />
          {/* Tiny Spider Emblem */}
          <circle cx="48" cy="61" r="2.8" fill="#111" />

          {/* Tiny Toddler Legs */}
          <rect x="35" y="76" width="10" height="16" rx="5" fill="#e11d48" stroke="#111" strokeWidth="2" />
          <rect x="51" y="76" width="10" height="16" rx="5" fill="#e11d48" stroke="#111" strokeWidth="2" />

          {/* Big Cute Chibi Head */}
          <ellipse
            cx="48"
            cy="31"
            rx="23"
            ry="21"
            fill="#e11d48"
            stroke="#111"
            strokeWidth="2.2"
          />
          {/* Subtle Web Lines on Mask */}
          <path
            d="M48 10 V52 M26 31 H70 M32 17 L64 45 M64 17 L32 45"
            stroke="#111"
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
          {/* Big Expressive White Spidey Eyes */}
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

        {/* Cute "Hi!" Speech Bubble */}
        <div
          style={{
            opacity: isDropped ? 1 : 0,
            transform: isDropped ? 'scale(1)' : 'scale(0.75)',
            transition: 'opacity 300ms ease 250ms, transform 300ms ease 250ms',
          }}
          className="-ml-2 mt-2 rounded-full border border-white/25 bg-white px-2.5 py-1 text-[11px] font-bold text-[#070709] shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
        >
          Hi! 👋
        </div>
      </div>
    </div>
  );
}
