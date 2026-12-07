import { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../utils/assetUrl';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function easeInCubic(t) {
  const x = clamp01(t);
  return x * x * x;
}

/**
 * Generated 3D Chibi Toddler Spider-Hero PNG hanging upside-down on a silk web:
 * waits until Home is 100% visible after Intro finishes, drops smoothly from behind the navbar,
 * swings with continuous sine-wave pendulum physics, says "Hi, buddy", and zips back up.
 */
export default function SpideyGreeter({ active = true }) {
  const [visible, setVisible] = useState(false);
  const [showText, setShowText] = useState(false);
  const stageRef = useRef(null);
  const pivotRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    let startTime = 0;
    let textShown = false;
    let textHidden = false;

    const startDelay = setTimeout(() => {
      setVisible(true);

      const tick = (now) => {
        if (!startTime) startTime = now;
        const t = (now - startTime) / 1000; // elapsed seconds

        // Vertical position: 0..0.85s smooth drop, 4.25..5.05s smooth zip-up
        let y = 0;
        if (t < 0.85) {
          y = -260 * (1 - easeOutCubic(t / 0.85));
        } else if (t > 4.25) {
          y = -280 * easeInCubic((t - 4.25) / 0.8);
        }

        // Continuous sine-wave pendulum (zero middle-point slowdown or phase-switch jerk)
        const enterEnv = smoothstep(0.15, 1.05, t);
        const exitEnv = 1 - smoothstep(4.2, 4.9, t);
        const angle = 6.5 * enterEnv * exitEnv * Math.sin((t - 0.15) * 4.4);

        if (stageRef.current) {
          stageRef.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        }
        if (pivotRef.current) {
          pivotRef.current.style.transform = `rotate(${angle.toFixed(3)}deg)`;
        }

        if (!textShown && t >= 0.65) {
          textShown = true;
          setShowText(true);
        }
        if (!textHidden && t >= 4.1) {
          textHidden = true;
          setShowText(false);
        }

        if (t < 5.1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setVisible(false);
        }
      };

      rafId = requestAnimationFrame(tick);
    }, 120);

    return () => {
      clearTimeout(startDelay);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [active]);

  if (!active || !visible) return null;

  return (
    <div
      ref={stageRef}
      style={{ transform: 'translate3d(0, -260px, 0)' }}
      className="pointer-events-none fixed top-0 left-3 z-[55] select-none will-change-transform sm:left-10"
    >
      {/* Pivot from top anchor so web strand + Spidey swing as one continuous pendulum */}
      <div
        ref={pivotRef}
        style={{ transformOrigin: 'top center' }}
        className="relative flex flex-col items-center will-change-transform"
      >
        {/* Single continuous silk web strand passing behind the z-[60] navbar */}
        <div className="spidey-web h-8 w-[1.5px] bg-gradient-to-b from-white/45 via-white/80 to-white/75 sm:h-10" />

        {/* Generated Transparent PNG Mascot + plain "Hi, buddy" text */}
        <div className="relative -mt-1 flex items-center">
          <img
            src={assetUrl('/spidey-mascot.png')}
            alt="Toddler Spider Hero Mascot"
            className="h-28 w-28 object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.85)] sm:h-32 sm:w-32"
          />

          <span
            style={{
              opacity: showText ? 1 : 0,
              transform: showText ? 'translateX(0px)' : 'translateX(-6px)',
              transition: 'opacity 280ms ease, transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="spidey-greeting absolute left-full -ml-2 mt-4 whitespace-nowrap text-[13px] font-semibold tracking-tight text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
          >
            Hi, buddy
          </span>
        </div>
      </div>
    </div>
  );
}
