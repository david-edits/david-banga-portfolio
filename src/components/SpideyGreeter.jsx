import { useEffect, useState } from 'react';

/**
 * Option 2: Original Mini Film-Director Mascot ("Frame-Bot") dropping down on a studio cable
 * from the top of the Home page, waving "Hi!" in David's #FF5E14 orange & obsidian palette.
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
      {/* Studio Boom Cable */}
      <div className="h-16 w-[2px] bg-gradient-to-b from-white/20 via-[#FF5E14]/80 to-[#FF5E14] sm:h-20" />

      {/* Mini Film-Director Mascot + Speech Bubble */}
      <div className="relative -mt-1 flex items-start">
        <svg
          viewBox="0 0 96 104"
          className="h-20 w-20 drop-shadow-[0_12px_24px_rgba(0,0,0,0.8)] sm:h-24 sm:w-24"
        >
          {/* Left Arm */}
          <path
            d="M28 58 C18 62 17 72 23 75 C27 77 31 71 33 64"
            fill="#17171f"
            stroke="#FF5E14"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Waving Right Arm */}
          <g className="animate-spidey-wave">
            <path
              d="M64 58 C76 50 83 37 80 29 C77 24 70 27 68 34 C66 41 62 49 60 53"
              fill="#17171f"
              stroke="#FF5E14"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="77" cy="28" r="5" fill="#FF5E14" stroke="#ffffff" strokeWidth="1.5" />
          </g>

          {/* Mini Hoodie / Studio Body */}
          <rect
            x="30"
            y="52"
            width="36"
            height="28"
            rx="13"
            fill="#14141c"
            stroke="#FF5E14"
            strokeWidth="2"
          />
          {/* Play Triangle Emblem on Chest */}
          <polygon points="45,60 45,70 54,65" fill="#FF5E14" />

          {/* Tiny Legs */}
          <rect x="35" y="77" width="10" height="14" rx="5" fill="#14141c" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1.6" />
          <rect x="51" y="77" width="10" height="14" rx="5" fill="#14141c" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1.6" />

          {/* Cute Clapperboard Cap / Top Bar */}
          <rect x="26" y="10" width="44" height="9" rx="3" fill="#FF5E14" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.4" />
          <line x1="34" y1="10" x2="39" y2="19" stroke="#070709" strokeWidth="2.5" />
          <line x1="46" y1="10" x2="51" y2="19" stroke="#070709" strokeWidth="2.5" />
          <line x1="58" y1="10" x2="63" y2="19" stroke="#070709" strokeWidth="2.5" />

          {/* Cute Rounded Camera-Head */}
          <rect
            x="25"
            y="18"
            width="46"
            height="36"
            rx="15"
            fill="#0d0d12"
            stroke="#ffffff"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          {/* Glowing Expressive Eyes */}
          <circle cx="39" cy="35" r="5.2" fill="#ffffff" />
          <circle cx="40.5" cy="34.5" r="2.2" fill="#FF5E14" />
          <circle cx="57" cy="35" r="5.2" fill="#ffffff" />
          <circle cx="58.5" cy="34.5" r="2.2" fill="#FF5E14" />
          {/* Friendly Smile */}
          <path
            d="M42 43 Q48 48 54 43"
            fill="none"
            stroke="#FF7A2F"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>

        {/* Cute "Hi!" Speech Bubble */}
        <div
          style={{
            opacity: isDropped ? 1 : 0,
            transform: isDropped ? 'scale(1)' : 'scale(0.75)',
            transition: 'opacity 300ms ease 250ms, transform 300ms ease 250ms',
          }}
          className="-ml-2 mt-2 rounded-full border border-[#FF5E14]/50 bg-[#0d0d12]/95 px-2.5 py-1 text-[11px] font-bold text-white shadow-[0_8px_24px_rgba(255,94,20,0.35)]"
        >
          Hi! 👋
        </div>
      </div>
    </div>
  );
}
