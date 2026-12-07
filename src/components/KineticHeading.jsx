import { useEffect, useRef } from 'react';

const SPRING = 260;
const DAMPING = 18;
const PUSH = 22;
const REACH = 135;
const MAX_ROT = 12;

/**
 * Zero-shift, lag-free spring letter heading.
 * Characters live directly in the DOM (no overlay swap, so zero vertical jump/fall),
 * and only simulate spring physics when the cursor is near or letters are settling.
 */
export default function KineticHeading({
  as: Tag = 'h2',
  segments = [],
  className = '',
}) {
  const headingRef = useRef(null);
  const charRefs = useRef([]);

  useEffect(() => {
    const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fineHover || reducedMotion) return;

    const heading = headingRef.current;
    if (!heading) return;

    const spans = charRefs.current.filter(Boolean);
    if (!spans.length) return;

    const fontSize = parseFloat(window.getComputedStyle(heading).fontSize) || 48;
    const k = Math.max(fontSize / 86.4, 0.42);
    const reach = REACH * k;

    const glyphs = spans.map((el) => ({
      el,
      cx: 0,
      cy: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
    }));

    let rectsDirty = true;
    const measureGlyphs = () => {
      for (const g of glyphs) {
        const r = g.el.getBoundingClientRect();
        g.cx = r.left + r.width * 0.5 - g.x;
        g.cy = r.top + r.height * 0.5 - g.y;
      }
      rectsDirty = false;
    };

    let pointerX = -9999;
    let pointerY = -9999;
    let pointerVx = 0;
    let pointerVy = 0;
    let lastPointerTime = performance.now();
    let isNear = false;
    let rafId = 0;
    let running = false;
    let lastFrame = performance.now();

    const startLoop = () => {
      if (rectsDirty) measureGlyphs();
      if (running) return;
      running = true;
      lastFrame = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const tick = (now) => {
      const dt = Math.min((now - lastFrame) / 1000, 0.033);
      lastFrame = now;
      if (rectsDirty && isNear) measureGlyphs();

      let anyMoving = false;

      for (const g of glyphs) {
        let targetX = 0;
        let targetY = 0;

        if (isNear) {
          const dx = g.cx - pointerX;
          const dy = g.cy - pointerY;
          const dist = Math.hypot(dx, dy);

          if (dist < reach && dist > 0.01) {
            const falloff = Math.pow(1 - dist / reach, 2);
            const push = falloff * PUSH * k;
            targetX = (dx / dist) * push;
            targetY = (dy / dist) * push;

            if (dist < reach * 0.55) {
              g.vx += pointerVx * 0.018 * k;
              g.vy += pointerVy * 0.018 * k;
            }
          }
        }

        const ax = (targetX - g.x) * SPRING - g.vx * DAMPING;
        const ay = (targetY - g.y) * SPRING - g.vy * DAMPING;
        g.vx += ax * dt;
        g.vy += ay * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;

        const rot = Math.max(-MAX_ROT, Math.min(MAX_ROT, (g.x * 0.45 + g.vx * 0.003) / k));

        if (
          Math.abs(g.x) > 0.08 ||
          Math.abs(g.y) > 0.08 ||
          Math.abs(g.vx) > 0.3 ||
          Math.abs(g.vy) > 0.3
        ) {
          g.el.style.transform = `translate3d(${g.x.toFixed(2)}px, ${g.y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
          anyMoving = true;
        } else if (g.el.style.transform) {
          g.x = 0;
          g.y = 0;
          g.vx = 0;
          g.vy = 0;
          g.el.style.transform = '';
        }
      }

      if (anyMoving || isNear) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const onMouseMove = (e) => {
      const now = performance.now();
      const dt = Math.max((now - lastPointerTime) / 1000, 0.008);
      pointerVx = Math.max(-3000, Math.min(3000, (e.clientX - pointerX) / dt));
      pointerVy = Math.max(-3000, Math.min(3000, (e.clientY - pointerY) / dt));
      pointerX = e.clientX;
      pointerY = e.clientY;
      lastPointerTime = now;

      const rect = heading.getBoundingClientRect();
      isNear =
        pointerX >= rect.left - reach &&
        pointerX <= rect.right + reach &&
        pointerY >= rect.top - reach &&
        pointerY <= rect.bottom + reach;

      if (isNear) {
        startLoop();
      }
    };

    const onClick = (e) => {
      const rect = heading.getBoundingClientRect();
      if (
        e.clientX < rect.left - 80 ||
        e.clientX > rect.right + 80 ||
        e.clientY < rect.top - 80 ||
        e.clientY > rect.bottom + 80
      ) {
        return;
      }
      for (const g of glyphs) {
        const gr = g.el.getBoundingClientRect();
        const dx = gr.left + gr.width * 0.5 - e.clientX;
        const dy = gr.top + gr.height * 0.5 - e.clientY;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 320) {
          const force = (1 - dist / 320) * 520 * k;
          g.vx += (dx / dist) * force;
          g.vy += (dy / dist) * force;
        }
      }
      startLoop();
    };

    const markDirty = () => {
      rectsDirty = true;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('click', onClick);
    window.addEventListener('scroll', markDirty, { passive: true });
    window.addEventListener('resize', markDirty, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('scroll', markDirty);
      window.removeEventListener('resize', markDirty);
    };
  }, [segments]);

  let charIndex = 0;

  return (
    <Tag ref={headingRef} className={`[text-wrap:balance] ${className}`}>
      {segments.map((seg, sIdx) => {
        const isAccent = Boolean(seg.accentOnHover || (seg.className && seg.className.includes('FF5E14')));
        return (
          <span key={sIdx} className={seg.className || ''}>
            {seg.text.split(' ').map((word, wIdx, arr) => (
              <span key={wIdx} className="inline-block whitespace-nowrap">
                {word.split('').map((ch) => {
                  const idx = charIndex++;
                  return (
                    <span
                      key={idx}
                      style={{ animationDelay: `${(idx % 14) * 0.12}s` }}
                      className={isAccent ? 'animate-display-3d-accent' : 'animate-display-3d'}
                    >
                      <span
                        ref={(el) => {
                          charRefs.current[idx] = el;
                        }}
                        className="inline-block will-change-transform"
                      >
                        {ch}
                      </span>
                    </span>
                  );
                })}
                {wIdx < arr.length - 1 ? '\u00A0' : ''}
              </span>
            ))}
            {sIdx < segments.length - 1 ? '\u00A0' : ''}
          </span>
        );
      })}
    </Tag>
  );
}
