import { useEffect, useState } from 'react';
import { assetUrl } from '../utils/assetUrl';

/**
 * Generated 3D Chibi Toddler Spider-Hero PNG hanging upside-down on a silk web:
 * drops down from the top on Home, waves "Hi! 👋", and zips completely out of view.
 */
export default function SpideyGreeter({ active = true }) {
  const [phase, setPhase] = useState('idle'); // idle -> down -> up -> gone

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const t1 = setTimeout(() => setPhase('down'), 350);
    const t2 = setTimeout(() => setPhase('up'), 4400);
    const t3 = setTimeout(() => setPhase('gone'), 5250);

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
        transform: isDown ? 'translate3d(0, 0px, 0)' : 'translate3d(0, -240px, 0)',
        opacity: isDown ? 1 : 0,
        transition:
          'transform 780ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 420ms ease',
      }}
      className="pointer-events-none fixed top-0 left-3 z-[55] flex flex-col items-center select-none sm:left-10"
    >
      {/* Silk Web Strand + Tiny Spider */}
      <div className="h-14 w-[1.5px] bg-gradient-to-b from-white/25 via-white/85 to-white sm:h-16" />

      {/* Generated Transparent PNG Mascot + Upright "Hi!" Bubble */}
      <div className="relative -mt-2 flex items-center">
        <img
          src={assetUrl('/spidey-mascot.png')}
          alt="Toddler Spider Hero Mascot"
          className="h-28 w-28 object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.85)] sm:h-32 sm:w-32"
        />

        <div
          style={{
            opacity: isDown ? 1 : 0,
            transform: isDown ? 'scale(1)' : 'scale(0.75)',
            transition: 'opacity 300ms ease 250ms, transform 300ms ease 250ms',
          }}
          className="-ml-3 mt-4 rounded-full border border-white/25 bg-white px-2.5 py-1 text-[11px] font-bold text-[#070709] shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
        >
          Hi! 👋
        </div>
      </div>
    </div>
  );
}
