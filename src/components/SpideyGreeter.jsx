import { useEffect, useState } from 'react';
import { assetUrl } from '../utils/assetUrl';

/**
 * Generated 3D Chibi Toddler Spider-Hero PNG hanging upside-down on a silk web:
 * waits until Home is 100% visible after Intro finishes, drops down, says "Hi! 👋", and zips back up.
 */
export default function SpideyGreeter({ active = true }) {
  // idle (unmounted) -> up (mounted offscreen top) -> down (visible) -> up (retracting) -> gone
  const [phase, setPhase] = useState('idle');

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf1 = 0;
    let raf2 = 0;
    let tDown = 0;
    let tUp = 0;
    let tGone = 0;

    // Mount first in the offscreen 'up' state so CSS transitions from top -> down smoothly
    setPhase('up');
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        tDown = setTimeout(() => setPhase('down'), 120);
        tUp = setTimeout(() => setPhase('up'), 4300);
        tGone = setTimeout(() => setPhase('gone'), 5300);
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(tDown);
      clearTimeout(tUp);
      clearTimeout(tGone);
    };
  }, [active]);

  if (!active || phase === 'idle' || phase === 'gone') return null;

  const isDown = phase === 'down';

  return (
    <div
      style={{
        transform: isDown ? 'translate3d(0, 0px, 0)' : 'translate3d(0, -280px, 0)',
        transition: isDown
          ? 'transform 950ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'transform 820ms cubic-bezier(0.45, 0, 0.75, 0.75)',
        willChange: 'transform',
      }}
      className="pointer-events-none fixed top-0 left-3 z-[62] flex flex-col items-center select-none sm:left-10"
    >
      {/* Silk Web Strand */}
      <div className="h-16 w-[1.5px] bg-gradient-to-b from-white/30 via-white/85 to-white sm:h-20" />

      {/* Generated Transparent PNG Mascot with gentle pendulum sway + "Hi!" Bubble */}
      <div
        style={{
          transformOrigin: 'top center',
          transform: isDown ? 'rotate(0deg)' : 'rotate(-6deg)',
          transition: 'transform 950ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative -mt-2 flex items-center"
      >
        <img
          src={assetUrl('/spidey-mascot.png')}
          alt="Toddler Spider Hero Mascot"
          className="h-28 w-28 object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.85)] sm:h-32 sm:w-32"
        />

        <div
          style={{
            opacity: isDown ? 1 : 0,
            transform: isDown ? 'scale(1)' : 'scale(0.75)',
            transition: isDown
              ? 'opacity 320ms ease 420ms, transform 320ms ease 420ms'
              : 'opacity 200ms ease, transform 200ms ease',
          }}
          className="-ml-3 mt-4 rounded-full border border-white/25 bg-white px-2.5 py-1 text-[11px] font-bold text-[#070709] shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
        >
          Hi! 👋
        </div>
      </div>
    </div>
  );
}
