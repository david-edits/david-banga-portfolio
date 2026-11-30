import { useEffect, useState } from 'react';
import { assetUrl } from '../utils/assetUrl';

/**
 * Generated 3D Chibi Toddler Spider-Hero PNG hanging upside-down on a silk web:
 * waits until Home is 100% visible after Intro finishes, drops down, says "Hi! 👋", and zips back up.
 */
export default function SpideyGreeter({ active = true }) {
  // idle -> drop (stretch+squash) -> hang (pendulum) -> up (anticipation+stretch) -> gone
  const [phase, setPhase] = useState('idle');

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const tStart = setTimeout(() => setPhase('drop'), 120);
    const tHang = setTimeout(() => setPhase('hang'), 940);
    const tUp = setTimeout(() => setPhase('up'), 4300);
    const tGone = setTimeout(() => setPhase('gone'), 5100);

    return () => {
      clearTimeout(tStart);
      clearTimeout(tHang);
      clearTimeout(tUp);
      clearTimeout(tGone);
    };
  }, [active]);

  if (!active || phase === 'idle' || phase === 'gone') return null;

  const isUp = phase === 'up';
  const showGreeting = phase === 'drop' || phase === 'hang';
  const stageAnimClass =
    phase === 'drop'
      ? 'animate-spidey-drop'
      : phase === 'up'
        ? 'animate-spidey-zip-up'
        : '';

  return (
    <div
      className={`pointer-events-none fixed top-0 left-3 z-[55] select-none will-change-transform sm:left-10 ${stageAnimClass}`}
    >
      {/* Wrapper centered strictly on the PNG so the upper web aligns 1:1 with the PNG's own strand */}
      <div className="relative flex flex-col items-center">
        {/* Single continuous silk web strand passing behind the z-[60] navbar */}
        <div className="h-8 w-[1.5px] bg-gradient-to-b from-white/45 via-white/80 to-white/75 sm:h-10" />

        {/* Generated Transparent PNG Mascot with seamless pendulum sway + plain "Hi, buddy" text */}
        <div
          className={`relative -mt-1 flex items-center ${phase === 'drop' || phase === 'hang' ? 'animate-spidey-pendulum' : ''}`}
        >
          <img
            src={assetUrl('/spidey-mascot.png')}
            alt="Toddler Spider Hero Mascot"
            className="h-28 w-28 object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.85)] sm:h-32 sm:w-32"
          />

          <span
            style={{
              opacity: showGreeting && !isUp ? 1 : 0,
              transform: showGreeting && !isUp ? 'translateX(0px)' : 'translateX(-6px)',
              transition:
                phase === 'drop'
                  ? 'opacity 320ms ease 580ms, transform 320ms cubic-bezier(0.22, 1, 0.36, 1) 580ms'
                  : 'opacity 180ms ease, transform 180ms ease',
            }}
            className="absolute left-full -ml-2 mt-4 whitespace-nowrap text-[13px] font-semibold tracking-tight text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
          >
            Hi, buddy
          </span>
        </div>
      </div>
    </div>
  );
}
